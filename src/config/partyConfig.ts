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
 *    - public/images/honoree-farewell.png (송별 주인공: 김승기 주임)
 *    - public/images/honoree-birthday.png (생일 주인공: 이상윤 과장)
 *    imagePath를 빈 문자열("")로 비워두면 전용 SVG 일러스트가 자동 표시됩니다.
 * 3. 추억 사진 갤러리:
 *    - MEMORY_PHOTOS 배열에 { src: './images/...', caption: '...' } 항목을 추가하면
 *      초대장 내 추억 사진 갤러리가 자동으로 표시됩니다.
 * 4. 선택 항목 숨기기:
 *    - EVENT_END, VENUE_TIP, FEE_OR_GIFT_NOTE, HERO_IMAGE_PATH를 빈 문자열("")로 두면
 *      자연스럽게 숨김 또는 자동 폴백 처리됩니다.
 * 5. 배경음악(BGM):
 *    - public/audio/bgm.mp3 파일을 업로드하면 우측 상단 BGM 버튼과 첫 터치 자동 재생이 활성화됩니다.
 *    - BGM.src를 빈 문자열("")로 두면 BGM 기능이 비활성화됩니다.
 */

export type ThemeId = 'FESTIVE_POP' | 'WARM_EDITORIAL';

export interface HonoreeProfile {
  /** 'farewell': 멀리 떠나는 송별 주인공 | 'birthday': 생일 주인공 */
  kind: 'farewell' | 'birthday';
  /** 상단 역할 라벨 */
  roleLabel: string;
  /** 이름/직급 */
  name: string;
  /** 송별 지역 또는 생일 포인트 문구 */
  subDetail: string;
  /** 인물 한 줄 축하·응원 메시지 */
  tributeNote: string;
  /** 인물을 표현하는 키워드 (빈 배열이면 숨김) */
  keywords: string[];
  /** 미리보기 이미지 경로 (빈 값이면 전용 SVG 일러스트 자동 표시) */
  imagePath: string;
  /** 이미지 대체 텍스트 */
  imageAlt: string;
  /** 주인공 전용 하이라이트 사진 목록 (빈 배열이면 숨김) */
  highlightPhotos?: MemoryPhoto[];
}

export interface MemoryPhoto {
  src: string;
  alt: string;
  caption?: string;
  /** 'wide' 지정 시 2열 전체 폭(4:3)으로 표시해 가로형 단체 사진 잘림을 방지합니다. */
  layout?: 'wide';
}

export interface TimelineItem {
  part: string;
  timeRange: string;
  title: string;
  description: string;
}

export interface BgmConfig {
  /** 배경음악 파일 경로 (빈 문자열이면 BGM 버튼 자동 숨김) */
  src: string;
  /** 접근성 라벨·안내용 곡 제목 (선택) */
  title?: string;
  /** 기본 볼륨 (0.0 ~ 1.0, 기본값 0.5) */
  volume?: number;
  /** 최초 재생 시작 위치 (초 단위, 기본값 0) */
  startTime?: number;
  /** 반복 재생 여부 (기본값 true) */
  loop?: boolean;
  /** 첫 화면 터치/클릭 시 자동 재생 시도 여부 (기본값 true) */
  autoPlayOnFirstTouch?: boolean;
}

export interface IntroSplashItem {
  src: string;
  alt: string;
  roleLabel?: string;
  label?: string;
  accent?: 'primary' | 'secondary';
}

