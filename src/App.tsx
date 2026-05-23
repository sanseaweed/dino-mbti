import { useMemo, useState } from "react";
import "./App.css";

const dinosaurs = [
  "티라노사우르스",
  "벨로키랍토르",
  "트리케라톱스",
  "브라키오사우르스",
  "스테고사우르스",
  "안킬로사우르스",
  "테리지노사우르스",
  "모사사우르스",
  "파키케팔로사우르스",
  "프테라노돈",
  "파라사우롤로푸스",
  "콤프소그나투스",
] as const;

type DinoName = (typeof dinosaurs)[number];
type Step = "home" | "quiz" | "result" | "dex";

type ScoreMap = Record<DinoName, number>;
type PartialScoreMap = Partial<Record<DinoName, number>>;

type Answer = {
  label: "A" | "B" | "C" | "D";
  text: string;
  scores: PartialScoreMap;
};

type Question = {
  id: number;
  question: string;
  answers: Answer[];
};

type RankedResult = [DinoName, number];

function getScoreEntries(scoreMap: ScoreMap): RankedResult[] {
  return Object.entries(scoreMap) as RankedResult[];
}

function getPartialScoreEntries(scoreMap: PartialScoreMap): RankedResult[] {
  return Object.entries(scoreMap) as RankedResult[];
}

