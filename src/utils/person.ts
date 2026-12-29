import type { Person } from "../types";

/** 받은메일 데이터에서 학습자를 가리키는 id */
export const LEARNER_ID = "p00";

/** 답장·전달 때 원문 위에 붙는 구분선. 채점할 때 학습자가 쓴 글과 원문을 구분하는 기준입니다. */
export const ORIGINAL_MESSAGE_MARKER = "----- Original Message -----";

export const findPerson = (id: string, addressBook: Person[], learnerName: string): Person | undefined =>
  id === LEARNER_ID
    ? { id, name: learnerName || "신입", position: "CL", team: "영업팀", isExternal: false }
    : addressBook.find((p) => p.id === id);

/** 예: 박유리 CL (영업팀), 문진영 대리 (새봄인쇄) */
export const formatPerson = (person: Person): string => {
  const affiliation = person.isExternal ? person.company || person.team : person.team;
  return `${person.name} ${person.position}${affiliation ? ` (${affiliation})` : ""}`;
};