export interface IntroSplashConfig {
  /** true이고 items가 1개 이상일 때 초대장 진입 전 인트로 화면 표시 */
  enabled: boolean;
  /** 하단 진입 버튼 문구 */
  buttonLabel: string;
  /** 상·하 풀폭으로 배치할 오프닝 GIF 목록 */
  items: IntroSplashItem[];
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
  /** 종료 일시 (미정이면 빈 문자열 "" 유지 — 시작 시각 기준 자동 처리) */
  EVENT_END: string;
  VENUE_NAME: string;
  VENUE_ADDRESS: string;
  VENUE_TIP: string;
  /** 직접 지정할 네이버 지도 공유 링크 (비워두면 도로명 주소 검색 링크 자동 생성) */
  NAVER_MAP_URL: string;
  /** 오시는 길 하단 네이버 지도 정적 이미지 경로 (비워두면 자동 숨김) */
  VENUE_MAP_IMAGE_PATH: string;
  DRESS_CODE_OR_NOTE: string;
  FEE_OR_GIFT_NOTE: string;
  HERO_IMAGE_PATH: string;
  /** 초대장 진입 전 오프닝 GIF 인트로 화면 설정 */
  INTRO_SPLASH?: IntroSplashConfig;
  /** 배경음악 설정 (파일이 아직 없거나 src가 비어 있으면 자동으로 숨김 처리) */
  BGM?: BgmConfig;
  HONOREES: [HonoreeProfile, HonoreeProfile];
  /** 함께 쌓은 추억 사진 갤러리 (빈 배열이면 자동 숨김) */
  MEMORY_PHOTOS: MemoryPhoto[];
  TIMELINE: TimelineItem[];
}

