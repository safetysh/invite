/**
 * ============================================================================
 * [PARTY_CONFIG] 연말 · 송별 · 생일 파티 초대장 단일 설정 파일
 * ============================================================================
 *
 * UI 컴포넌트를 수정하지 않고 이 파일의 값만 변경해 초대장 내용과 테마를 교체할 수 있습니다.
 *
 * 1. 테마 변경:
 *    - CURRENT_THEME 값을 "FESTIVE_POP" 또는 "WARM_EDITORIAL"로 변경하세요.
 * 2. 두 인물 미리보기 이미지 교체:
 *    - public/images/honoree-farewell.png (멀리 떠나는 송별 주인공)
 *    - public/images/honoree-birthday.png (생일 주인공)
 *    위 파일을 실제 사진으로 덮어쓰거나, HONOREES[*].imagePath 경로를 변경하세요.
 *    imagePath를 빈 문자열("")로 비워두면 연말·송별·생일 전용 SVG 일러스트가 자동 표시됩니다.
 * 3. 선택 항목 숨기기:
 *    - FEE_OR_GIFT_NOTE를 빈 문자열("")로 비우면 파티 안내 카드에서 해당 항목이 자동으로 숨겨집니다.
 *    - HERO_IMAGE_PATH를 빈 문자열("")로 두면 연말 시즌 SVG 엠블럼이 자동 구성됩니다.
 * 4. 일시 입력 형식 (KST Asia/Seoul 기준):
 *    - 반드시 "YYYY-MM-DD HH:mm" 형식으로 입력하세요. (예: "2026-12-23 19:00")
 * 5. 카카오톡 공유 미리보기(OG 태그):
 *    - index.html 상단의 og:title, og:description, og:image와 public/images/og-preview.jpg를 함께 수정하세요.
 */

export type ThemeId = 'FESTIVE_POP' | 'WARM_EDITORIAL';

export interface HonoreeProfile {
  /** 'farewell': 멀리 떠나는 송별 주인공 | 'birthday': 생일 주인공 */
  kind: 'farewell' | 'birthday';
  /** 상단 역할 라벨 */
  roleLabel: string;
  /** 이름/직급 플레이스홀더 */
  name: string;
  /** 송별 지역 또는 생일 포인트 문구 */
  subDetail: string;
  /** 인물 한 줄 축하·응원 메시지 */
  tributeNote: string;
  /** 인물을 표현하는 유쾌한 키워드 */
  keywords: string[];
  /**
   * 미리보기 이미지 경로 (public 폴더 기준 상대 경로 예: "./images/honoree-farewell.jpg")
   * 빈 값("")으로 두면 전용 SVG 일러스트로 자동 구성됩니다.
   */
  imagePath: string;
  /** 이미지 대체 텍스트 */
  imageAlt: string;
}

export interface TimelineItem {
  part: string;
  timeRange: string;
  title: string;
  description: string;
}

export interface PartyConfig {
  CURRENT_THEME: ThemeId;
  EVENT_YEAR: string;
  EVENT_TITLE: string;
  EVENT_SUBTITLE: string;
  HOST_NAME: string;
  INVITATION_MESSAGE: string;
  YEAR_HIGHLIGHTS: string[];
  EVENT_START: string;
  EVENT_END: string;
  VENUE_NAME: string;
  VENUE_ADDRESS: string;
  VENUE_TIP: string;
  DRESS_CODE_OR_NOTE: string;
  FEE_OR_GIFT_NOTE: string;
  HERO_IMAGE_PATH: string;
  /** 서로 다른 두 인물(송별 주인공 1명 + 생일 주인공 1명) 미리보기 및 스포트라이트 설정 */
  HONOREES: [HonoreeProfile, HonoreeProfile];
  /** 파티 진행 타임라인 (자유롭게 항목 추가/수정 가능) */
  TIMELINE: TimelineItem[];
}