const dinoProfiles: Record<DinoName, {
  image: string;
  catchphrase: string;
  description: string;
  keywords: string[];
  goodCompatibility: string[];
  badCompatibility: string[];
}> = {
  "티라노사우르스": {
    image: "/dinosaurs/tyrannosaurus.png",
    catchphrase: "가만히 있어도 모두가 의식하는 최상위 포식자",
    description: `가만히 있어도 모두가 의식하는 강한 존재감의 타입이에요.
평소에는 굳이 앞에 나서지 않지만, 중요한 순간이 오면 확실하게 결정을 내리고 분위기를 장악해요. 자기 기준이 분명하고 약한 모습을 쉽게 보이지 않으려는 편이에요.
다만 자존심이 강해서 누군가 자신의 방식을 흔들려고 하면 예민하게 반응할 수 있어요.`,
    keywords: ["리더십", "자신감", "추진력"],
    goodCompatibility: [
      "트리케라톱스: 강한 리더십과 단단한 의리가 만나 서로를 믿고 버틸 수 있는 조합이에요.",
      "안킬로사우르스: 티라노의 추진력에 안킬로사우르스의 안정감이 더해져 든든한 팀이 돼요.",
    ],
    badCompatibility: [
      "벨로키랍토르: 티라노는 정면 돌파를 좋아하고 벨로키랍토르는 우회 전략을 좋아해 방식이 자주 부딪혀요.",
      "파키케팔로사우르스: 둘 다 자존심이 강해서 사소한 일도 주도권 싸움으로 번질 수 있어요.",
    ],

  },
  "벨로키랍토르": {
    image: "/dinosaurs/velociraptor.png",
    catchphrase: "힘보다 눈치와 타이밍으로 이기는 전략가",
    description: `상황을 빠르게 읽고 가장 유리한 타이밍을 찾아내는 전략가 타입이에요.
힘으로 밀어붙이기보다 눈치, 관찰력, 순발력으로 문제를 해결하는 편이에요. 사람 사이의 미묘한 분위기도 잘 파악해서 어디서 어떻게 움직여야 할지 감이 좋아요.
다만 생각이 너무 빠르게 돌아가서 가끔 계산적으로 보일 수 있어요.`,
    keywords: ["재치", "민첩함", "승부욕"],
    goodCompatibility: [
      "콤프소그나투스: 둘 다 눈치가 빠르고 민첩해서 말하지 않아도 상황을 잘 읽어요.",
      "파라사우롤로푸스: 벨로키랍토르의 전략 감각과 파라사우롤로푸스의 소통력이 잘 맞아요.",
    ],
    badCompatibility: [
      "티라노사우르스: 티라노의 압도적인 방식이 벨로키랍토르에게는 답답하거나 부담스럽게 느껴질 수 있어요.",
      "브라키오사우르스: 빠르게 판단하는 벨로키랍토르와 천천히 보는 브라키오사우르스는 속도 차이가 커요.",
    ],
  },
  "트리케라톱스": {
    image: "/dinosaurs/triceratops.png",
    catchphrase: "내 사람 건드리면 뿔부터 나가는 든든한 수호자",
    description: `평소에는 차분하고 안정적이지만, 소중한 사람을 지킬 때는 누구보다 단단해지는 타입이에요.
책임감과 의리가 강하고, 한 번 마음을 준 사람에게는 쉽게 등을 돌리지 않아요. 갈등을 피하려고만 하기보다 필요할 때는 정면으로 맞서는 힘도 있어요.
다만 한 번 마음이 상하면 쉽게 풀리지 않고, 고집이 세질 수 있어요.`,
    keywords: ["책임감", "신뢰감", "안정감"],
    goodCompatibility: [
      "티라노사우르스: 티라노의 강한 결단력과 트리케라톱스의 책임감이 서로를 단단하게 만들어줘요.",
      "브라키오사우르스: 둘 다 안정적인 관계를 좋아해서 편안하고 오래 가는 조합이에요.",
    ],
    badCompatibility: [
      "모사사우르스: 트리케라톱스는 명확한 신뢰를 원하지만, 모사사우르스는 속을 쉽게 드러내지 않아요.",
      "파키케팔로사우르스: 둘 다 물러서지 않는 성향이라 의견이 갈리면 정면충돌하기 쉬워요.",
    ],
  },
  "브라키오사우르스": {
    image: "/dinosaurs/brachiosaurus.png",
    catchphrase: "높은 곳에서 천천히 세상을 바라보는 평화로운 거인",
    description: `작은 일에 쉽게 흔들리지 않고 멀리 바라보는 평화로운 타입이에요.
급하게 판단하기보다 천천히 상황을 살피고, 주변 사람들에게 편안한 분위기를 만들어줘요. 경쟁이나 갈등보다는 안정과 조화를 더 중요하게 생각해요.
다만 행동이 느려 보이거나, 현실적인 문제 앞에서 조금 답답해 보일 수 있어요.`,
    keywords: ["평온함", "배려심", "포용력"],
    goodCompatibility: [
      "트리케라톱스: 브라키오사우르스의 여유와 트리케라톱스의 든든함이 안정감을 줘요.",
      "스테고사우르스: 둘 다 자기 페이스를 존중해서 함께 있어도 부담이 적어요.",
    ],
    badCompatibility: [
      "벨로키랍토르: 벨로키랍토르의 빠른 계산과 움직임이 브라키오사우르스에게는 피곤하게 느껴질 수 있어요.",
      "모사사우르스: 브라키오사우르스는 평화를 원하지만, 모사사우르스의 깊고 강한 분위기가 부담스러울 수 있어요.",
    ],
  },
  "스테고사우르스": {
    image: "/dinosaurs/stegosaurus.png",
    catchphrase: "느긋해 보여도 자기 기준은 절대 안 꺾는 고집러",
    description: `겉으로는 느긋하고 둥글둥글해 보이지만, 자기만의 기준은 확실한 타입이에요.
남의 속도에 쉽게 휩쓸리지 않고 자기 리듬대로 움직이는 편이에요. 평화로운 분위기를 좋아하지만, 선을 넘는 순간 은근히 단단한 고집을 보여줘요.
다만 변화에 적응하는 데 시간이 걸리고, 설득하기 어려운 면이 있을 수 있어요.`,
    keywords: ["감성", "개성", "자기세계"],
    goodCompatibility: [
      "브라키오사우르스: 둘 다 느긋하고 안정적인 분위기를 좋아해서 편안하게 어울려요.",
      "안킬로사우르스: 서로의 조용함과 단단함을 이해해서 큰 충돌 없이 오래 가는 조합이에요.",
    ],
    badCompatibility: [
      "파라사우롤로푸스: 스테고사우르스는 조용한 리듬을 좋아하지만, 파라사우롤로푸스는 계속 분위기를 움직이려 해요.",
      "프테라노돈: 한쪽은 안정감을 원하고, 한쪽은 자유를 원해서 생활 방식이 잘 안 맞을 수 있어요.",
    ],
  },
  "안킬로사우르스": {
    image: "/dinosaurs/ankylosaurus.png",
    catchphrase: "쉽게 열리진 않지만 한 번 믿으면 끝까지 지키는 철벽",
    description: `쉽게 마음을 열지는 않지만, 한 번 믿은 사람은 끝까지 지키는 타입이에요.
조심스럽고 신중해서 낯선 상황에서는 먼저 방어 태세를 갖추는 편이에요. 안정감을 중요하게 생각하고, 자신이 정한 안전한 영역 안에서는 누구보다 든든해요.
다만 방어적인 태도 때문에 가까워지기까지 시간이 오래 걸릴 수 있어요.`,
    keywords: ["신중함", "단단함", "방어력"],
    goodCompatibility: [
      "티라노사우르스: 티라노의 강한 추진력 뒤를 안킬로사우르스가 단단하게 받쳐줘요.",
      "스테고사우르스: 둘 다 조심스럽고 자기 기준이 확실해서 서로의 거리를 존중해요.",
    ],
    badCompatibility: [
      "테리지노사우르스: 안킬로사우르스는 안정감을 원하지만, 테리지노사우르스의 예민한 개성이 부담될 수 있어요.",
      "파라사우롤로푸스: 안킬로사우르스는 조용히 있고 싶은데, 파라사우롤로푸스는 계속 소통하려 해서 피로해질 수 있어요.",
    ],
  },
  "테리지노사우르스": {
    image: "/dinosaurs/therizinosaurus.png",
    catchphrase: "예민한 감각과 날카로운 취향의 독특한 예술가",
    description: `예민한 감각과 독특한 취향을 가진 개성 강한 타입이에요.
남들이 그냥 지나치는 분위기나 디테일도 잘 느끼고, 자기만의 세계가 뚜렷해요. 겉으로는 조용해 보여도 안에는 선명한 기준과 취향이 자리 잡고 있어요.
다만 예민함이 날카롭게 드러날 때가 있어, 주변 사람이 거리감을 느낄 수도 있어요.`,
    keywords: ["독특함", "섬세함", "반전매력"],
    goodCompatibility: [
      "프테라노돈: 둘 다 자유롭고 개성이 강해서 서로의 독특함을 억지로 고치려 하지 않아요.",
      "모사사우르스: 테리지노사우르스의 예민함과 모사사우르스의 깊은 분위기가 묘하게 잘 맞아요.",
    ],
    badCompatibility: [
      "안킬로사우르스: 테리지노사우르스는 표현이 날카롭고, 안킬로사우르스는 그걸 방어적으로 받아들일 수 있어요.",
      "트리케라톱스: 트리케라톱스의 원칙적인 태도가 테리지노사우르스에게는 답답하게 느껴질 수 있어요.",
    ],
  },
  "모사사우르스": {
    image: "/dinosaurs/mosasaurus.png",
    catchphrase: "조용한 수면 아래 압도적인 존재감을 숨긴 심해의 지배자",
    description: `겉으로는 조용해 보여도 안쪽에는 강한 에너지와 깊은 감정을 숨긴 타입이에요.
자신의 영역 안에서는 압도적인 집중력과 존재감을 보여줘요. 쉽게 속을 드러내지는 않지만, 한 번 마음을 정하면 깊고 강하게 몰입하는 편이에요.
다만 감정을 잘 표현하지 않아 주변 사람이 속마음을 알기 어려울 수 있어요.`,
    keywords: ["카리스마", "몰입력", "지배력"],
    goodCompatibility: [
      "테리지노사우르스: 둘 다 쉽게 설명되지 않는 깊은 분위기가 있어서 서로의 독특함을 알아봐요.",
      "티라노사우르스: 육지의 지배자와 바다의 지배자가 만나 서로의 강한 존재감을 인정해요.",
    ],
    badCompatibility: [
      "트리케라톱스: 트리케라톱스는 명확하고 안정적인 관계를 원하지만, 모사사우르스는 감정을 깊이 숨기는 편이에요.",
      "콤프소그나투스: 모사사우르스의 압도적인 분위기가 콤프소그나투스에게는 너무 크게 느껴질 수 있어요.",
    ],
  },
  "파키케팔로사우르스": {
    image: "/dinosaurs/parasaurolophus.png",
    catchphrase: "작아 보여도 자존심 하나로 정면 돌파하는 승부사",
    description: `작아 보여도 자존심과 승부욕만큼은 누구에게도 지지 않는 타입이에요.
무시당하는 것을 싫어하고, 자신의 능력을 증명하고 싶어 하는 마음이 강해요. 어려운 상황에서도 쉽게 물러서지 않고 정면으로 부딪혀 보는 편이에요.
다만 자존심이 앞서면 사소한 일도 경쟁처럼 받아들일 수 있어요.`,
    keywords: ["고집", "돌파력", "승부근성"],
    goodCompatibility: [
      "벨로키랍토르: 파키케팔로사우르스의 승부욕에 벨로키랍토르의 전략이 더해져 좋은 콤비가 돼요.",
      "콤프소그나투스: 파키케팔로사우르스가 앞에서 부딪히고, 콤프소그나투스가 뒤에서 분위기를 읽어줘요.",
    ],
    badCompatibility: [
      "티라노사우르스: 둘 다 지기 싫어해서 작은 의견 차이도 힘겨루기로 커질 수 있어요.",
      "트리케라톱스: 둘 다 정면으로 버티는 성향이라 한 번 부딪히면 쉽게 물러서지 않아요.",
    ],
  },
  "프테라노돈": {
    image: "/dinosaurs/pteranodon.png",
    catchphrase: "어디에도 묶이지 않고 바람 따라 움직이는 자유로운 방랑자",
    description: `어디에도 묶이지 않고 자유롭게 움직이고 싶은 타입이에요.
새로운 장소, 새로운 사람, 새로운 가능성에 끌리고, 답답한 규칙이나 반복되는 일상에는 쉽게 지루함을 느껴요. 멀리서 상황을 바라보는 감각도 좋아요.
다만 너무 자유를 중요하게 생각하다 보면 주변 사람들에게 불안정하게 보일 수 있어요.`,
    keywords: ["자유로움", "호기심", "모험심"],
    goodCompatibility: [
      "테리지노사우르스: 둘 다 남들과 다른 취향과 자유로운 방식을 존중할 줄 알아요.",
      "파라사우롤로푸스: 프테라노돈의 자유로움과 파라사우롤로푸스의 밝은 소통력이 가볍게 잘 어울려요.",
    ],
    badCompatibility: [
      "스테고사우르스: 프테라노돈은 움직이고 싶어 하고, 스테고사우르스는 익숙한 자리를 지키고 싶어 해요.",
      "안킬로사우르스: 프테라노돈의 자유로운 태도가 안킬로사우르스에게는 불안정하게 느껴질 수 있어요.",
    ],
  },
  "파라사우롤로푸스": {
    image: "/dinosaurs/parasaurolophus.png",
    catchphrase: "어색한 공기도 자기 목소리로 풀어내는 무리의 확성기",
    description: `사람들 사이의 분위기를 읽고 자연스럽게 연결해주는 소통형 타입이에요.
어색한 공기를 부드럽게 만들고, 주변 사람들이 편하게 말할 수 있도록 분위기를 열어줘요. 혼자 돋보이기보다는 함께 있을 때 에너지가 살아나는 편이에요.
다만 주변 반응에 민감해서 사람들의 기분에 쉽게 영향을 받을 수 있어요.`,
    keywords: ["친화력", "소통력", "분위기메이커"],
    goodCompatibility: [
      "벨로키랍토르: 벨로키랍토르가 상황을 읽고, 파라사우롤로푸스가 분위기를 풀어줘요.",
      "프테라노돈: 둘 다 가볍고 자유로운 흐름을 좋아해서 함께 있으면 분위기가 밝아져요.",
    ],
    badCompatibility: [
      "안킬로사우르스: 파라사우롤로푸스는 마음을 나누고 싶지만, 안킬로사우르스는 쉽게 열리지 않아요.",
      "모사사우르스: 파라사우롤로푸스의 밝은 표현이 모사사우르스에게는 가볍게 느껴질 수 있어요.",
    ],
  },
  "콤프소그나투스": {
    image: "/dinosaurs/compsognathus.png",
    catchphrase: "작고 조용하지만 누구보다 빠르게 살아남는 눈치왕",
    description: `작고 조용하지만 주변 변화를 빠르게 감지하는 민첩한 생존자 타입이에요.
처음에는 낯을 가리거나 조심스럽게 행동하지만, 상황을 파악하는 능력이 좋아요. 위험한 분위기를 빨리 읽고, 무리하지 않고 안전한 길을 찾는 데 강해요.
다만 자신을 너무 작게 느껴서 할 수 있는 일도 망설일 때가 있어요.`,
    keywords: ["눈치", "장난기", "적응력"],
    goodCompatibility: [
      "벨로키랍토르: 둘 다 빠르게 분위기를 읽고 움직여서 작은 신호만으로도 잘 통하는 조합이에요.",
      "브라키오사우르스: 브라키오사우르스의 편안한 분위기가 콤프소그나투스를 안심시켜줘요.",
    ],
    badCompatibility: [
      "모사사우르스: 모사사우르스의 깊고 강한 에너지가 콤프소그나투스에게는 부담스럽게 느껴질 수 있어요.",
      "티라노사우르스: 티라노사우르스의 압도적인 존재감 앞에서 콤프소그나투스는 쉽게 위축될 수 있어요.",
    ],
  },
};

