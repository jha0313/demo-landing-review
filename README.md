데모용 가상 제품

# 골목물감

골목물감은 걸은 골목만 지도에 색이 칠해지는 가상의 산책 앱이에요. 실제로 판매하지 않아요. 이 저장소에는 정적 랜딩 페이지만 있어요.

- `index.html`: 제품 소개, 기능, 요금, 질문
- `assets/style.css`: 모양. 넓이 960px 이하에서는 한 줄로 쌓아요.
- `assets/app.js`: 걸은 기간 버튼
- `assets/pricing.js`: 요금 주기 버튼과 요금 계산
- `assets/*.svg`: 지도 그림. 실제 장소가 아니라 지어낸 동네예요.
- `assets/wanted-sans.woff2`: 글꼴. SIL Open Font License 1.1을 따라요(`assets/wanted-sans-OFL.txt`).

매년 요금은 매달 요금의 열 배예요. 두 달을 무료로 줘요.

파일을 브라우저에서 열면 볼 수 있어요. 열려 있는 PR은 코드 리뷰 도구를 시험하는 자료라서 머지하지 않아요.

## 시험

PR을 열거나 `main`에 넣을 때마다 GitHub Actions가 시험해요. 직접 돌리려면 Node.js 22(22.22 이상)나 24(24.8 이상)에서 아래 명령을 써요.

```sh
npm ci
npx playwright install chromium
npm test
```

- HTML 문법, 이동할 위치, 파일이 맞는지 봐요.
- 글자 대비와 그림 설명이 WCAG A·AA 기준에 맞는지 봐요.
- 320, 390, 768, 1024, 1440, 1920px에서 화면이 가로로 넘치지 않는지 봐요.
- 기간 버튼과 요금 버튼을 눌러 지도와 금액이 맞게 바뀌는지 봐요.
