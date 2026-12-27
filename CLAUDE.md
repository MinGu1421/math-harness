# 수학 하네스: 작업 규칙

초등 수학 공부 도구(학생 앱 `index.html`, 교사 대시보드 `dashboard.html`). 자세한 구조·서버는 `docs/HANDOFF.md`.

## 폴더와 담당
| 폴더 | 내용 | 담당 |
|---|---|---|
| `css/` | `student.css`, `dashboard.css`(화면별 기본 스타일), `theme.css`(파스텔 색·카드·버튼) | 디자인 |
| `js/content/` | `c1`~`c29`: 단원·차시·문제·전시학습·시험, 단계로 나누어 풀기(`c29`) | 내용 |
| `js/lib/` | `config.js`(서버 주소), `dg.js`·`dg2.js`(그림 라이브러리) | 공용 |
| `js/app/` | `app.js`: 학생 앱 화면 로직 | 공용 |
| `docs/` | HANDOFF.md 등 문서 | 공용 |
| 맨 위 | `index.html`, `dashboard.html`, README.md | 공용 (주소가 바뀌면 안 되므로 옮기지 않음) |

## 지킬 것
- 디자인 작업은 `css/`만, 내용 작업은 `js/content/`만 고쳐요. 서로의 폴더를 건드려야 하면 먼저 알려요.
- 스크립트는 classic script이고 최상위 const를 파일끼리 공유해요. 불러오는 순서는 `config → dg → dg2 → c1…c29 → app`이고, 두 HTML의 `<script>` 순서를 바꾸지 않아요.
- 파일을 바꾸면 `index.html`, `dashboard.html`의 `?v=` 값을 둘 다 같은 새 값으로 올려요.
- 새 색·모양은 `css/theme.css`의 변수(`--pk`, `--mt`, `--lv` …)로 만들고, 화면 안에 색을 직접 쓰지 않아요 (어두운 모드가 깨져요).
- `main`에 푸시하면 1분 뒤 실제 학급(HONGSAN5)이 쓰는 사이트에 배포돼요. 로그인 뒤 화면은 서버가 있어야 볼 수 있으니, 큰 변경은 브랜치에 올려 먼저 확인받아요.
- Supabase 키(`ANTHROPIC_API_KEY` 등)는 값을 다루지 않아요.