const dinoQuestionScores: Record<DinoName, number[]> = {
  티라노사우르스: [5, 5, 3, 3, 0, 3, 0, 5, 3, 0, 3, 3],
  벨로키랍토르: [5, 6, 4, 5, 5, 0, 1, 0, 0, 5, 1, 3],
  트리케라톱스: [3, 0, 5, 1, 1, 4, 3, 6, 1, 5, 4, 5],
  브라키오사우르스: [1, 5, 1, 1, 5, 4, 5, 1, 4, 3, 5, 3],
  스테고사우르스: [4, 4, 3, 1, 4, 3, 3, 3, 5, 1, 5, 3],
  안킬로사우르스: [5, 3, 5, 3, 3, 5, 1, 3, 3, 1, 1, 1],
  테리지노사우르스: [1, 0, 0, 5, 5, 1, 5, 5, 4, 5, 0, 5],
  모사사우르스: [4, 1, 1, 8, 1, 5, 1, 4, 5, 1, 3, 1],
  파키케팔로사우르스: [0, 0, 5, 8, 0, 5, 0, 3, 5, 1, 5, 5],
  프테라노돈: [3, 5, 1, 0, 6, 0, 8, 5, 0, 3, 5, 1],
  파라사우롤로푸스: [5, 6, 3, 0, 1, 5, 1, 0, 5, 3, 1, 5],
  콤프소그나투스: [1, 1, 5, 1, 5, 1, 8, 1, 1, 8, 3, 1],
};