export const PARTY_CONFIG: PartyConfig = {
  CURRENT_THEME: 'FESTIVE_POP',

  EVENT_YEAR: '2026',
  EVENT_TITLE: 'GOOD BYE & HAPPY BIRTH DAY !',
  EVENT_SUBTITLE: '',
  HOST_NAME: '고양향우회',
  INVITATION_MESSAGE:
    '2026년 모두 고생하셨고, 2027년에도 즐거운 일들이 가득하기를 기원하며 모임을 개최합니다.\n회자정리 거자필반, 만남은 언제나 즐겁고 헤어짐은 언제나 아쉽지만 먼 곳에서도 함께 쌓은 추억들을 잊지 않기를 바랍니다.',

  YEAR_HIGHLIGHTS: [],

  // KST(Asia/Seoul) 기준 — 종료 시각 미정 시 빈 문자열("") 유지
  EVENT_START: '2026-12-12 12:00',
  EVENT_END: '',

  VENUE_NAME: '최우영 식당 ( 홍대 )',
  VENUE_ADDRESS: '서울 마포구 월드컵북로4길 12',
  VENUE_TIP: '',
  NAVER_MAP_URL: 'https://naver.me/5wWeKxlJ',
  VENUE_MAP_IMAGE_PATH: './images/venue-map.jpg',

  DRESS_CODE_OR_NOTE: '지참할 주류가 있다면 다들 주저말고 들고오세요 😄',
  FEE_OR_GIFT_NOTE: '',
  HERO_IMAGE_PATH: '',

  INTRO_SPLASH: {
    enabled: true,
    buttonLabel: '초대장 열기',
    items: [
      {
        src: './images/intro/intro-farewell.gif',
        alt: '송별 주인공 김승기 주임 오프닝 GIF',
        roleLabel: '송별 주인공',
        label: '김승기 주임',
        accent: 'primary',
      },
      {
        src: './images/intro/intro-birthday.gif',
        alt: '생일 주인공 이상윤 과장 오프닝 GIF',
        roleLabel: '생일 주인공',
        label: '이상윤 과장',
        accent: 'secondary',
      },
    ],
  },

  BGM: {
    src: './audio/bgm.mp3',
    title: '안재욱 - 친구(朋友)',
    volume: 0.5,
    startTime: 57,
    loop: true,
    autoPlayOnFirstTouch: true,
  },

  HONOREES: [
    {
      kind: 'farewell',
      roleLabel: 'Farewell & Good Luck',
      name: '김승기 주임',
      subDetail: '',
      tributeNote: '',
      keywords: [],
      imagePath: './images/honoree-farewell.png',
      imageAlt: '송별 주인공 김승기 주임 미리보기 이미지',
      highlightPhotos: [
        { src: './images/highlights/farewell-03.jpg', alt: '김승기 주임 하이라이트 1' },
        { src: './images/highlights/farewell-02.jpg', alt: '김승기 주임 하이라이트 2' },
        { src: './images/highlights/farewell-01.jpg', alt: '김승기 주임 하이라이트 3' },
      ],
    },
    {
      kind: 'birthday',
      roleLabel: 'Happy Birthday',
      name: '이상윤 과장',
      subDetail: '12월 27일',
      tributeNote: '',
      keywords: [],
      imagePath: './images/honoree-birthday.png',
      imageAlt: '생일 주인공 이상윤 과장 미리보기 이미지',
      highlightPhotos: [
        { src: './images/highlights/birthday-03.jpg', alt: '이상윤 과장 하이라이트 1' },
        { src: './images/highlights/birthday-01.jpg', alt: '이상윤 과장 하이라이트 2' },
        { src: './images/highlights/birthday-02.jpg', alt: '이상윤 과장 하이라이트 3' },
      ],
    },
  ],

  // 함께 쌓은 추억 사진 91장 (업로드한 순서 그대로 정렬, 가로 컷은 와이드 풀폭 자동 배치)
  MEMORY_PHOTOS: [
    // 1차 업로드 (11장)
    { src: './images/memories/memory-01.jpg', alt: '고양향우회 추억 사진 1' },
    { src: './images/memories/memory-02.jpg', alt: '고양향우회 추억 사진 2' },
    { src: './images/memories/memory-03.jpg', alt: '고양향우회 추억 사진 3' },
    { src: './images/memories/memory-04.jpg', alt: '고양향우회 추억 사진 4' },
    { src: './images/memories/memory-05.jpg', alt: '고양향우회 추억 사진 5' },
    { src: './images/memories/memory-06.jpg', alt: '고양향우회 추억 사진 6' },
    { src: './images/memories/memory-07.jpg', alt: '고양향우회 추억 사진 7' },
    { src: './images/memories/memory-08.jpg', alt: '고양향우회 추억 사진 8' },
    { src: './images/memories/memory-09.jpg', alt: '고양향우회 추억 사진 9' },
    { src: './images/memories/memory-10.jpg', alt: '고양향우회 추억 사진 10' },
    { src: './images/memories/memory-11.jpg', alt: '고양향우회 추억 사진 11', layout: 'wide' },
    // 2차 업로드 (7장)
    { src: './images/memories/memory-12.jpg', alt: '고양향우회 추억 사진 12' },
    { src: './images/memories/memory-13.jpg', alt: '고양향우회 추억 사진 13' },
    { src: './images/memories/memory-14.jpg', alt: '고양향우회 추억 사진 14' },
    { src: './images/memories/memory-15.jpg', alt: '고양향우회 추억 사진 15' },
    { src: './images/memories/memory-16.jpg', alt: '고양향우회 추억 사진 16' },
    { src: './images/memories/memory-17.jpg', alt: '고양향우회 추억 사진 17' },
    { src: './images/memories/memory-18.jpg', alt: '고양향우회 추억 사진 18' },
    // 3차 업로드 (9장)
    { src: './images/memories/memory-21.jpg', alt: '고양향우회 추억 사진 19' },
    { src: './images/memories/memory-19.jpg', alt: '고양향우회 추억 사진 20' },
    { src: './images/memories/memory-20.jpg', alt: '고양향우회 추억 사진 21' },
    { src: './images/memories/memory-22.jpg', alt: '고양향우회 추억 사진 22' },
    { src: './images/memories/memory-23.jpg', alt: '고양향우회 추억 사진 23' },
    { src: './images/memories/memory-24.jpg', alt: '고양향우회 추억 사진 24' },
    { src: './images/memories/memory-25.jpg', alt: '고양향우회 추억 사진 25', layout: 'wide' },
    { src: './images/memories/memory-26.jpg', alt: '고양향우회 추억 사진 26' },
    { src: './images/memories/memory-27.jpg', alt: '고양향우회 추억 사진 27' },
    // 이동 배치 (5장: 1 → 2 → 3 → 4 → 5)
    { src: './images/memories/memory-88.jpg', alt: '고양향우회 추억 사진 28' },
    { src: './images/memories/memory-89.jpg', alt: '고양향우회 추억 사진 29' },
    { src: './images/memories/memory-90.jpg', alt: '고양향우회 추억 사진 30' },
    { src: './images/memories/memory-91.jpg', alt: '고양향우회 추억 사진 31', layout: 'wide' },
    { src: './images/memories/memory-92.jpg', alt: '고양향우회 추억 사진 32' },
    // 4차 업로드 (6장)
    { src: './images/memories/memory-28.jpg', alt: '고양향우회 추억 사진 33', layout: 'wide' },
    { src: './images/memories/memory-29.jpg', alt: '고양향우회 추억 사진 34', layout: 'wide' },
    { src: './images/memories/memory-30.jpg', alt: '고양향우회 추억 사진 35', layout: 'wide' },
    { src: './images/memories/memory-31.jpg', alt: '고양향우회 추억 사진 36', layout: 'wide' },
    { src: './images/memories/memory-32.jpg', alt: '고양향우회 추억 사진 37', layout: 'wide' },
    { src: './images/memories/memory-33.jpg', alt: '고양향우회 추억 사진 38', layout: 'wide' },
    // 이동 배치 (5장: 1 → 2 → 3 → 4 → 5)
    { src: './images/memories/memory-53.jpg', alt: '고양향우회 추억 사진 39' },
    { src: './images/memories/memory-54.jpg', alt: '고양향우회 추억 사진 40' },
    { src: './images/memories/memory-55.jpg', alt: '고양향우회 추억 사진 41' },
    { src: './images/memories/memory-56.jpg', alt: '고양향우회 추억 사진 42' },
    { src: './images/memories/memory-57.jpg', alt: '고양향우회 추억 사진 43' },
    // 5차 업로드 (12장)
    { src: './images/memories/memory-35.jpg', alt: '고양향우회 추억 사진 44', layout: 'wide' },
    { src: './images/memories/memory-34.jpg', alt: '고양향우회 추억 사진 45', layout: 'wide' },
    { src: './images/memories/memory-36.jpg', alt: '고양향우회 추억 사진 46', layout: 'wide' },
    { src: './images/memories/memory-37.jpg', alt: '고양향우회 추억 사진 47', layout: 'wide' },
    { src: './images/memories/memory-38.jpg', alt: '고양향우회 추억 사진 48', layout: 'wide' },
    { src: './images/memories/memory-39.jpg', alt: '고양향우회 추억 사진 49', layout: 'wide' },
    { src: './images/memories/memory-42.jpg', alt: '고양향우회 추억 사진 50' },
    { src: './images/memories/memory-43.jpg', alt: '고양향우회 추억 사진 51' },
    { src: './images/memories/memory-40.jpg', alt: '고양향우회 추억 사진 52', layout: 'wide' },
    { src: './images/memories/memory-41.jpg', alt: '고양향우회 추억 사진 53', layout: 'wide' },
    { src: './images/memories/memory-44.jpg', alt: '고양향우회 추억 사진 54', layout: 'wide' },
    { src: './images/memories/memory-45.jpg', alt: '고양향우회 추억 사진 55', layout: 'wide' },
    // 6차 업로드 (7장)
    { src: './images/memories/memory-47.jpg', alt: '고양향우회 추억 사진 56' },
    { src: './images/memories/memory-46.jpg', alt: '고양향우회 추억 사진 57' },
    { src: './images/memories/memory-48.jpg', alt: '고양향우회 추억 사진 58' },
    { src: './images/memories/memory-49.jpg', alt: '고양향우회 추억 사진 59' },
    { src: './images/memories/memory-51.jpg', alt: '고양향우회 추억 사진 60', layout: 'wide' },
    { src: './images/memories/memory-50.jpg', alt: '고양향우회 추억 사진 61' },
    { src: './images/memories/memory-52.jpg', alt: '고양향우회 추억 사진 62' },
    // 7차 업로드 (6장)
    { src: './images/memories/memory-58.jpg', alt: '고양향우회 추억 사진 63' },
    { src: './images/memories/memory-59.jpg', alt: '고양향우회 추억 사진 64' },
    { src: './images/memories/memory-63.jpg', alt: '고양향우회 추억 사진 65' },
    { src: './images/memories/memory-61.jpg', alt: '고양향우회 추억 사진 66' },
    { src: './images/memories/memory-60.jpg', alt: '고양향우회 추억 사진 67' },
    { src: './images/memories/memory-62.jpg', alt: '고양향우회 추억 사진 68' },
    // 8차 업로드 (11장)
    { src: './images/memories/memory-68.jpg', alt: '고양향우회 추억 사진 69' },
    { src: './images/memories/memory-65.jpg', alt: '고양향우회 추억 사진 70' },
    { src: './images/memories/memory-66.jpg', alt: '고양향우회 추억 사진 71' },
    { src: './images/memories/memory-67.jpg', alt: '고양향우회 추억 사진 72' },
    { src: './images/memories/memory-64.jpg', alt: '고양향우회 추억 사진 73' },
    { src: './images/memories/memory-69.jpg', alt: '고양향우회 추억 사진 74', layout: 'wide' },
    { src: './images/memories/memory-71.jpg', alt: '고양향우회 추억 사진 75' },
    { src: './images/memories/memory-70.jpg', alt: '고양향우회 추억 사진 76', layout: 'wide' },
    { src: './images/memories/memory-72.jpg', alt: '고양향우회 추억 사진 77' },
    { src: './images/memories/memory-73.jpg', alt: '고양향우회 추억 사진 78', layout: 'wide' },
    { src: './images/memories/memory-74.jpg', alt: '고양향우회 추억 사진 79', layout: 'wide' },
    // 9차 업로드 (12장)
    { src: './images/memories/memory-80.jpg', alt: '고양향우회 추억 사진 80' },
    { src: './images/memories/memory-81.jpg', alt: '고양향우회 추억 사진 81' },
    { src: './images/memories/memory-82.jpg', alt: '고양향우회 추억 사진 82' },
    { src: './images/memories/memory-83.jpg', alt: '고양향우회 추억 사진 83', layout: 'wide' },
    { src: './images/memories/memory-84.jpg', alt: '고양향우회 추억 사진 84', layout: 'wide' },
    { src: './images/memories/memory-85.jpg', alt: '고양향우회 추억 사진 85' },
    { src: './images/memories/memory-79.jpg', alt: '고양향우회 추억 사진 86', layout: 'wide' },
    { src: './images/memories/memory-78.jpg', alt: '고양향우회 추억 사진 87', layout: 'wide' },
    { src: './images/memories/memory-75.jpg', alt: '고양향우회 추억 사진 88' },
    { src: './images/memories/memory-76.jpg', alt: '고양향우회 추억 사진 89' },
    { src: './images/memories/memory-77.jpg', alt: '고양향우회 추억 사진 90' },
    { src: './images/memories/memory-86.jpg', alt: '고양향우회 추억 사진 91', layout: 'wide' },
  ],

  TIMELINE: [
    {
      part: '1부',
      timeRange: '12:00 ~',
      title: '환영 인사 & 건배',
      description: '반가운 얼굴들과 인사 나누며 2026년을 마무리하는 첫 잔',
    },
    {
      part: '2부',
      timeRange: '식사 & 축하',
      title: '식사 & 미리 생일 축하',
      description: '맛있는 식사와 함께 이상윤 과장님의 생일을 미리 축하하는 시간',
    },
    {
      part: '3부',
      timeRange: '응원 & 마무리',
      title: '송별 응원 & 추억 남기기',
      description: '울산으로 새 출발하는 김승기 주임님 응원 및 단체 기념 촬영',
    },
  ],
};
