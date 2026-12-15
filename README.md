# 오늘의 급식 · 시간표

우리 학교의 오늘 급식과 시간표를 한눈에 보여주는 정적 웹사이트입니다.
데이터는 [NEIS 교육정보 개방포털](https://open.neis.go.kr) Open API에서 가져옵니다.

## 폴더 구성

```
├── index.html   # 페이지 구조
├── style.css    # 디자인(급식 영수증 카드, 시간표, 주간 뷰)
├── config.js    # 학교 정보 & API 키 설정
├── script.js    # 데이터 fetch & 렌더링 로직
└── README.md
```

## 시작하기

### 1. NEIS API 키 발급
1. https://open.neis.go.kr 가입 후 **인증키 신청**
2. 이용 가능한 서비스에서 **학교급식식단정보**, **시간표(초/중/고)** 선택

### 2. 학교 코드 확인
같은 사이트의 **학교기본정보** API 또는 "학교 검색"에서 학교명을 검색하면
`시도교육청코드(ATPT_OFCDC_SC_CODE)`와 `학교코드(SD_SCHUL_CODE)`를 확인할 수 있습니다.

### 3. `config.js` 수정

```js
const CONFIG = {
  API_KEY: "발급받은 인증키",
  OFFICE_CODE: "B10",       // 시도교육청코드
  SCHOOL_CODE: "1234567",   // 학교코드
  SCHOOL_LEVEL: "high",     // elementary | middle | high
  SCHOOL_NAME: "OO고등학교",
  GRADE: "1",
  CLASS_NUM: "1",
};
```

### 4. 로컬에서 열기
별도 빌드 과정 없이 `index.html`을 브라우저로 열면 바로 동작합니다.
(로컬 파일에서 CORS 문제가 있다면 VS Code의 Live Server 확장 등을 사용하세요.)

## GitHub Pages로 배포하기

1. 이 저장소를 GitHub에 push
2. **Settings → Pages → Branch**에서 `main` 브랜치, `/ (root)` 선택 후 저장
3. 잠시 후 `https://<아이디>.github.io/<저장소이름>/` 에서 확인 가능

## 다음에 해볼 만한 것

- [ ] 학년/반 선택 UI 추가
- [ ] 급식 알레르기 정보 표시
- [ ] 다크 모드
- [ ] PWA로 만들어 홈 화면에 추가하기
