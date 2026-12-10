# 수학 공부 하네스: 이어서 작업하기 위한 정리 (2026-12-03)

## 1. 지금 상태 한 줄
5학년 1·2학기(12단원 71차시)와 교사 대시보드가 동작해요. 들어가 있는 기능은 전시학습 연결, 종합 시험, AI 설명 확인, 질문하기 챗봇(그림 답변 포함), 설명 모아보기, 내 질문 기록이에요.
**2026-12-03 추가**: 메인화면(학생/선생님 → 학년 → 학기), 6학년 1·2학기(12단원 65차시, 종합 시험 6개), 6학년 계열 되돌아가기.
**2026-12-03 추가 (2)**: 4학년 1·2학기(12단원 72차시), 3학년 1·2학기(12단원 76차시), 변형 문제 중복 없애기, 분수 답 기약분수 안내. 4·5학년 차시도 계열 되돌아가기(4→3, 5→4·3).
**다음 할 일**: ① 로그인 뒤 3·4학년 화면 실사용 확인 ② 대시보드 윗줄 "5학년 수학" 문구 정리(디자인) ③ app.js 홈 안내 문구("두 번 연속 어려우면 전시학습…")를 되돌아가기에 맞게 고치기(공용).

## 2. 어디에 있나
| 무엇 | 위치 |
|---|---|
| 학생 앱 | https://mingu1421.github.io/math-harness/ |
| 교사 대시보드 | https://mingu1421.github.io/math-harness/dashboard.html |
| 소스 | GitHub `MinGu1421/math-harness` 저장소 최상위 (main에 push하면 1분 뒤 배포). 2026-12-03 `ai-adventure-booth/math-harness/`에서 커밋 기록째 분리. 옛 주소는 새 주소로 자동 이동 |
| 서버 | Supabase 프로젝트 `investment-ledger` (id `pnwzpicrweiawbakimhz`), 테이블은 `mh_` 접두어 |
| AI | Supabase Edge Function `mh-evaluate`(설명 확인), `mh-ask`(질문하기). 모델 `claude-haiku-5-5`, 키는 Supabase secret `ANTHROPIC_API_KEY` (값은 절대 다루지 않음) |
| 메인화면 시안 | Claude 디자인 캔버스 「수학 공부 하네스 메인화면 시안」 (Main → Grade → Semester 3화면) |
| 교사 가이드북 | 「수학하네스_교사가이드북_2판.pdf」 11쪽 (설명 모아보기, 내 질문 기록, 새 문제 그림은 아직 없음) |

## 3. 파일 구조 (모두 classic script, 최상위 const를 파일끼리 공유)
폴더: `css/`(스타일, 디자인 담당) · `js/lib/`(config, dg, dg2) · `js/content/`(c1~c12, 내용 담당) · `js/app/`(app.js) · `docs/`. 규칙은 루트 `CLAUDE.md`.
불러오는 순서: `config.js → dg.js → dg2.js → c1 … c12 → app.js`. 바꾸면 `index.html`, `dashboard.html`의 `?v=` 값을 함께 올려요 (지금 `20261203e`).