export const PARTY_CONFIG: PartyConfig = {
  // 선택 옵션: "FESTIVE_POP" (딥 네이비/버건디 + 샴페인 골드) | "WARM_EDITORIAL" (아이보리 + 딥 그린/테라코타)
  CURRENT_THEME: 'FESTIVE_POP',

  EVENT_YEAR: '2026',
  EVENT_TITLE: '[예: 2026 ADIEU NIGHT! 올 한 해도 수고한 우리들의 연말 파티]',
  EVENT_SUBTITLE:
    '[예: 바빴던 한 해를 잠시 내려놓고, 멀리 떠나는 동료의 새 출발과 소중한 생일을 함께 축하해요]',
  HOST_NAME: '[주최자/팀·모임명, 예: OO팀 일동 / 2026 연말 준비위원회]',
  INVITATION_MESSAGE:
    '[예: 올 한 해 각자의 자리에서 정말 고생 많으셨습니다. 멀리 새로운 여정을 떠나는 분께는 힘찬 응원을, 생일을 맞은 분께는 따뜻한 축하를 전하는 연말 저녁 자리를 마련했습니다. 가벼운 마음으로 함께해 주세요.]',

  YEAR_HIGHLIGHTS: [
    '[예: 프로젝트 12건 완주]',
    '[예: 점심 메뉴 고민 240회]',
    '[예: 웃음으로 버틴 365일]',
  ],

  // KST(Asia/Seoul) 기준 — 실제 행사 시작·종료 일시로 수정하세요.
  EVENT_START: '2026-12-23 19:00',
  EVENT_END: '2026-12-23 22:00',

  VENUE_NAME: '[장소명]',
  VENUE_ADDRESS: '[도로명 주소]',
  VENUE_TIP: '[예: OO역 3번 출구 도보 5분 / 주차 2시간 무료]',
  DRESS_CODE_OR_NOTE:
    '[예: 레드·그린·골드 중 연말 포인트 1개(없어도 무방) / 두 손은 가볍게 오세요]',

  // 선택 입력: 빈 문자열("")로 변경하면 파티 안내 카드에서 자동으로 숨겨집니다.
  FEE_OR_GIFT_NOTE:
    '[선택 입력: 회비·마니또·선물 안내 / 빈 값이면 해당 카드 항목 자동 숨김]',

  // 단독 히어로 배너 이미지 경로 (빈 값이면 연말 시즌 SVG 엠블럼과 두 인물 미리보기 프레임으로 자동 구성)
  HERO_IMAGE_PATH: '',

  // 서로 다른 두 인물(송별 주인공 & 생일 주인공)의 미리보기 이미지와 소개 정보
  HONOREES: [
    {
      kind: 'farewell',
      roleLabel: 'Farewell & Good Luck',
      name: '[멀리 떠나는 주인공 이름/직급]',
      subDetail: '[떠나는 지역 / 새 출발지]',
      tributeNote:
        '[예: 어디로 떠나든 늘 응원합니다! 아쉽지만 웃으면서 힘차게 배웅해요]',
      keywords: ['[예: 새로운 출발 응원해]', '[예: 멀리 가도 잊지 마]'],
      imagePath: './images/honoree-farewell.png',
      imageAlt: '멀리 떠나는 송별 주인공 미리보기 이미지',
    },
    {
      kind: 'birthday',
      roleLabel: 'Happy Birthday',
      name: '[생일 주인공 이름/직급]',
      subDetail: '[생일 날짜 / 축하 한 줄]',
      tributeNote:
        '[예: 연말을 더 반짝이게 만들어 주는 생일을 진심으로 축하합니다!]',
      keywords: ['[예: 오늘의 생일 주인공]', '[예: 케이크 촛불은 한 번에]'],
      imagePath: './images/honoree-birthday.png',
      imageAlt: '생일을 맞은 주인공 미리보기 이미지',
    },
  ],

  TIMELINE: [
    {
      part: '1부',
      timeRange: '19:00 – 19:40',
      title: '환영 인사 & 연말 건배',
      description: '반가운 얼굴들과 인사 나누고 한 해 수고를 다독이는 첫 잔',
    },
    {
      part: '2부',
      timeRange: '19:40 – 20:50',
      title: '저녁 식사 & 생일 축하 케이크',
      description: '따뜻한 저녁 식사와 함께 생일 주인공을 위한 촛불 세리머니',
    },
    {
      part: '3부',
      timeRange: '20:50 – 22:00',
      title: '송별 헌정 토크 & 단체 기념 촬영',
      description: '멀리 떠나는 동료의 새 출발 응원 메시지, 럭키드로우 및 기념사진',
    },
  ],
};