function scoreFor(questionIndex: number, selectedDinosaurs: DinoName[]): PartialScoreMap {
  return selectedDinosaurs.reduce<PartialScoreMap>((acc, dino) => {
    acc[dino] = dinoQuestionScores[dino][questionIndex];
    return acc;
  }, {});
}

const questions: Question[] = [
  {
    id: 1,
    question: "친구들 사이에 분위기가 갑자기 싸해졌다. 나는?",
    answers: [
      { label: "A", text: "일단 내가 정리해서 분위기를 잡는다", scores: scoreFor(0, ["티라노사우르스", "안킬로사우르스", "트리케라톱스"]) },
      { label: "B", text: "누가 왜 불편한지 조용히 파악한다", scores: scoreFor(0, ["벨로키랍토르", "파라사우롤로푸스", "스테고사우르스"]) },
      { label: "C", text: "농담이나 말로 분위기를 풀어본다", scores: scoreFor(0, ["파라사우롤로푸스", "스테고사우르스", "프테라노돈"]) },
      { label: "D", text: "괜히 끼지 않고 상황을 지켜본다", scores: scoreFor(0, ["모사사우르스", "브라키오사우르스", "테리지노사우르스"]) },
    ],
  },
  {
    id: 2,
    question: "새로운 모임에 처음 들어갔을 때 나는?",
    answers: [
      { label: "A", text: "자연스럽게 대화를 주도한다", scores: scoreFor(1, ["티라노사우르스", "파라사우롤로푸스", "프테라노돈"]) },
      { label: "B", text: "먼저 사람들의 성향을 관찰한다", scores: scoreFor(1, ["벨로키랍토르", "안킬로사우르스", "스테고사우르스"]) },
      { label: "C", text: "편해 보이는 사람 옆에 조용히 있는다", scores: scoreFor(1, ["브라키오사우르스", "스테고사우르스", "안킬로사우르스"]) },
      { label: "D", text: "여기저기 돌아다니며 분위기를 탐색한다", scores: scoreFor(1, ["프테라노돈", "벨로키랍토르", "파라사우롤로푸스"]) },
    ],
  },
  {
    id: 3,
    question: "팀플에서 한 사람이 계속 일을 미루고 있다. 나는?",
    answers: [
      { label: "A", text: "더 기다리기 답답해서 직접 말하고 정리한다", scores: scoreFor(2, ["파키케팔로사우르스", "트리케라톱스", "안킬로사우르스"]) },
      { label: "B", text: "팀 분위기가 깨지지 않게 중간에서 조율한다", scores: scoreFor(2, ["파라사우롤로푸스", "티라노사우르스", "스테고사우르스"]) },
      { label: "C", text: "그 사람이 안 해도 돌아가게 조용히 대비한다", scores: scoreFor(2, ["안킬로사우르스", "벨로키랍토르", "트리케라톱스"]) },
      { label: "D", text: "상황을 보다가 필요한 부분을 빠르게 대신 메운다", scores: scoreFor(2, ["콤프소그나투스", "벨로키랍토르", "파키케팔로사우르스"]) },
    ],
  },
  {
    id: 4,
    question: "누군가 내 의견을 대놓고 반박했다. 나는?",
    answers: [
      { label: "A", text: "바로 맞받아치며 내 입장을 확실히 말한다", scores: scoreFor(3, ["파키케팔로사우르스", "모사사우르스", "티라노사우르스"]) },
      { label: "B", text: "일단 듣고 허점을 찾아 차분히 대응한다", scores: scoreFor(3, ["벨로키랍토르", "안킬로사우르스", "트리케라톱스"]) },
      { label: "C", text: "말투나 태도가 선을 넘었다고 느끼면 날카롭게 짚는다", scores: scoreFor(3, ["테리지노사우르스", "모사사우르스", "파키케팔로사우르스"]) },
      { label: "D", text: "굳이 싸우지 않고 조용히 거리를 둔다", scores: scoreFor(3, ["브라키오사우르스", "스테고사우르스", "콤프소그나투스"]) },
    ],
  },
  {
    id: 5,
    question: "혼자 여행 계획을 짜게 됐다. 나는?",
    answers: [
      { label: "A", text: "남들 후기보다 내 취향에 맞는 장소를 중심으로 고른다", scores: scoreFor(4, ["테리지노사우르스", "벨로키랍토르", "스테고사우르스"]) },
      { label: "B", text: "숙소, 동선, 맛집, 시간을 꼼꼼히 비교해서 정한다", scores: scoreFor(4, ["벨로키랍토르", "콤프소그나투스", "안킬로사우르스"]) },
      { label: "C", text: "많이 돌아다니기보다 편하게 쉬는 흐름을 중요하게 본다", scores: scoreFor(4, ["브라키오사우르스", "스테고사우르스", "트리케라톱스"]) },
      { label: "D", text: "큰 틀만 정하고 그때그때 끌리는 곳을 찾아다닌다", scores: scoreFor(4, ["프테라노돈", "콤프소그나투스", "테리지노사우르스"]) },
    ],
  },
  {
    id: 6,
    question: "스트레스를 많이 받았을 때 나는?",
    answers: [
      { label: "A", text: "혼자 조용히 가라앉을 시간이 필요하다", scores: scoreFor(5, ["모사사우르스", "안킬로사우르스", "스테고사우르스"]) },
      { label: "B", text: "믿는 사람에게 털어놓으며 풀고 싶다", scores: scoreFor(5, ["파라사우롤로푸스", "브라키오사우르스", "트리케라톱스"]) },
      { label: "C", text: "몸을 움직이거나 바로 해결하려고 한다", scores: scoreFor(5, ["파키케팔로사우르스", "티라노사우르스", "모사사우르스"]) },
      { label: "D", text: "익숙한 루틴으로 돌아가며 안정감을 찾는다", scores: scoreFor(5, ["안킬로사우르스", "트리케라톱스", "브라키오사우르스"]) },
    ],
  },
  {
    id: 7,
    question: "주말에 갑자기 하루가 완전히 비었다. 나는?",
    answers: [
      { label: "A", text: "평소 가보고 싶던 특이한 장소나 취향 맞는 곳을 찾아간다", scores: scoreFor(6, ["테리지노사우르스", "프테라노돈", "브라키오사우르스"]) },
      { label: "B", text: "가까운 곳이라도 훌쩍 나가서 바람을 쐰다", scores: scoreFor(6, ["프테라노돈", "콤프소그나투스", "스테고사우르스"]) },
      { label: "C", text: "편한 사람과 느긋하게 시간을 보내고 싶다", scores: scoreFor(6, ["브라키오사우르스", "트리케라톱스", "스테고사우르스"]) },
      { label: "D", text: "그때그때 끌리는 걸 빠르게 골라서 움직인다", scores: scoreFor(6, ["콤프소그나투스", "프테라노돈", "벨로키랍토르"]) },
    ],
  },
  {
    id: 8,
    question: "이 중 내가 가장 싫어하는 상황은?",
    answers: [
      { label: "A", text: "누가 나를 무시하거나 얕보는 상황", scores: scoreFor(7, ["티라노사우르스", "모사사우르스", "파키케팔로사우르스"]) },
      { label: "B", text: "내 자유를 지나치게 제한하는 상황", scores: scoreFor(7, ["프테라노돈", "테리지노사우르스", "모사사우르스"]) },
      { label: "C", text: "내가 지키던 안정감이 갑자기 무너지는 상황", scores: scoreFor(7, ["트리케라톱스", "안킬로사우르스", "스테고사우르스"]) },
      { label: "D", text: "내 기준이나 취향을 함부로 평가받는 상황", scores: scoreFor(7, ["테리지노사우르스", "프테라노돈", "티라노사우르스"]) },
    ],
  },
  {
    id: 9,
    question: "내 생각이나 감정을 표현할 때 나는?",
    answers: [
      { label: "A", text: "돌려 말하기보다 솔직하게 바로 말하는 편이다", scores: scoreFor(8, ["파키케팔로사우르스", "모사사우르스", "스테고사우르스"]) },
      { label: "B", text: "상대가 편하게 받아들일 수 있게 부드럽게 말한다", scores: scoreFor(8, ["파라사우롤로푸스", "브라키오사우르스", "스테고사우르스"]) },
      { label: "C", text: "말보다 행동이나 분위기로 보여주는 편이다", scores: scoreFor(8, ["모사사우르스", "안킬로사우르스", "트리케라톱스"]) },
      { label: "D", text: "아무에게나 말하지 않고, 믿는 사람에게만 깊게 말한다", scores: scoreFor(8, ["테리지노사우르스", "파라사우롤로푸스", "모사사우르스"]) },
    ],
  },
  {
    id: 10,
    question: "새 물건을 하나 사야 한다면 나는?",
    answers: [
      { label: "A", text: "오래 쓸 수 있고 튼튼한 걸 고른다", scores: scoreFor(9, ["트리케라톱스", "안킬로사우르스", "브라키오사우르스"]) },
      { label: "B", text: "디자인이나 취향이 확실히 맞는 걸 고른다", scores: scoreFor(9, ["테리지노사우르스", "벨로키랍토르", "프테라노돈"]) },
      { label: "C", text: "후기와 성능을 비교해서 가장 효율적인 걸 고른다", scores: scoreFor(9, ["콤프소그나투스", "벨로키랍토르", "파라사우롤로푸스"]) },
      { label: "D", text: "끌리는 게 있으면 일단 써보고 판단한다", scores: scoreFor(9, ["콤프소그나투스", "프테라노돈", "테리지노사우르스"]) },
    ],
  },
  {
    id: 11,
    question: "꽤 열심히 했는데 결과가 별로였다. 나는?",
    answers: [
      { label: "A", text: "분해서 다시 한 번 제대로 부딪힌다", scores: scoreFor(10, ["파키케팔로사우르스", "티라노사우르스", "프테라노돈"]) },
      { label: "B", text: "뭐가 문제였는지 조용히 되짚어본다", scores: scoreFor(10, ["스테고사우르스", "트리케라톱스", "브라키오사우르스"]) },
      { label: "C", text: "일단 쉬면서 마음을 회복할 시간이 필요하다", scores: scoreFor(10, ["브라키오사우르스", "스테고사우르스", "모사사우르스"]) },
      { label: "D", text: "너무 붙잡지 않고 다른 가능성을 찾아본다", scores: scoreFor(10, ["프테라노돈", "콤프소그나투스", "파라사우롤로푸스"]) },
    ],
  },
  {
    id: 12,
    question: "친구들과 게임이나 내기를 하게 됐다. 나는?",
    answers: [
      { label: "A", text: "이왕 하는 거 제대로 이기고 싶다", scores: scoreFor(11, ["파키케팔로사우르스", "티라노사우르스", "트리케라톱스"]) },
      { label: "B", text: "지더라도 분위기가 재밌으면 좋다", scores: scoreFor(11, ["파라사우롤로푸스", "브라키오사우르스", "스테고사우르스"]) },
      { label: "C", text: "규칙과 흐름을 파악해서 안정적으로 간다", scores: scoreFor(11, ["트리케라톱스", "벨로키랍토르", "안킬로사우르스"]) },
      { label: "D", text: "남들이 예상 못 한 방식으로 해보고 싶다", scores: scoreFor(11, ["테리지노사우르스", "콤프소그나투스", "파키케팔로사우르스"]) },
    ],
  },
];