| 파일 | 내용 |
|---|---|
| css/student.css, css/dashboard.css | 각 화면의 기본 스타일(예전엔 HTML 안에 있었음) |
| css/theme.css | 파스텔 디자인 테마(색 변수·카드·버튼 모양). 기본 스타일 뒤에 불러와 덮어씀. 디자인만 바꿀 땐 이 파일만 고침 |
| js/lib/config.js | `MH_CFG={url, key}` (Supabase 주소와 공개 anon 키) |
| js/lib/dg.js, dg2.js | 그림 라이브러리 `DG`. 숫자만 받아 SVG를 그림. 분수막대·원·수직선·모눈·점배열·직육면체·평면도형·평균·가능성 / 합동 삼각형·사각형, 선대칭·점대칭, 주머니, 회전판, 막대·꺾은선그래프, 원, 각, 이등변삼각형. `DG.spec(json)`은 챗봇이 고른 그림 틀을 안전하게 그림 |
| js/content/c1~c6 | 5-1 단원·차시 `ST`, 도우미 함수(`R, pick, fr, F, N, M, grade, checkExplain, makeRound`), 1~4학년 전시학습 `RV` |
| js/content/c7, c8 | 5-2 단원 U7~U12 |
| js/content/c9 | 학기 `SEMS`, `semOf`, `stOfSem`, 추가 전시학습, 차시→전시학습 연결 `RVMAP` |
| js/content/c10 | 개념 카드에 그림 붙이기 (`SID[id].card += …`) |
| js/content/c11 | 종합 시험 `EXAMS`(계열 3개 + 학기 2개), `makeExam`, `makeExPractice` |
| js/content/c13~c16 | 6학년: c13 공통 도우미·그림 `G6`(각기둥·각뿔·원기둥·원뿔·구·쌓기나무·위에서 본 모양·띠/원그래프·전개도) + U13~U15, c14 U16~U18, c15 U19~U21, c16 U22~U24 + 6-1·6-2 `SEMS`·전시학습 `RVMAP`·`EXAMS` |
| js/content/c17 | 6학년 계열 되돌아가기 `BACK[6학년 차시]=[돌아갈 차시…]`, 단원 바탕 `UID[u].base` |
| js/content/c18 | 변형 문제 중복 없애기(`uniqueSet`, 바로 앞 묶음과도 피함), 분수 답 기약분수 안내 `fracNote` |
| js/content/c19~c22 | 4학년: c19 그림 `G4`(각·각도기·삼각형·사각형·평면도형 이동·막대/꺾은선그래프 등) + U25~U27, c20 U28~U30, c21 U31~U33, c22 U34~U36 + 4학년 `SEMS`·`RVMAP`·`EXAMS`, 5→4학년 `BACK` |
| js/content/c23~c26 | 3학년: c23 그림 `G3`(선분·시계·자·눈금 실린더·저울·그림그래프·분수 원·묶음·원) + U37~U39, c24 U40~U42, c25 U43~U45, c26 U46~U48 + 2학년 전시학습 `r2_*`, 3학년 `SEMS`·`RVMAP`·`EXAMS`, 4→3·5→3학년 `BACK`. 3학년 분수 답은 `F3`(약분 전이라 나눈 그대로 정답, `p.ex`) |
| js/content/c12 | 문제에 그림 붙이기: 생성기를 감싸 문제 글에서 숫자를 읽어 그림 추가 (구하는 값은 `?`) |
| js/app/app.js | 학생 앱 전체 (`{}` 블록 안). 화면: confirm, login, home, learn, explain, quiz, result, rlearn, rresult, notes, teacher, xintro, xresult, myasks + 질문하기 팝업 |
| dashboard.html | 교사 대시보드 (로그인, 학급 만들기, 도움 카드, 진도 격자, 막힌 차시, 전시학습 현황, 설명 모아보기, 종합 시험 결과, 학생 질문, 학생 상세, PIN 초기화) |

### 차시 데이터 모양
```js
UNITS: {id:'U7', sem:'5-2', no:'01', t:'수의 범위와 어림하기', need:['U?']}
ST:    {id:'s1', u:'U7', c:'1차시', t:'이상과 이하', card:'<p>…</p>', star:'선생님 강조', model:'모범 설명',
        rub:[[/정규식/,'빠지면 되물을 질문'], …, DIG], g:[()=>N(문제,답,풀이), ()=>M(문제,[정답,오답…],풀이), …]}
문제: {k:'num'|'frac'|'mc', q, a | ans, opts, why, word, mixed}
```
통과 기준: 변형 문제 4/5 (첫 시도도 같음), 전시학습 3/4, 2번 연속 미통과 → 전시학습, 종합 시험 80%(미통과 시 연습 5문제 중 4개 맞히면 재응시).

## 4. 서버 (RLS 켜짐, 쓰기는 SECURITY DEFINER 함수로만)
- 테이블: `mh_classes`(code, name, teacher_hash), `mh_students`(class_code, student_no, name, pin_hash), `mh_events`(kind: explain·quiz·review·route·ask·exam·expr, stage, score, total, passed, detail jsonb), `mh_settings`(invite_hash)
- 함수: `mh_check_class`, `mh_student_login`(통과 목록·시험 결과 돌려줌), `mh_submit2`, `mh_my_asks`, `mh_ask_guard`(10분에 15번), `mh_teacher_login`, `mh_dashboard`, `mh_create_class`, `mh_change_invite`, `mh_reset_student_pin`
- 학급: HONGSAN5 (실사용). 테스트용 ZTEST9는 아직 남아 있음 → 지워야 함 (삭제는 사용자 승인 필요)

