# 인트로 오프닝 GIF 폴더

초대장 진입 전 인트로 화면에 상·하 풀폭으로 표시되는 두 주인공의 GIF 파일 폴더입니다.

- 상단 (송별 주인공 · 김승기 주임): `intro-farewell.gif`
- 하단 (생일 주인공 · 이상윤 과장): `intro-birthday.gif`

원본 애니메이션 `.gif` 파일을 같은 파일명으로 덮어쓰고 커밋하면 인트로 화면에 움직이는 GIF가 즉시 반영됩니다.
인트로 화면을 끄려면 `src/config/partyConfig.ts`에서 `INTRO_SPLASH.enabled`를 `false`로 변경하세요.
