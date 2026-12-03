import type { TenGod } from '../contracts/calculation.js';

export const CHAPTER_FAMILIES={wealth:['정재','편재'],officer:['정관','편관'],resource:['정인','편인'],output:['식신','상관'],peer:['비견','겁재']} as const satisfies Record<string,readonly TenGod[]>;
export type ChapterFamily=keyof typeof CHAPTER_FAMILIES;
export type ChapterDomain='wealth'|'career'|'business'|'romance'|'interpersonal'|'marriage'|'family';
export type ChapterSupport='implemented'|'partial'|'unsupported';
export type ChapterMode='structure'|'formation'|'development'|'change'|'expansion';
export interface ChapterSpec{
 id:string;domain:ChapterDomain;title:string;support:ChapterSupport;
 roles:readonly ChapterFamily[];patterns:readonly string[];
 edges:readonly (readonly [ChapterFamily,ChapterFamily,'generation'|'control',string])[];
 purpose:string;limit:string;
 kin?:'spouse'|'parents'|'siblings'|'children'|'family';scope?:'star'|'palace'|'both';mode?:ChapterMode;
}
// Chapter-specific application of existing traditional role and kin meanings.
// "implemented" is the bounded structural question, not an event or product guarantee.
export const EXPERT_SEVEN_CHAPTERS = [
  {
    "id": "wealth.acquire",
    "domain": "wealth",
    "title": "재물 획득",
    "support": "implemented",
    "roles": [
      "wealth",
      "output"
    ],
    "patterns": [
      "OUTPUT_WEALTH",
      "OUTPUT_WEALTH_OFFICER"
    ],
    "edges": [
      [
        "output",
        "wealth",
        "generation",
        "산출이 재성으로 연결되는 획득 경로"
      ]
    ],
    "purpose": "생재의 실제 연결과 재성의 실효를 함께 확인합니다.",
    "limit": "수입·거래 성사 및 획득 규모는 예측하지 않습니다."
  },
  {
    "id": "wealth.accumulate",
    "domain": "wealth",
    "title": "축재",
    "support": "implemented",
    "roles": [
      "wealth",
      "peer",
      "officer"
    ],
    "patterns": [
      "PEER_WEALTH",
      "WEALTH_OFFICER",
      "PEER_WEALTH_RESOURCE"
    ],
    "edges": [
      [
        "peer",
        "wealth",
        "control",
        "재성 유지에 대한 비겁의 제어"
      ],
      [
        "wealth",
        "officer",
        "generation",
        "확보 자원이 책임·관리로 이어지는 소모 경로"
      ]
    ],
    "purpose": "재성의 확보 이후 유지 조건과 소모·제어 경로를 분리합니다.",
    "limit": "자산 규모나 실제 저축률은 판정하지 않습니다."
  },
  {
    "id": "wealth.manage",
    "domain": "wealth",
    "title": "재산 관리",
    "support": "implemented",
    "roles": [
      "wealth",
      "officer",
      "resource"
    ],
    "patterns": [
      "WEALTH_OFFICER",
      "WEALTH_RESOURCE",
      "WEALTH_OFFICER_RESOURCE"
    ],
    "edges": [
      [
        "wealth",
        "officer",
        "generation",
        "자원과 관리 책임의 연결"
      ],
      [
        "wealth",
        "resource",
        "control",
        "자원과 준비 사이의 제약"
      ]
    ],
    "purpose": "재성의 사용 기준과 인성 준비 비용, 관성의 책임 경계를 함께 검토합니다.",
    "limit": "구체적인 자산 배분이나 재무 조언은 제공하지 않습니다."
  },
  {
    "id": "wealth.invest",
    "domain": "wealth",
    "title": "투자 성향",
    "support": "partial",
    "roles": [
      "wealth",
      "resource",
      "peer"
    ],
    "patterns": [
      "WEALTH_RESOURCE",
      "PEER_WEALTH",
      "PEER_WEALTH_RESOURCE"
    ],
    "edges": [
      [
        "wealth",
        "resource",
        "control",
        "자원 투입과 준비의 긴장"
      ],
      [
        "peer",
        "wealth",
        "control",
        "자기 결정과 재성 감당의 긴장"
      ]
    ],
    "purpose": "자원 투입과 준비·자율성 사이의 전통적 구조만 관찰합니다.",
    "limit": "현대 투자 위험 선호, 투자 적성·종목·수익률의 직접 근거는 없습니다."
  },
  {
    "id": "career.aptitude",
    "domain": "career",
    "title": "직업 적성",
    "support": "partial",
    "roles": [
      "output",
      "resource",
      "officer",
      "wealth"
    ],
    "patterns": [
      "OUTPUT_WEALTH",
      "OFFICER_RESOURCE"
    ],
    "edges": [
      [
        "officer",
        "resource",
        "generation",
        "역할 요구에서 준비로 이어지는 경로"
      ],
      [
        "output",
        "wealth",
        "generation",
        "산출과 활용의 경로"
      ]
    ],
    "purpose": "준비 중심과 산출 중심의 실제 경로를 비교하여 일의 구조를 설명합니다.",
    "limit": "실제 직업 적성·역량이나 직업명을 확정하지 않습니다."
  },
  {
    "id": "career.employment",
    "domain": "career",
    "title": "취업",
    "support": "partial",
    "roles": [
      "officer",
      "resource"
    ],
    "patterns": [
      "OFFICER_RESOURCE"
    ],
    "edges": [
      [
        "officer",
        "resource",
        "generation",
        "요구와 준비의 연결"
      ]
    ],
    "purpose": "외부 역할 요구를 준비하는 관인 연결의 성립과 제한을 봅니다.",
    "limit": "채용 결과, 회사, 취업일의 직접 판단 근거는 없습니다."
  },
  {
    "id": "career.change",
    "domain": "career",
    "title": "이직",
    "support": "partial",
    "roles": [
      "officer",
      "peer",
      "output"
    ],
    "patterns": [
      "PEER_OFFICER",
      "OUTPUT_WEALTH"
    ],
    "edges": [
      [
        "officer",
        "peer",
        "control",
        "기존 역할과 자기 기준의 제어"
      ],
      [
        "output",
        "officer",
        "control",
        "산출과 역할의 제어"
      ]
    ],
    "purpose": "기존 역할·자기 기준의 시간별 형성·제한·종료를 비교합니다.",
    "limit": "역마나 역할 변화만으로 이직 발생을 단정하지 않습니다.",
    "mode": "change"
  },
  {
    "id": "career.promotion",
    "domain": "career",
    "title": "승진",
    "support": "partial",
    "roles": [
      "officer",
      "wealth",
      "resource"
    ],
    "patterns": [
      "WEALTH_OFFICER",
      "OFFICER_RESOURCE"
    ],
    "edges": [
      [
        "wealth",
        "officer",
        "generation",
        "성과 자원에서 역할 책임으로 이어지는 경로"
      ],
      [
        "officer",
        "resource",
        "generation",
        "새 역할을 뒷받침하는 준비"
      ]
    ],
    "purpose": "책임 확대를 검토할 구조적 조건과 감당·구응 제약을 구분합니다.",
    "limit": "실제 승진·직급·시점은 판단하지 않습니다."
  },
  {
    "id": "career.honor",
    "domain": "career",
    "title": "명예 및 사회적 지위",
    "support": "partial",
    "roles": [
      "officer",
      "wealth",
      "peer"
    ],
    "patterns": [
      "WEALTH_OFFICER",
      "PEER_OFFICER"
    ],
    "edges": [
      [
        "wealth",
        "officer",
        "generation",
        "성과와 외부 책임의 연결"
      ],
      [
        "officer",
        "peer",
        "control",
        "역할 기준과 자율성의 제약"
      ]
    ],
    "purpose": "관성의 실제 기능과 책임의 외부 기준을 살피되 명성 자체와 구별합니다.",
    "limit": "사회적 지위·평판·수상은 추정하지 않습니다."
  },
  {
    "id": "business.aptitude",
    "domain": "business",
    "title": "사업 적성",
    "support": "partial",
    "roles": [
      "output",
      "wealth",
      "peer"
    ],
    "patterns": [
      "PEER_OUTPUT",
      "OUTPUT_WEALTH_OFFICER",
      "PEER_WEALTH"
    ],
    "edges": [
      [
        "peer",
        "output",
        "generation",
        "자기 주도에서 산출로 이어지는 경로"
      ],
      [
        "output",
        "wealth",
        "generation",
        "산출에서 자원 활용으로 이어지는 경로"
      ]
    ],
    "purpose": "독립 활동의 산출·자원 운용 조건을 살핍니다.",
    "limit": "실제 사업가 적성이나 성과는 검증된 의미가 아닙니다."
  },
  {
    "id": "business.start",
    "domain": "business",
    "title": "창업",
    "support": "partial",
    "roles": [
      "output",
      "resource",
      "wealth"
    ],
    "patterns": [
      "OUTPUT_RESOURCE",
      "WEALTH_RESOURCE",
      "OUTPUT_WEALTH_OFFICER"
    ],
    "edges": [
      [
        "resource",
        "output",
        "control",
        "준비와 실행 간 제어"
      ],
      [
        "output",
        "wealth",
        "generation",
        "초기 산출의 자원 연결"
      ]
    ],
    "purpose": "준비에서 실행·자원 연결로 넘어가는 형성 조건을 검토합니다.",
    "limit": "창업 성사·창업일이나 초기 매출을 확정하지 않습니다.",
    "mode": "formation"
  },
  {
    "id": "business.manage",
    "domain": "business",
    "title": "경영",
    "support": "implemented",
    "roles": [
      "wealth",
      "officer",
      "resource"
    ],
    "patterns": [
      "WEALTH_OFFICER",
      "RESOURCE_OFFICER",
      "WEALTH_RESOURCE"
    ],
    "edges": [
      [
        "wealth",
        "officer",
        "generation",
        "운영 자원과 책임 기준의 연결"
      ],
      [
        "officer",
        "resource",
        "generation",
        "운영 기준을 뒷받침하는 준비"
      ]
    ],
    "purpose": "자원 운용·책임·준비의 상호작용을 경영의 구조적 관점으로 해석합니다.",
    "limit": "실제 회사 경영 능력·성과나 재무 상태는 판단하지 않습니다."
  },
  {
    "id": "business.partner",
    "domain": "business",
    "title": "동업",
    "support": "partial",
    "roles": [
      "peer",
      "wealth",
      "officer"
    ],
    "patterns": [
      "PEER_WEALTH",
      "PEER_OFFICER",
      "PEER_RESOURCE_OFFICER"
    ],
    "edges": [
      [
        "peer",
        "wealth",
        "control",
        "주도권과 공동 자원 배분의 제약"
      ],
      [
        "officer",
        "peer",
        "control",
        "책임 기준과 자기 결정의 제약"
      ]
    ],
    "purpose": "본인 명식의 자원·책임·주도권 조건을 구분합니다.",
    "limit": "상대의 능력·신뢰도와 동업 성사는 두 명식 및 현실 정보가 필요합니다."
  },
  {
    "id": "business.expand",
    "domain": "business",
    "title": "사업 확장",
    "support": "partial",
    "roles": [
      "output",
      "wealth",
      "officer"
    ],
    "patterns": [
      "OUTPUT_WEALTH_OFFICER",
      "WEALTH_OFFICER",
      "OUTPUT_OFFICER"
    ],
    "edges": [
      [
        "output",
        "wealth",
        "generation",
        "산출에서 운영 자원으로 이어지는 경로"
      ],
      [
        "wealth",
        "officer",
        "generation",
        "추가 자원과 책임의 연결"
      ]
    ],
    "purpose": "산출·자원·책임이 연쇄되는지, 시간별 강화와 제한이 있는지를 따로 봅니다.",
    "limit": "사업 규모 확대·성공·매출·시점을 추정하지 않습니다.",
    "mode": "expansion"
  },
  {
    "id": "romance.new",
    "domain": "romance",
    "title": "새로운 인연",
    "support": "partial",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "일지·전통 관계성의 새로운 기능 형성만 살피며 실제 만남과 구별합니다.",
    "limit": "새 인연·상대방의 출현이나 만남 시점을 확정할 근거는 없습니다.",
    "kin": "spouse",
    "scope": "star",
    "mode": "formation"
  },
  {
    "id": "romance.develop",
    "domain": "romance",
    "title": "관계 발전",
    "support": "partial",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "일지의 유효 경로와 제약·실제 접촉의 작용 변화를 살핍니다.",
    "limit": "관계 발전 및 상대의 애정·행동은 두 명식과 현실 정보 없이는 판단하지 않습니다.",
    "kin": "spouse",
    "scope": "palace",
    "mode": "development"
  },
  {
    "id": "romance.reunion",
    "domain": "romance",
    "title": "재회",
    "support": "unsupported",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "재회를 국소 근 회복이나 합의 발생으로 치환하지 않습니다.",
    "limit": "한 명식에서 상대의 감정·의도·재회 여부를 판단할 문헌 근거가 없습니다. 두 명식과 실제 관계 이력이 필요한 궁합 통합 요청입니다."
  },
  {
    "id": "interpersonal.benefactor",
    "domain": "interpersonal",
    "title": "귀인",
    "support": "partial",
    "roles": [
      "resource",
      "officer"
    ],
    "patterns": [
      "RESOURCE_OFFICER",
      "PEER_RESOURCE",
      "RESOURCE_OUTPUT_OFFICER"
    ],
    "edges": [
      [
        "officer",
        "resource",
        "generation",
        "요구와 지원 준비의 연결"
      ]
    ],
    "purpose": "인성의 유효 생조 및 지원 구조만 검토합니다.",
    "limit": "특정 귀인이나 천을귀인 계산·등장 시점은 등록 근거가 없습니다."
  },
  {
    "id": "interpersonal.support",
    "domain": "interpersonal",
    "title": "인복",
    "support": "partial",
    "roles": [
      "resource",
      "peer"
    ],
    "patterns": [
      "PEER_RESOURCE",
      "PEER_RESOURCE_OFFICER"
    ],
    "edges": [
      [
        "resource",
        "peer",
        "generation",
        "인성의 비겁 생조 경로"
      ]
    ],
    "purpose": "받는 지원과 자기 기준의 작용을 구분합니다.",
    "limit": "실제 주변 인물의 호의, 인맥 수, 인복의 총량은 판단하지 않습니다."
  },
  {
    "id": "interpersonal.cooperate",
    "domain": "interpersonal",
    "title": "협력",
    "support": "implemented",
    "roles": [
      "peer",
      "output",
      "officer"
    ],
    "patterns": [
      "PEER_OUTPUT",
      "PEER_OUTPUT_OFFICER",
      "OUTPUT_OFFICER"
    ],
    "edges": [
      [
        "peer",
        "output",
        "generation",
        "자기 기준과 표현의 연결"
      ],
      [
        "output",
        "officer",
        "control",
        "표현과 역할 경계의 제어"
      ]
    ],
    "purpose": "협력에서 산출·표현과 역할 경계가 연결되는 조건을 봅니다.",
    "limit": "실제 타인의 협력 여부를 확정하지 않습니다."
  },
  {
    "id": "interpersonal.compete",
    "domain": "interpersonal",
    "title": "경쟁",
    "support": "implemented",
    "roles": [
      "peer",
      "officer",
      "wealth"
    ],
    "patterns": [
      "PEER_OFFICER",
      "PEER_RESOURCE_OFFICER"
    ],
    "edges": [
      [
        "officer",
        "peer",
        "control",
        "역할 기준과 자율성의 견제"
      ],
      [
        "peer",
        "wealth",
        "control",
        "자기 결정과 자원의 견제"
      ]
    ],
    "purpose": "경쟁을 자기 기준과 자원·역할의 실제 제어 구조로 제한해 해석합니다.",
    "limit": "승패·갈등·타인의 행동을 예측하지 않습니다."
  },
  {
    "id": "marriage.spouse",
    "domain": "marriage",
    "title": "배우자 구조",
    "support": "implemented",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "배우자성 배정 및 궁위와 실제 기능의 차이를 독립적으로 봅니다.",
    "limit": "배우자의 성격·외모·존재·성적 지향을 추정하지 않습니다.",
    "kin": "spouse",
    "scope": "star",
    "mode": "structure"
  },
  {
    "id": "marriage.timing",
    "domain": "marriage",
    "title": "결혼운",
    "support": "partial",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "배우자성 및 일지의 실제 시간 구간 작용을 구분하여 관찰합니다.",
    "limit": "혼인 성립이나 결혼 시점은 확정하지 않습니다.",
    "kin": "spouse",
    "scope": "both",
    "mode": "formation"
  },
  {
    "id": "marriage.conjugal",
    "domain": "marriage",
    "title": "부부관계",
    "support": "partial",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "배우자궁의 실제 국소 기능 및 관련 성의 제약이 함께 있는지 살핍니다.",
    "limit": "상대의 행동·부부 만족도·혼인 유지 여부를 한 명식으로 판단하지 않습니다.",
    "kin": "spouse",
    "scope": "both",
    "mode": "development"
  },
  {
    "id": "family.parents",
    "domain": "family",
    "title": "부모",
    "support": "implemented",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "편재 부친성 및 정인 모친성의 다른 배정과 궁위·기능을 비교합니다.",
    "limit": "부모의 실제 건강·재산·생사·행동을 추정하지 않습니다.",
    "kin": "parents",
    "scope": "both",
    "mode": "structure"
  },
  {
    "id": "family.siblings",
    "domain": "family",
    "title": "형제자매",
    "support": "implemented",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "비겁의 부조 및 자원 제어와 월주 관찰을 분리합니다.",
    "limit": "형제자매 수·관계 만족도나 실제 행동을 판단하지 않습니다.",
    "kin": "siblings",
    "scope": "both",
    "mode": "structure"
  },
  {
    "id": "family.children",
    "domain": "family",
    "title": "자녀",
    "support": "implemented",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "문헌별 역사적 자녀성 배정과 시주의 실제 기능을 구분합니다.",
    "limit": "출산 여부·자녀 수·건강·미래를 단정하지 않습니다.",
    "kin": "children",
    "scope": "both",
    "mode": "structure"
  },
  {
    "id": "family.relations",
    "domain": "family",
    "title": "가족관계",
    "support": "implemented",
    "roles": [],
    "patterns": [],
    "edges": [],
    "purpose": "부모·형제·자녀 관련 서로 다른 기능의 지원·제약을 비교합니다.",
    "limit": "가족 전체 화목·불화나 구성원의 행동을 단정하지 않습니다.",
    "kin": "family",
    "scope": "both",
    "mode": "development"
  }
] as const satisfies readonly ChapterSpec[];
export type ExpertSevenChapterId=typeof EXPERT_SEVEN_CHAPTERS[number]['id'];