## 5. 작업 방식 (지켜 온 것)
- 여러 단계 작업은 먼저 흐름도를 보여 주고 확인받기.
- 시험: `/home/claude/t`의 jsdom 테스트(목 fetch)로 학생 앱·대시보드를 돌리고, 생성기를 문제당 수백 번 만들어 `undefined/NaN`·오류 검사, 그림은 rsvg로 PNG를 만들어 눈으로 확인.
- 배포 뒤 내장 브라우저로 실제 사이트 확인. 서버 확인은 임시 학급을 만들어 하고 끝나면 지우기.
- 학생 화면 안전장치: 설명 쓰는 동안 개념 카드 숨김, 붙여넣기 막힘, 기호·분수 입력 버튼, 시험 중 질문하기 꺼짐.

6학년 차시는 전시학습 대신 **계열 되돌아가기**: 첫 시도 + 변형 문제 2번까지 3번 연속 미통과(`BACK_AT=3`, app.js) → `BACK`의 5학년(또는 앞 6학년) 차시를 기초부터 다시 배우고 모두 통과하면 원래 차시 설명 단계로 복귀. 상태는 `S.back={from,list,done}`, 대시보드에는 `route` 기록(`detail.rv='s:<차시>'`)으로 남음.

## 6. 다음 작업 메모
1. **메인화면**: 시안대로 첫 화면에 학생/선생님 카드 → 학년 카드(1~6) → 학기 카드. 이미 로그인한 학생은 건너뛰고 하던 학기로. 선생님 카드는 dashboard.html로.
2. **6학년 구성**: 아이스크림 6학년 1·2학기 차시 목록을 기준으로 단원·계열 잠금·전시학습(5학년 차시 포함) 연결. `UNITS`에 `sem:'6-1'`, `'6-2'` 추가, `SEMS`·`EXAMS` 확장, 그림이 필요한 도형·측정 단원(원기둥·원뿔·구, 비와 비율, 원의 넓이, 비례식 등)은 처음부터 `DG` 그림 포함. 6학년은 준비된 단원부터 열기.
3. **열린 과제**: 가이드북 3판(메인화면·6학년·새 기능), 기록이 없는 학생의 PIN 초기화, ZTEST9 삭제, 학교 정책(외부 AI·서버 사용) 확인.

