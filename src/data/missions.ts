import type { Mission, Person } from "../types";

// 이름 자리표시자: {이름} = 성과 이름, {이름} = 성을 뺀 이름(직접 대화할 때 호칭)
const sharedAddressBook: Person[] = [
  { id: "v01", name: "진세휘", position: "CL(팀장)", team: "영업팀", isExternal: false },
  { id: "v02", name: "박유리", position: "CL", team: "영업팀", isExternal: false },
  { id: "v03", name: "최민준", position: "CL", team: "영업팀", isExternal: false },
  { id: "v04", name: "윤하나", position: "CL", team: "영업팀", isExternal: false },
  { id: "v05", name: "한태경", position: "CL", team: "영업팀", isExternal: false },
  { id: "v06", name: "정민창", position: "CL", team: "마케팅팀", isExternal: false },
  { id: "v07", name: "이하나", position: "CL", team: "경영지원실", isExternal: false },
  { id: "v08", name: "문진영", position: "대리", team: "", company: "새봄인쇄", isExternal: true },
];

const structureItem = {
  id: "bodyStructure",
  label: "본문 구조",
  maxScore: 15,
  description: "인사 - 전달 사항 - 요청 사항 - 맺음말 구조를 갖추고, 발신자의 소속과 이름을 밝혔는가.",
};