export default function DinoMbtiApp() {
  const [step, setStep] = useState<Step>("home");
  const [selectedDexDino, setSelectedDexDino] = useState<DinoName>("티라노사우르스");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [scores, setScores] = useState<ScoreMap>(() => createEmptyScores());
  const [selectedAnswers, setSelectedAnswers] = useState<Answer[]>([]);
  const getShareText = (dinoName: string) => {
    const shareTexts: Record<string, string> = {
      티라노사우르스: "나는 티라노사우르스 유형이 나왔어, 강렬하고 존재감 있는 리더형!",
      벨로키랍토르: "나는 벨로키랍토르 유형이 나왔어, 빠르고 영리한 전략가형!",
      트리케라톱스: "나는 트리케라톱스 유형이 나왔어, 든든하고 의리 있는 수호자형!",
      브라키오사우르스: "나는 브라키오사우르스 유형이 나왔어, 느긋하지만 단단한 평화주의자형!",
      스테고사우르스: "나는 스테고사우르스 유형이 나왔어, 조용하지만 개성 있는 감성형!",
      안킬로사우르스: "나는 안킬로사우르스 유형이 나왔어, 단단하고 신중한 방어형!",
      테리지노사우르스: "나는 테리지노사우르스 유형이 나왔어, 독특한 매력을 가진 반전형!",
      모사사우르스: "나는 모사사우르스 유형이 나왔어, 깊고 강한 몰입형!",
      파키케팔로사우르스: "나는 파키케팔로사우르스 유형이 나왔어, 고집 있지만 추진력 있는 돌파형!",
      프테라노돈: "나는 프테라노돈 유형이 나왔어, 자유롭고 시야가 넓은 탐험가형!",
      파라사우롤로푸스: "나는 파라사우롤로푸스 유형이 나왔어, 다정하고 분위기를 살리는 소통형!",
      콤프소그나투스: "나는 콤프소그나투스 유형이 나왔어, 작지만 빠르고 눈치 좋은 생존형!",
    };

    return shareTexts[dinoName] ?? "나는 공룡 성격 유형 테스트를 해봤어 🦖";
  };
  const handleShare = async () => {
    const shareUrl = window.location.origin + window.location.pathname;
    const shareText = `${getShareText(result[0])}\n\n너도 어떤 공룡인지 테스트해봐!`;
    const fullShareText = `${shareText}\n${shareUrl}`;

    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    try {
      if (isMobile && navigator.share) {
        await navigator.share({
          title: "공룡 성격 유형 테스트",
          text: shareText,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(fullShareText);
        alert("공유 문구와 링크가 복사됐어요!");
      }
    } catch (error) {
      console.log("공유가 취소되었거나 실패했습니다.", error);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const result = useMemo(() => {
    return getScoreEntries(scores).sort((a, b) => b[1] - a[1])[0];
  }, [scores]);

  function createEmptyScores(): ScoreMap {
  return Object.fromEntries(dinosaurs.map((dino) => [dino, 0])) as ScoreMap;
}

function startTest() {
    setStep("quiz");
    setCurrentQuestionIndex(0);
    setScores(createEmptyScores());
    setSelectedAnswers([]);
  }

  function selectAnswer(answer: Answer) {
    setScores((prev) => {
      const next = { ...prev };
      getPartialScoreEntries(answer.scores).forEach(([dino, score]) => {
        next[dino] += score;
      });
      return next;
    });

    setSelectedAnswers((prev) => [...prev, answer]);

    if (currentQuestionIndex === questions.length - 1) {
      setStep("result");
      return;
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  }

  function goBack() {
    if (currentQuestionIndex === 0) {
      setStep("home");
      return;
    }

    const previousAnswer = selectedAnswers[selectedAnswers.length - 1];

    if (previousAnswer) {
      setScores((prev) => {
        const next = { ...prev };
        getPartialScoreEntries(previousAnswer.scores).forEach(([dino, score]) => {
          next[dino] -= score;
        });
        return next;
      });
    }

    setSelectedAnswers((prev) => prev.slice(0, -1));
    setCurrentQuestionIndex((prev) => prev - 1);
  }

  if (step === "dex") {
    const renderDexDetail = (dinoName: DinoName, mobile = false) => {
    const profile = dinoProfiles[dinoName];

    return (
      <aside className={`dex-detail ${mobile ? "dex-detail--mobile" : ""}`}>
        <img
          src={profile.image}
          alt={dinoName}
          className="dex-detail__image"
        />

        <h2 className="dex-detail__title">{dinoName}</h2>

        <p className="dex-detail__catchphrase">
          {profile.catchphrase}
        </p>

        <p className="dex-detail__description">
          {profile.description}
        </p>

        <div className="dex-detail__section">
          <h3>키워드</h3>
          <div className="keyword-list">
            {profile.keywords.map((keyword) => (
              <span key={keyword} className="keyword-chip">
                #{keyword}
              </span>
            ))}
          </div>
        </div>

        <div className="compatibility-grid compatibility-grid--dex">
          <div className="compatibility-box compatibility-box--good">
            <h3 className="compatibility-title compatibility-title--good">
              잘 맞는 공룡
            </h3>
            <div className="stack-list">
              {profile.goodCompatibility.map((item) => (
                <p key={item} className="compatibility-item">
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div className="compatibility-box compatibility-box--bad">
            <h3 className="compatibility-title compatibility-title--bad">
              덜 맞는 공룡
            </h3>
            <div className="stack-list">
              {profile.badCompatibility.map((item) => (
                <p key={item} className="compatibility-item">
                  {item}
                </p>
              ))}
            </div>
          </div>
        </div>
      </aside>
    );
  };
    return (
      <main className="page page--dex">
        <div className="container container--wide">
          <button onClick={() => setStep("home")} className="back-button">
            ← 뒤로가기
          </button>

          <section className="dex-header">
            <p className="section-eyebrow">Dinosaur Types</p>
            <h1 className="section-title">공룡 유형</h1>
            <p className="type-description">
              12가지 공룡 성격 유형을 눌러보고, 각 공룡의 성향과 상성을 확인해보세요.
            </p>
          </section>

          <section className="dex-layout">
            <div className="dex-grid">
              {dinosaurs.map((dinoName) => {
                const profile = dinoProfiles[dinoName];
                const isSelected = selectedDexDino === dinoName;

                return (
                  <div key={dinoName} className="dex-card-wrap">
                    <button
                      onClick={() => setSelectedDexDino(dinoName)}
                      className={`dex-card ${isSelected ? "dex-card--selected" : ""}`}
                    >
                      <img
                        src={profile.image}
                        alt={dinoName}
                        className="dex-card__image"
                      />

                      <h2 className="dex-card__title">{dinoName}</h2>
                      <p className="dex-card__catchphrase">{profile.catchphrase}</p>

                      <div className="keyword-list keyword-list--small">
                        {profile.keywords.map((keyword) => (
                          <span key={keyword} className="keyword-chip">
                            #{keyword}
                          </span>
                        ))}
                      </div>
                    </button>

                    {isSelected && renderDexDetail(dinoName, true)}
                  </div>
                );
              })}
            </div>

            <div className="dex-detail-desktop">
              {renderDexDetail(selectedDexDino)}
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (step === "quiz") {
    return (
      <main className="page page--quiz">
        <div className="container container--narrow">
          <button onClick={goBack} className="back-button">
            ← 이전으로
          </button>

          <div className="progress">
            <div className="progress__bar" style={{ width: `${progress}%` }} />
          </div>

          <div key={currentQuestion.id}>
            <p className="quiz__eyebrow">
              Question {currentQuestion.id} / {questions.length}
            </p>
            <h1 className="quiz__question">{currentQuestion.question}</h1>

            <div className="answer-list">
              {currentQuestion.answers.map((answer) => (
                <button
                  key={answer.label}
                  onClick={() => selectAnswer(answer)}
                  className="answer-card"
                >
                  <div className="answer-card__inner">
                    <span className="answer-card__label">
                      {answer.label}
                    </span>
                    <span className="answer-card__text">{answer.text}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (step === "result") {
    const [resultName] = result;
    const profile = dinoProfiles[resultName];

    return (
      <main className="page page--result">
        <div className="container container--result">
          <div className="result-card">
            <div className="result-card__body">
              <p className="section-eyebrow">Your Dino Type</p>
              <img
              src={profile.image}
              className="result-dino-image"
              />
              <h1 className="result-title">{resultName}</h1>
              <p className="result-catchphrase">{profile.catchphrase}</p>
              <div className="keyword-list">
                {profile.keywords.map((keyword) => (
                  <span key={keyword} className="keyword-chip">
                    #{keyword}
                  </span>
                ))}
              </div>
              <p className="result-description">{profile.description}</p>

              <div className="compatibility-grid">
                <div className="compatibility-box compatibility-box--good">
                  <h2 className="compatibility-title compatibility-title--good">잘 맞는 공룡</h2>
                  <div className="stack-list">
                    {profile.goodCompatibility.map((item) => (
                      <p key={item} className="compatibility-item">
                        {item}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="compatibility-box compatibility-box--bad">
                  <h2 className="compatibility-title compatibility-title--bad">덜 맞는 공룡</h2>
                  <div className="stack-list">
                    {profile.badCompatibility.map((item) => (
                      <p key={item} className="compatibility-item">
                        {item}
                      </p>
                    ))}
                  </div>
                </div>
              </div>


              <div className="button-row button-row--center">
                <button onClick={startTest} className="button button--primary">
                  ↻ 다시 하기
                </button>
                <button className="button button--secondary" onClick={handleShare}>
                  결과 공유하기
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const features = [
    {
      icon: "?",
      title: "12개의 가벼운 질문",
      description: "복잡한 검사보다 빠르고 직관적으로 나와 닮은 공룡을 찾아요.",
    },
    {
      icon: "🥚",
      title: "12마리 공룡 결과",
      description: "티라노사우르스부터 콤프소그나투스까지 각기 다른 성격을 담았어요.",
    },
    {
      icon: "↗",
      title: "결과 공유",
      description: "친구에게 내 공룡 유형을 보여주고 서로의 상성도 확인할 수 있어요.",
    },
  ];

  return (
    <main className="page page--home">
      <title>공룡 성격 유형 테스트</title>
      <section className="hero">
        <div className="hero__glow" />
        <div className="hero__grid">
          <div className="layer">
            <div className="hero-badge">
              ✨ 나와 닮은 공룡 성격 테스트
            </div>

            <h1 className="hero-title">
              나는 어떤
              <span className="hero-title__accent">공룡일까?</span>
            </h1>

            <p className="hero-description">
              12개의 질문에 답하고, 내 성격과 가장 닮은 공룡 유형을 찾아보세요.
              가볍게 시작하지만 결과는 꽤 그럴듯할지도 몰라요.
            </p>

            <div className="button-row button-row--hero">
              <button onClick={startTest} className="button button--primary">
                테스트 시작하기
              </button>
              <button onClick={() => setStep("dex")} className="button button--secondary">
                공룡 유형 보기
              </button>
            </div>
          </div>

          <div className="layer">
            <div className="preview-card">
              <div className="preview-card__body">
                <div className="preview-panel">
                  <div className="preview-panel__inner">
                    <div>
                      <p className="preview-label">DINO TYPE</p>
                      <h2 className="preview-title">공룡 성격 연구소</h2>
                    </div>
                    <div className="preview-emoji">🦖</div>
                    <p className="preview-description">
                      질문 선택에 따라 성향 점수가 쌓이고, 가장 가까운 공룡 결과가 나타나요.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container container--wide">
          <div className="section-header">
            <p className="section-kicker">How it works</p>
            <h2 className="section-title">쉽고 빠르게 즐기는 공룡 테스트</h2>
          </div>

          <div className="feature-grid">
            {features.map((feature) => (
              <div key={feature.title} className="feature-card">
                <div className="feature-card__body">
                  <div className="feature-icon">
                    <span className="feature-title">{feature.icon}</span>
                  </div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="type-section-card">
          <div className="type-section-grid">
            <div>
              <p className="type-kicker">Dinosaur Types</p>
              <h2 className="section-title">다양한 공룡 유형을 준비했어요</h2>
              <p className="type-description">
                각 공룡은 성향, 키워드, 짧은 설명, 잘 맞는 공룡과 잘 안 맞는 공룡 정보를 가집니다.
                테스트가 끝나면 하나의 결과 페이지로 자연스럽게 연결됩니다.
              </p>
            </div>

            <div className="dino-grid">
              {dinosaurs.map((name) => (
                <div
                  key={name}
                  className="dino-chip"
                >
                  {name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container container--narrow">
          <h2 className="cta-title">내 공룡 유형이 궁금하다면?</h2>
          <p className="cta-description">
            지금 바로 테스트를 시작하고, 나와 닮은 공룡을 찾아보세요.
          </p>
          <button onClick={startTest} className="button button--primary button--large">
            테스트 시작하기
          </button>
        </div>
      </section>
    </main>
  );
}
