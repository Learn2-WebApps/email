/**
 * 서버 함수(/api/grade)에 AI 채점을 요청하고 Gemini 응답 텍스트를 반환합니다.
 * Gemini API 키는 서버에만 있으며 브라우저로 전달되지 않습니다.
 */
export const requestAiGrading = async (
  sessionCode: string,
  missionId: string,
  body: string
): Promise<string> => {
  const res = await fetch("/api/grade", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionCode, missionId, body }),
  });

  if (!res.ok) {
    throw new Error(`AI 채점 요청 실패 (HTTP ${res.status})`);
  }

  const data = (await res.json()) as { text?: string };
  if (!data.text) {
    throw new Error("AI 채점 서버로부터 빈 응답을 받았습니다.");
  }
  return data.text;
};