export const missions: Record<string, Mission> = {
  vieworks_dinner_menu: {
    id: "vieworks_dinner_menu",
    title: "팀 회식 메뉴 선정 메일 보내기",
    summary: "회식 메뉴 후보를 팀원들에게 안내하고 의견을 받으세요.",
    intro: `[뷰웍스 영업팀 / 입사 3주차 월요일 14:00]

{이름} CL님, 같은 팀 박유리 CL님이 다가와 말씀하십니다.

"{이름} CL님, 이번 주 목요일에 팀 회식을 하기로 했어요.
식당 후보 세 곳을 자료함에 올려 뒀으니, 팀원분들께 메일을 보내서 의견을 받아 주세요.
진행 상황은 저랑 팀장님도 알 수 있게 해 주시고요.
받은메일에 제가 보낸 메일도 꼭 확인해 주세요."`,
    briefInfo: `- 일시: 2027-01-21 (목) 18:30
- 대상: 영업팀 최민준 CL, 윤하나 CL, 한태경 CL
- 메뉴 후보: 1안 샤브샤브 / 2안 삼겹살 / 3안 중식
- 의견 회신: 2027-01-19 (화) 18:00까지
- 첨부물: 회식 메뉴 후보 (최신본)`,
    addressBook: sharedAddressBook,
    inbox: [
      {
        id: "vw_email_101",
        from: "v02",
        to: ["p00"],
        subject: "[영업팀] 회식 메뉴 후보 최신본 전달",
        body: `{이름} CL님, 안녕하세요. 박유리 CL입니다.

회식 메뉴 후보를 정리해서 전달드립니다.
금요일에 만든 v1은 한 곳이 목요일 휴무라 v2로 바꿨습니다.
꼭 v2로 안내해 주세요.

그리고 메뉴 의견을 받으실 때
못 드시는 음식이 있는지도 함께 여쭤봐 주세요.

감사합니다.
박유리 드림`,
        timestamp: "2027-01-18 (월) 13:40",
      },
    ],
    driveFiles: [
      {
        name: "회식메뉴후보_v2_20270118.pdf",
        note: "1안 샤브샤브 1인 25,000원, 2안 삼겹살 28,000원, 3안 중식 코스 30,000원. 모두 회사에서 도보 10분 이내",
      },
      {
        name: "회식메뉴후보_v1_20270115.pdf",
        note: "1안 칼국수 (목요일 휴무)",
      },
    ],
    modelAnswer: {
      to: ["v03", "v04", "v05"],
      cc: ["v02", "v01"],
      bcc: [],
      subject: "[영업팀] 2027-01-21 (목) 팀 회식 메뉴 의견 요청",
      attachments: ["회식메뉴후보_v2_20270118.pdf"],
      body: `안녕하세요, 영업팀 {이름}입니다.

이번 주 목요일 팀 회식 메뉴를 정하고자 메일드립니다.

- 일시: 2027-01-21 (목) 18:30
- 메뉴 후보: 1안 샤브샤브 / 2안 삼겹살 / 3안 중식
(가격과 위치는 첨부파일에 있습니다.)

바쁘시겠지만, 2027-01-19 (화) 18:00까지
아래 두 가지를 회신해 주시기 바랍니다.
1. 원하시는 메뉴 (1~3안 중 하나)
2. 못 드시는 음식

의견을 모아 결과를 다시 안내드리겠습니다.
감사합니다.

{이름} 드림`,
    },
    objectiveRules: {
      actionRule: {
        recommendedAction: "compose",
        allowedActions: ["reply", "reply_all", "forward"],
        wrongActionPenalty: 0,
        actionFeedback: {
          compose: "적절한 방식을 선택했습니다. 팀원들에게 새로운 내용을 안내할 때는 새 메일로 시작하는 것이 깔끔합니다.",
          reply: "감점은 없지만, 이번에는 새 메일이 더 알맞습니다. 답장으로 쓰면 박유리 CL님과 나눈 이전 내용이 팀원들에게 그대로 보입니다.",
          reply_all: "감점은 없지만, 이번에는 새 메일이 더 알맞습니다. 답장으로 쓰면 박유리 CL님과 나눈 이전 내용이 팀원들에게 그대로 보입니다.",
          forward: "감점은 없지만, 이번에는 새 메일이 더 알맞습니다. 전달로 쓰면 박유리 CL님이 나에게 보낸 내용이 팀원들에게 그대로 보입니다.",
        },
      },
      to: {
        maxScore: 10,
        required: ["v03", "v04", "v05"],
        allowed: [],
        forbidden: ["v01", "v02", "v06", "v07", "v08"],
        forbiddenPenaltyPerItem: 3,
      },
      cc: {
        maxScore: 10,
        required: ["v02", "v01"],
        allowed: [],
        forbidden: ["v06", "v07", "v08"],
        forbiddenPenaltyPerItem: 3,
      },
      bcc: { maxScore: 5, required: [], allowed: [], forbidden: [], forbiddenPenaltyPerItem: 3 },
      subject: {
        maxScore: 15,
        requiredKeywords: [
          { match: "영업팀", score: 5, label: "팀 이름([영업팀])" },
          { match: "회식", score: 3, label: "회식" },
          { match: "메뉴", score: 2, label: "메뉴" },
          {
            match: ["요청", "안내", "조사", "문의", "확인", "공유", "취합", "회신", "투표", "설문", "의견", "선정", "선택", "수렴", "부탁"],
            score: 5,
            label: "메일의 목적(요청, 안내 등)",
          },
        ],
      },
      attachments: {
        maxScore: 10,
        required: [{ match: "회식메뉴후보_v2", score: 10 }],
        forbidden: [{ match: "회식메뉴후보_v1", penalty: 5, reason: "이전 버전(v1) 메뉴 후보를 첨부했습니다." }],
      },
    },
    subjectiveRules: {
      requiredContentElements: [
        "회식 일시: 2027-01-21 (목) 18:30",
        "메뉴 후보 3개: 샤브샤브, 삼겹살, 중식 (이전 버전의 칼국수를 쓰면 틀린 내용)",
        "의견 회신 기한: 2027-01-19 (화) 18:00까지",
        "못 먹는 음식이 있는지 확인하는 요청",
      ],
      items: [
        structureItem,
        {
          id: "bodyContent",
          label: "본문 내용",
          maxScore: 35,
          description: "꼭 필요한 내용이 정확하게 들어 있고, 무엇을 언제까지 회신해야 하는지 바로 알 수 있는가. 날짜·시간 표기, 문장 표현, CL 호칭이 뷰웍스 문서작성 방법에 맞는가.",
        },
      ],
      graderNotes: [
        "못 먹는 음식 확인과 v2 사용은 받은메일에만 있는 단서입니다. 빠뜨렸다면 받은메일을 다시 확인하도록 안내하세요.",
      ],
    },
  },

  vieworks_seminar_forward: {
    id: "vieworks_seminar_forward",
    title: "고객 세미나 안내 메일 요약 및 전달",
    summary: "마케팅팀 안내 메일을 팀원들에게 전달하고 참석 여부를 파악하세요.",
    unlockCondition: "vieworks_dinner_menu",
    intro: `[뷰웍스 영업팀 / 입사 3주차 화요일 10:00]

박유리 CL님이 말씀하십니다.

"{이름} CL님, 방금 마케팅팀에서 온 세미나 안내 메일 보셨어요?
내용이 길어서 우리 팀에 필요한 것만 정리해 팀원분들께 전달해 주면 좋겠어요.
팀원별 참석 여부도 받아서 마케팅팀에 알려 줘야 하니까 회신 기한은 마케팅팀 마감보다 여유 있게 잡아 주세요.
저랑 팀장님은 참조로 넣어 주시고요."`,
    briefInfo: `- 전달할 메일: 받은메일의 마케팅팀 세미나 안내
- 대상: 영업팀 최민준 CL, 윤하나 CL, 한태경 CL
- 할 일: 영업팀에 필요한 내용만 요약, 참석 여부 요청
- 회신 기한: 직접 정하기`,
    addressBook: sharedAddressBook,
    inbox: [
      {
        id: "vw_email_201",
        from: "v06",
        to: ["p00"],
        toLabel: "영업팀, 연구소, 경영지원실 각 담당자",
        subject: "[마케팅팀] 고객 세미나 안내 및 팀별 회신 요청",
        body: `안녕하세요, 마케팅팀 정민창입니다.

다음 주 고객 세미나 일정을 안내드립니다.
이번 세미나는 산업용 카메라 활용 사례를 주제로,
작년에 이어 두 번째로 진행하는 행사입니다.

- 일시: 2027-01-29 (금) 14:00 ~ 17:00
- 장소: 사내 대회의실 (몇 층인지는 확정 후 안내)
- 직원 집합: 13:00까지
- 복장: 비즈니스 캐주얼

팀별로 아래 내용을 회신해 주시기 바랍니다.
- 영업팀: 참석자 명단, 2027-01-21 (목) 18:00까지
- 연구소: 시연 장비 목록, 2027-01-22 (금) 12:00까지
- 경영지원실: 다과 준비 가능 여부, 2027-01-22 (금) 18:00까지

감사합니다.
정민창 드림`,
        attachments: ["고객세미나_안내문_20270119.pdf"],
        timestamp: "2027-01-19 (화) 09:30",
      },
    ],
    driveFiles: [
      {
        name: "고객세미나_안내문_20270119.pdf",
        note: "올해 고객 세미나의 일시·장소·주제를 담은 1장짜리 안내문",
      },
      {
        name: "고객세미나_작년안내문_20260130.pdf",
        note: "작년 고객 세미나 안내문",
      },
    ],
    modelAnswer: {
      to: ["v03", "v04", "v05"],
      cc: ["v02", "v01"],
      bcc: [],
      subject: "FW: [마케팅팀] 고객 세미나 안내 및 팀별 회신 요청",
      attachments: ["고객세미나_안내문_20270119.pdf"],
      body: `안녕하세요, 영업팀 {이름}입니다.

마케팅팀에서 보내 주신 고객 세미나 안내를 전달드립니다.
저희 팀에 필요한 내용만 정리했습니다.

- 일시: 2027-01-29 (금) 14:00 ~ 17:00
- 직원 집합: 13:00까지
- 장소: 사내 대회의실 (층은 추후 안내)
- 복장: 비즈니스 캐주얼

바쁘시겠지만, 2027-01-21 (목) 12:00까지
참석 여부를 회신해 주시기 바랍니다.
모아서 마케팅팀에 전달하겠습니다.

자세한 내용은 아래 원문과 첨부파일에 있습니다.
감사합니다.

{이름} 드림

----- Original Message -----
(마케팅팀 정민창 CL님의 원문)`,
    },
    objectiveRules: {
      actionRule: {
        recommendedAction: "forward",
        forbiddenActions: ["compose", "reply", "reply_all"],
        wrongActionPenalty: 3,
        actionFeedback: {
          forward: "적절한 방식을 선택했습니다. 받은 메일을 다른 사람에게 공유할 때는 전달(FW)을 쓰면 원문과 첨부파일이 함께 남습니다.",
          compose: "이번에는 전달(FW)이 알맞습니다. 새 메일로 쓰면 원문이 남지 않아 팀원들이 자세한 내용을 확인하기 어렵습니다.",
          reply: "이번에는 전달(FW)이 알맞습니다. 답장은 메일을 보낸 정민창 CL님께 회신하는 기능입니다. 팀원들에게 공유할 때는 전달을 사용해 주세요.",
          reply_all: "이번에는 전달(FW)이 알맞습니다. 전체답장은 원래 메일을 주고받은 사람들에게 회신하는 기능입니다. 팀원들에게 공유할 때는 전달을 사용해 주세요.",
        },
      },
      to: {
        maxScore: 10,
        required: ["v03", "v04", "v05"],
        allowed: [],
        forbidden: ["v01", "v02", "v06", "v07", "v08"],
        forbiddenPenaltyPerItem: 3,
      },
      cc: {
        maxScore: 10,
        required: ["v02", "v01"],
        allowed: [],
        forbidden: ["v06", "v07", "v08"],
        forbiddenPenaltyPerItem: 3,
      },
      bcc: { maxScore: 5, required: [], allowed: [], forbidden: [], forbiddenPenaltyPerItem: 3 },
      subject: {
        maxScore: 15,
        requiredKeywords: [{ match: "세미나", score: 15 }],
      },
      attachments: {
        maxScore: 10,
        required: [{ match: "고객세미나_안내문_20270119", score: 10 }],
        forbidden: [{ match: "작년안내문", penalty: 5, reason: "작년 세미나 안내문을 첨부했습니다." }],
      },
    },
    subjectiveRules: {
      requiresQuotedOriginal: true,
      requiredContentElements: [
        "일시: 2027-01-29 (금) 14:00 ~ 17:00",
        "장소: 사내 대회의실, 층은 추후 안내한다는 내용",
        "직원 집합 시간: 13:00까지",
        "복장: 비즈니스 캐주얼",
        "참석 여부를 회신해 달라는 요청",
        "팀 내 회신 기한: 마케팅팀 마감인 2027-01-21 (목) 18:00보다 앞선 시점",
      ],
      excludedContentElements: [
        "연구소의 요청 사항 (시연 장비 목록)",
        "경영지원실의 요청 사항 (다과 준비)",
      ],
      items: [
        structureItem,
        {
          id: "bodyContent",
          label: "본문 내용",
          maxScore: 35,
          description: "영업팀에 필요한 내용만 요약해 정확하게 담고, 다른 팀의 요청 사항은 뺐으며, 팀 내 회신 기한을 알맞게 정했는가. 날짜·시간 표기, 문장 표현, CL 호칭이 뷰웍스 문서작성 방법에 맞는가.",
        },
      ],
      graderNotes: [
        "팀 내 회신 기한은 학습자가 직접 정합니다. 2027-01-21 (목) 18:00보다 앞서면 어떤 시점이든 정답입니다. 같은 시각이거나 더 늦으면 취합할 시간이 없는 이유를 설명하고 감점하세요.",
      ],
    },
  },

  vieworks_booklet_reply: {
    id: "vieworks_booklet_reply",
    title: "거래처 견적/시안 확정 회신",
    summary: "선배가 진행하던 세미나 안내 책자 제작 건을 이어받아 업체에 회신하세요.",
    unlockCondition: "vieworks_seminar_forward",
    intro: `[뷰웍스 영업팀 / 입사 3주차 수요일 15:00]

외근을 앞둔 박유리 CL님이 말씀하십니다.

"{이름} CL님, 제가 진행하던 세미나 안내 책자 제작 건을 이어서 맡아 주세요. 업체에서 온 메일은 전달해 뒀어요.
시안은 2안, 수량은 200부로 팀장님 승인을 받았습니다.
그런데 2안에 세미나 날짜가 잘못 들어가 있어서 수정을 요청해야 해요. 수정할 곳을 표시한 파일은 자료함에 있습니다. 회신하실 때 저도 참조로 넣어 주세요."`,
    briefInfo: `- 받는 곳: 새봄인쇄 문진영 대리
- 확정 내용: 시안 2안, 200부
- 수정 요청: 표지 날짜 2027-01-28 → 2027-01-29 (금)
- 납품: 2027-01-28 (목) 12:00까지, 뷰웍스 본사 경영지원실
- 첨부물: 수정 요청 표시 파일`,
    addressBook: sharedAddressBook,
    inbox: [
      {
        id: "vw_email_301",
        from: "v08",
        to: ["v02"],
        toLabel: "박유리 CL (영업팀) → {이름} CL에게 전달됨",
        subject: "[새봄인쇄] 세미나 안내 책자 시안 및 견적 확인 요청",
        body: `안녕하세요, 새봄인쇄 문진영 대리입니다.

요청하신 안내 책자 시안 2종과 견적서를 보내드립니다.

- 100부: 1부에 3,800원, 합계 380,000원
- 200부: 1부에 3,200원, 합계 640,000원
(부가세 별도)

아래 세 가지를 2027-01-21 (목) 12:00까지 확정해 주시면
2027-01-28 (목) 12:00까지 납품할 수 있습니다.
1. 시안 선택 (1안 / 2안)
2. 수량
3. 납품 장소

감사합니다.
문진영 대리 드림`,
        attachments: ["견적서_새봄인쇄_20270120.pdf", "안내책자_시안_20270120.pdf"],
        timestamp: "2027-01-20 (수) 11:10",
      },
    ],
    driveFiles: [
      {
        name: "안내책자_시안2안_수정요청_20270120.pdf",
        note: "2안 표지의 '2027-01-28'에 수정 표시",
      },
      {
        name: "안내책자_시안_20270120.pdf",
        note: "업체가 보낸 1안·2안 원본",
      },
      {
        name: "견적서_새봄인쇄_20270120.pdf",
        note: "100부 380,000원, 200부 640,000원 (부가세 별도)",
      },
      {
        name: "영업팀_세미나예산_내부용_20270118.xlsx",
        note: "안내 책자 예산 한도 800,000원",
      },
    ],
    modelAnswer: {
      to: ["v08"],
      cc: ["v02"],
      bcc: [],
      subject: "RE: [새봄인쇄] 세미나 안내 책자 시안 및 견적 확인 요청",
      attachments: ["안내책자_시안2안_수정요청_20270120.pdf"],
      body: `안녕하세요, 문진영 대리님.
뷰웍스 영업팀 {이름}입니다.
박유리 CL님께 업무를 이어받아 제가 회신드립니다.

시안과 견적을 보내 주셔서 감사합니다.
문의하신 내용은 아래와 같이 확정했습니다.

1. 시안: 2안
2. 수량: 200부 (640,000원, 부가세 별도)
3. 납품: 2027-01-28 (목) 12:00까지, 뷰웍스 본사 경영지원실

번거로우시겠지만, 표지의 날짜를 수정해 주시기 바랍니다.
- 수정 전: 2027-01-28
- 수정 후: 2027-01-29 (금)

수정할 위치는 첨부파일에 표시했습니다.
수정된 시안을 보내 주시면 확인 후 회신드리겠습니다.

감사합니다.
{이름} 드림

----- Original Message -----
(새봄인쇄 문진영 대리님의 원문)`,
    },
    objectiveRules: {
      actionRule: {
        recommendedAction: "reply",
        allowedActions: ["reply_all"],
        forbiddenActions: ["compose", "forward"],
        wrongActionPenalty: 3,
        actionFeedback: {
          reply: "적절한 방식을 선택했습니다. 답장(RE)을 쓰면 원래 제목과 이전 내용이 남아 업체가 어떤 건인지 바로 알 수 있습니다.",
          reply_all: "사용할 수 있는 방식입니다. 다만 박유리 CL님이 받는사람에 들어가므로, 참조로 옮겼는지 확인해 주세요.",
          compose: "이번에는 답장(RE)이 알맞습니다. 새 메일로 쓰면 원래 제목과 이전 내용이 남지 않아 업체가 어떤 건인지 다시 찾아야 합니다.",
          forward: "이번에는 답장(RE)이 알맞습니다. 전달은 메일을 다른 사람에게 공유하는 기능입니다. 보낸 사람에게 회신할 때는 답장을 사용해 주세요.",
        },
      },
      to: {
        maxScore: 10,
        required: ["v08"],
        allowed: ["v02"],
        forbidden: ["v01", "v03", "v04", "v05", "v06", "v07"],
        forbiddenPenaltyPerItem: 3,
      },
      cc: {
        maxScore: 10,
        required: ["v02"],
        allowed: ["v01", "v07"],
        forbidden: ["v03", "v04", "v05", "v06"],
        forbiddenPenaltyPerItem: 3,
      },
      bcc: { maxScore: 5, required: [], allowed: [], forbidden: [], forbiddenPenaltyPerItem: 3 },
      subject: {
        maxScore: 15,
        requiredKeywords: [
          { match: "세미나", score: 5 },
          { match: "책자", score: 5 },
          { match: "시안", score: 5 },
        ],
      },
      attachments: {
        maxScore: 10,
        required: [{ match: "시안2안_수정요청", score: 10 }],
        forbidden: [{ match: "내부용", penalty: 10, reason: "내부 예산 파일을 외부 업체에 보냈습니다." }],
      },
      forbiddenBodyPatterns: [
        {
          pattern: "800[,\\s]?000|80\\s*만",
          penalty: 10,
          reason: "내부 예산 금액을 외부 업체에 알렸습니다.",
        },
      ],
    },
    subjectiveRules: {
      requiresQuotedOriginal: true,
      requiredContentElements: [
        "담당자가 박유리 CL에서 학습자로 바뀐 사실",
        "시안 2안 확정",
        "수량 200부와 금액 640,000원 (부가세 별도)",
        "표지 날짜 수정 요청: 2027-01-28 → 2027-01-29 (금)",
        "납품 일시와 장소: 2027-01-28 (목) 12:00까지, 뷰웍스 본사 경영지원실",
      ],
      excludedContentElements: ["내부 예산 정보 (예산 한도와 금액)"],
      items: [
        structureItem,
        {
          id: "bodyContent",
          label: "본문 내용",
          maxScore: 35,
          description: "업체가 물은 세 가지(시안, 수량, 납품 장소)에 모두 답하고, 담당자 변경과 날짜 수정 요청을 정확하게 전달했는가. 날짜·시간 표기, 문장 표현, CL 호칭이 뷰웍스 문서작성 방법에 맞는가.",
        },
      ],
      graderNotes: [
        "외부 업체에 보내는 메일이므로 사내 메일보다 격식을 갖춰야 합니다.",
        "내부 예산 금액 노출은 별도로 감점하므로 점수에서 또 깎지 말고, 왜 문제인지만 설명하세요.",
      ],
    },
  },
};