## 2026-12-10 후반 업데이트 (Claude·Muse 공용 인수인계, 위 옛 메모보다 이 절이 우선)
- 학생 홈은 우리반 마을과 같은 부드러운 인스타그램 형식(스토리 링으로 학기·단원 선택, 그라데이션 헤더 게시물 카드, 차시 알약 버튼)이다. 색·글꼴은 css/theme.css 변수에서 바꾼다. 파일 바꾸면 index.html·dashboard.html ?v=를 같은 값으로 올린다(지금 20261210p17).
- 교사 대시보드 "수행평가" 메뉴: 과목 알약(수학·국어·사회·과학·영어·음악·체육·실과·도덕, 목록은 dashboard.html ASMT_SUBJECTS)으로 과목별 성취기준을 본다. 수학은 학습 기록 근거·종합점수·상중하, 다른 과목은 체크리스트(상·중·하·관찰 메모, 마을 DB 0018 적용 완료)가 근거다. 문장은 Haiku가 근거를 분석해 강조점별 예시를 만들고(수치 표현 금지, 이름·번호 미전송, 메모에 이름 적지 말 것), 교사가 골라 확정·저장하면 NEIS 내보내기(순서 복사 도우미·매크로 파일·CSV)를 쓴다. 저장 후 학생 카드는 한 줄로 접힌다.
- 수행평가계획 PDF: 브라우저 pdf.js로 글자만 뽑아 마을 Edge Function cv-assess-parse로 보내고 파일은 저장하지 않는다. 전 과목 합본 PDF도 과목을 먼저 고르지 않고 올리면 AI가 항목마다 과목을 판단해 미리보기를 과목별로 묶어 보여주고, 행마다 과목 변경 가능, 단원 고르기는 수학 행에만 나온다(로컬 구현, push와 cv-assess-parse 재배포 전). 글자 상한 60000자(PDF_MAX_CHARS), 스캔 이미지 PDF는 못 읽는다.
- NEIS 입력: 붙여넣기 도우미와 크롬 확장(tools/neis-extension) 모두 실제 NEIS에서 사용자가 확인했다(확장은 2명분 각 행 정확 입력). 확장 핵심: 팝업 닫힌 뒤 페이지에서 첫 칸 고르기, Tab 3단계 포커스 이동(3번이어야 다음 학생 평가결과란), insertText 실제 입력, 값 유지 확인·복구, 이미 입력한 값은 지우지 않음. 전용 매크로(tools/neis-macro)는 보조 수단.
- 마을 쪽 DB·Edge Function 소스는 MinGu1421-class-village 저장소(db/migrations, supabase/functions)에 있다. 마이그레이션 0001~0018 운영 DB 적용 완료. 자세한 상태는 마을 docs/HANDOFF.md 후반 업데이트 절 참고.
- 다음 할 일: ① 전 과목 합본 PDF 실제 계획서 확인 ② 체크리스트 다른 과목 실사용 확인 ③ 스캔 인식(종이 평가지)은 체크리스트 뒤 ④ 초대 베타 전 Supabase Pro 전환 재확인(사용자가 미룸).
- 주의: main push는 실제 학급 사이트에 바로 배포된다. 스크립트 순서와 루트 index.html·dashboard.html 위치를 바꾸지 않는다. Secret key·토큰 값은 다루지 않는다.
- 수행평가지 스캔 인식(로컬 구현, push·Edge Function 배포 전): 다른 과목 성취기준을 고른 상태에서 스캔 PDF/사진을 올리면 브라우저 pdf.js가 페이지를 이미지로 바꿔(최대 6쪽·15MB) 마을 Edge Function cv-assess-scan으로 한 번만 보내고 Haiku 비전이 학생별 번호·이름·수준·관찰 메모를 읽어 미리보기 표로 보여준다. 이름으로 명단 번호를 맞추고 못 맞춘 행은 표시해 교사가 학생을 고르며, 행마다 수준·메모 수정 가능. 저장하면 체크리스트(0018)에 기록되고 기존 AI 문장·확정·NEIS 흐름으로 이어진다. 원본은 서버에 저장하지 않고 저장되는 것은 확인한 결과뿐임을 화면에 안내한다(스캔에 학생 이름 포함 가능). ?v=20261210p18. 배포 순서: cv-assess-scan 배포 → 하네스 push.
- 수행평가계획 PDF 인식 정확도 수정(2026-12-10 로컬 구현, push·cv-assess-parse 재배포 전, ?v=20261210p20): ① pdfText가 pdf.js 글자 좌표(x·y)로 헤더 행(시기/성취기준/단원명/평가 영역/평가 요소…) 열 경계를 잡아 줄마다 [열이름] 표시를 붙여 재구성하고, "○○과 교수학습 및 평가 운영계획" 제목 줄로 과목 구간을 나눈다(PDF_COLS·pdfHeaderCols·pdfPageText). ② 미리보기가 평가 1건=카드 1장(시기·단원명·평가 영역·평가요소 + 성취기준 하위 목록)으로 바뀌고 같은 코드가 다른 시기에 다시 나와도 합치지 않는다. 저장은 기존 cv_assessment_save를 성취기준 하나씩 호출하는 방식 유지, 수학 단원 자동 연결 guessUnits 유지. ③ 원문 코퍼스(ASMT.pdf.corpus)를 보관해 단원명·평가요소·성취기준 문장이 공백 제거·가운뎃점 통일 후 원문에 부분 문자열로 없으면 "원문과 다름" 경고와 비슷한 원문 구간 제안(제안으로 바꾸기 버튼)을 띄운다(normCmp·pdfVerify·pdfSuggest). ④ 과목 목록 ASMT_SUBJECTS에 미술 추가(별칭 미술과). 배포 순서: 마을 cv-assess-parse 재배포 → 하네스 push. 실제 합본 PDF 인식 결과를 정답 파일과 비교하는 확인은 사용자 몫으로 남음.
- 수행평가계획 PDF 재인식 오류 6건 수정(2026-12-10 로컬 구현, push·cv-assess-parse 재배포 전, ?v=20261210p22): ① 열 경계를 헤더 중간값이 아니라 표 본문의 빈 구간(gap)으로 다듬어(pdfRefineCols) 단원명 끝 글자가 평가 영역으로 밀리지 않는다. ② 글자 조각 겹침은 글자 중심 순서로 합쳐(pdfMergeItems) "등을)"가 아니라 "등)을"이 된다. ③ 원문 대조는 열별 코퍼스 안에서만 하고(pdfVerify(value,col)) 평가 영역 칸에도 경고를 띄우며, 제안은 같은 열 구간만 보여준다. ④ 성취기준 코드는 normCode로 공백·대괄호를 제거해 표시·저장한다. 실제 PDF(2.pdf) 좌표 재현 시험: 정답 필드 137개 중 134개가 해당 열 코퍼스에 온전히 존재(남은 3개는 bbox 엔티티 표기 2개와 미술 10월 평가요소 글자층 깨짐). 배포 순서: 마을 cv-assess-parse 재배포 → 하네스 push. 재배포 후 같은 PDF 재인식해 정답 파일과 항목별 비교 확인 남음.
