import Anthropic from "@anthropic-ai/sdk";
import { missions } from "../src/data/missions.js";
import { buildGradingPrompt } from "../src/lib/gradingPrompt.js";
import type { Mission } from "../src/types/index.js";

/**
 * AI 채점 서버 함수 (POST /api/grade)
 *
 * ANTHROPIC_API_KEY는 이 파일(서버)에서만 읽습니다.
 * VITE_ 접두사를 붙이면 브라우저 번들에 키가 포함되므로 절대 붙이지 마세요.
 */

// 모델은 환경 변수 ANTHROPIC_MODEL로 바꿀 수 있습니다. (예: claude-sonnet-5-6, claude-haiku-5-5)
const DEFAULT_MODEL = "claude-opus-5-6";
const MAX_OUTPUT_TOKENS = 8_000;
const MAX_REQUEST_CHARS = 40_000;
const MAX_BODY_CHARS = 10_000;
const FIRESTORE_TIMEOUT_MS = 5_000;
// 재시도까지 포함한 전체 제한 시간입니다. vercel.json의 maxDuration(60초)보다 짧아야 합니다.
const CLAUDE_TIMEOUT_MS = 50_000;

// 교육장에서는 여러 학습자가 같은 IP를 쓰므로 한 반이 동시에 제출할 수 있는 수준으로 둡니다.
// 서버 인스턴스별로 집계되는 1차 방어선이며, 최종 상한은 Claude Console의 지출 한도로 둡니다.
const RATE_LIMITS = [
  { windowMs: 60_000, max: 40 },
  { windowMs: 3_600_000, max: 300 },
];
const LONGEST_WINDOW_MS = 3_600_000;
const MAX_TRACKED_IPS = 5_000;

interface Counter {
  start: number;
  count: number;
}

const countersByIp = new Map<string, Counter[]>();

const json = (status: number, data: unknown, headers: Record<string, string> = {}): Response =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });

const isRateLimited = (ip: string): boolean => {
  const now = Date.now();
  let counters = countersByIp.get(ip);

  if (!counters) {
    // 메모리가 계속 늘어나지 않도록 추적 개수를 제한합니다.
    if (countersByIp.size >= MAX_TRACKED_IPS) {
      for (const [key, value] of countersByIp) {
        if (now - value[value.length - 1].start >= LONGEST_WINDOW_MS) countersByIp.delete(key);
      }
      if (countersByIp.size >= MAX_TRACKED_IPS) {
        const oldest = countersByIp.keys().next().value;
        if (oldest !== undefined) countersByIp.delete(oldest);
      }
    }
    counters = RATE_LIMITS.map(() => ({ start: now, count: 0 }));
    countersByIp.set(ip, counters);
  }

  let limited = false;
  counters.forEach((counter, i) => {
    if (now - counter.start >= RATE_LIMITS[i].windowMs) {
      counter.start = now;
      counter.count = 0;
    }
    counter.count += 1;
    if (counter.count > RATE_LIMITS[i].max) limited = true;
  });
  return limited;
};

/** 관리자가 발급한 활성 세션 코드인지 Firestore에서 확인합니다. (StartPage 입장 검증과 같은 기준) */
const isActiveSessionCode = async (code: string): Promise<boolean> => {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("VITE_FIREBASE_PROJECT_ID가 설정되지 않았습니다.");

  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/sessionCodes/${code}`,
    { signal: AbortSignal.timeout(FIRESTORE_TIMEOUT_MS) }
  );
  if (res.status === 404) return false;
  if (!res.ok) throw new Error(`세션 코드 조회 실패 (HTTP ${res.status})`);

  const data = (await res.json()) as { fields?: { isActive?: { booleanValue?: boolean } } };
  return data.fields?.isActive?.booleanValue !== false;
};

/** 미션의 AI 채점 항목에 맞춘 응답 형식입니다. 점수와 코멘트가 빠지지 않도록 강제합니다. */
const buildResultSchema = (mission: Mission) => {
  const properties: Record<string, { type: "integer" | "string" }> = {};
  for (const item of mission.subjectiveRules.items) {
    properties[`${item.id}Score`] = { type: "integer" };
    properties[`${item.id}Comment`] = { type: "string" };
  }
  properties.overallFeedback = { type: "string" };
  return { type: "object", properties, required: Object.keys(properties), additionalProperties: false };
};

const callClaude = async (prompt: string, mission: Mission, apiKey: string): Promise<string> => {
  const client = new Anthropic({ apiKey, timeout: CLAUDE_TIMEOUT_MS });
  const response = await client.messages.create(
    {
      model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
      max_tokens: MAX_OUTPUT_TOKENS,
      output_config: {
        effort: "low",
        format: { type: "json_schema", schema: buildResultSchema(mission) },
      },
      messages: [{ role: "user", content: prompt }],
    },
    { signal: AbortSignal.timeout(CLAUDE_TIMEOUT_MS) }
  );
  if (response.stop_reason !== "end_turn") {
    throw new Error(`Claude 응답이 완료되지 않았습니다. (stop_reason: ${response.stop_reason})`);
  }

  const text = response.content.map((block) => (block.type === "text" ? block.text : "")).join("");
  if (!text) throw new Error("Claude로부터 빈 응답을 받았습니다.");
  return text;
};

export async function POST(request: Request): Promise<Response> {
  // 다른 사이트에 심어 둔 스크립트가 방문자 브라우저로 호출하는 것을 막습니다.
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return json(403, { error: "허용되지 않은 요청입니다." });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isRateLimited(ip)) {
    return json(429, { error: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." }, { "Retry-After": "60" });
  }

  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_REQUEST_CHARS) return json(413, { error: "요청이 너무 큽니다." });
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) throw new Error("not an object");
    input = parsed as Record<string, unknown>;
  } catch {
    return json(400, { error: "잘못된 요청 형식입니다." });
  }

  const { sessionCode, missionId, body } = input;
  if (
    typeof sessionCode !== "string" ||
    !/^\d{4}$/.test(sessionCode) ||
    typeof missionId !== "string" ||
    !Object.hasOwn(missions, missionId) ||
    typeof body !== "string" ||
    !body.trim()
  ) {
    return json(400, { error: "잘못된 요청입니다." });
  }
  if (body.length > MAX_BODY_CHARS) return json(413, { error: "메일 본문이 너무 깁니다." });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY 환경 변수가 설정되지 않았습니다.");
    return json(503, { error: "AI 채점이 설정되지 않았습니다." });
  }

  try {
    if (!(await isActiveSessionCode(sessionCode))) {
      return json(403, { error: "유효하지 않은 세션 코드입니다." });
    }
    // 프롬프트는 서버가 직접 만듭니다. 클라이언트가 임의의 프롬프트를 보낼 수 없습니다.
    const mission = missions[missionId];
    const text = await callClaude(buildGradingPrompt({ body }, mission), mission, apiKey);
    return json(200, { text });
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      console.error(`AI 채점 실패: Claude API 오류 (HTTP ${error.status}): ${error.message}`);
    } else {
      console.error("AI 채점 실패:", error);
    }
    return json(502, { error: "AI 채점 중 문제가 발생했습니다." });
  }
}
