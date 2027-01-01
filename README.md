# Find the Door

**한글을 못 읽는 외국인이 거리에서 가게를 찾는 도구입니다.** 가게 이름을 넣고 휴대폰 카메라를 들면 화면이 회색이 되고, 찾는 가게 간판만 켜집니다.

- 사용: https://door.creav.kr (설치와 가입 없음)
- 한국어 화면: https://door.creav.kr/ko/
- 데이터 출처: [GenRank.com](https://www.genrank.com/ko-kr)

## 실행

Node.js 20 이상이면 되고 API 키와 설치할 패키지가 없습니다.

```bash
BASE=http://localhost:8080 node build.mjs
python3 -m http.server 8080 -d site
```

http://localhost:8080 을 엽니다. `npm test`는 로마자 표기, 간판 이름 비교, 저장, 보내는 주소, 약속 시간을 검사합니다.

## 빈 결과, 느린 응답, API 오류를 알리는 화면

코드는 `src/home.js`의 `check()`, `src/find.js`의 `ready()`와 `fail()`, `src/sw.js`입니다.

![상태 화면 여섯 장: 느린 확인, 확인 실패와 다시 시도, 새 회차 알림, 카메라 거부, 간판 읽기 파일 실패, 목록에 없는 이름](docs/states.jpg)

| 상황 | 화면에 나오는 말과 다음 행동 |
|---|---|
| 새 회차를 확인하는 중 | Checking for a newer edition than 27 December 2026. |
| 3초 넘게 걸림 | Still checking, the connection is slow. You can already use the names from 27 December 2026. |
| 확인 실패 | We could not check for a newer edition. 지금 이름은 그대로 쓸 수 있고 Try again 단추가 나옵니다. |
| 인터넷 끊김 | You are offline. 저장된 회차 날짜를 밝히고 카메라는 계속 됩니다. |
| 새 회차가 나옴 | The edition of (날짜) is ready. Show it 단추가 나옵니다. |
| 새 회차가 9일 넘게 늦음 | The next edition is late. 지금 회차 날짜를 밝힙니다. |
| 휴대폰에 저장할 공간이 없음 | 읽기 파일을 저장하지 못해도 받은 것으로 바로 찾습니다. 다음에 다시 받습니다. |
| 간판 읽기 파일을 못 받음 | The sign reader did not download. Try again 단추가 나옵니다. |
| 카메라가 막힘 | 사진 고르기와 연습 거리로 이어집니다. |
| 이름이 목록에 없음 | 한글 이름을 붙여 넣으라고 알립니다. 한글이면 목록에 없어도 찾습니다. |
| GenRank API가 응답하지 않음 | GenRank.com did not answer when we asked for new names on (날짜). 지금 보는 회차 날짜와 다시 묻는 때를 함께 알립니다. 한국어 화면에도 나옵니다. |

그림의 2099년 날짜는 새 회차 알림을 시험하려고 넣은 것입니다. 위 상황은 인터넷 끊김까지 모두 일부러 일으켜 화면에서 확인했습니다. API가 응답하지 않으면 `collect/fetch.py`가 기다렸다 다시 부르고, 끝내 안 되면 매주 도는 작업이 받으려던 날짜를 `week.json`에 적어 화면에 알립니다.

## 휴대폰 화면 (폭 390)

![왼쪽부터: 처음 연 화면, 간판을 읽는 중, 대한곱창 간판만 켜짐, 온지심 주변 50m의 이름 58개, 온지심 하나만 켜짐](docs/phone-1.jpg)

![왼쪽부터: 친구가 보낸 약속, 가게 화면, 같은 이름의 네 가지 글씨, 지역 목록, 한국어 보내기 화면](docs/phone-2.jpg)

휴대폰 배치는 [`src/phone.css`](src/phone.css) 한 파일에 있고 모든 화면이 `<link rel="stylesheet" href="/phone.css" media="(max-width: 859px)">`로 읽습니다. 실제 Chrome에서 확인한 값입니다.

| 폭 (높이 844) | 이름 입력과 단추 | 거리 사진 | 간판 벽 | 가로 넘침 |
|---|---|---|---|---|
| 320 | 위 628, 164×56과 116×56 | 위 170, 320×446 | 312×1004 | 0px |
| 360 | 위 635, 188×56과 132×56 | 위 177, 360×446 | 352×812 | 0px |
| 390 | 위 635, 218×56과 132×56 | 위 177, 390×446 | 382×764 | 0px |
| 1280 | 위 314, 333×56과 132×56 | 위 0, 659×720 | 1080×284 | 0px |

거리 사진의 높이는 화면 높이에 맞춰 줄어, 375×667과 320×568에서도 노란 단추가 첫 화면에 들어옵니다. 폭 320, 360, 390, 768, 1280, 1920에서 화면 여덟 가지를 확인했습니다. 단추와 목록 링크는 높이 44px 이상(문장 속 링크 제외), 글자 대비는 4.5:1 이상입니다(꺼진 간판은 일부러 어둡게 둡니다). [폭별 그림](docs/widths.jpg)

## 화면을 정한 기준

밤거리에서 간판 하나가 켜지는 장면이 이 도구가 하는 일이고, 첫 화면도 그 장면입니다. 첫 화면에는 질문 하나와 노란 단추 하나만 두었습니다. 누르면 간판을 차례로 읽고 대한곱창만 남깁니다. 켜진 뒤에는 다른 간판을 눌러 읽거나 같은 입력란에 갈 가게를 적습니다. 원본은 [`src/style.css`](src/style.css)입니다.

| 정한 것 | 값과 쓰는 곳 |
|---|---|
| 노랑 `#ffd84a` | 켜진 간판, 꼭 볼 숫자와 층, 찾기 단추에만 씁니다. |
| 밤거리 `#1c2023`, 꺼진 간판 `#33393d` | 찾는 간판만 남기고 나머지를 끕니다. |
| 가게 간판 `#0b5d3b`, `#a8161b`, `#1d4f91` | 한국 거리에 흔한 초록, 빨강, 파랑 간판입니다. |
| 본문 `#17201c`, 보조 `#55605a`, 선 `#cfd6d2` | 흰 바탕의 글자와 선입니다. |
| 글꼴 | 본문 IBM Plex Sans KR 400, 제목과 단추 600. 간판은 Black Han Sans, Do Hyeon, Song Myung으로 굵은 글씨와 붓글씨를 나눠 보여 줍니다. |
| 크기와 간격 | 글자는 15, 17, 20, 28, 34px이 기본이고 간격은 4의 배수입니다. |
| 모양 | 간판과 단추는 모서리가 각집니다. 그라데이션과 이모지 아이콘은 쓰지 않습니다. |
| 움직임 | 간판은 형광등처럼 두 번 깜빡이고 켜집니다. 움직임 줄이기 설정을 켜면 깜빡이지 않습니다. |

## GenRank.com 데이터를 쓴 곳

| API v2 경로 | 쓰는 것 |
|---|---|
| `GET /api/v2/runs?language=ko` | 측정이 끝난 가장 최근 주 |
| `GET /api/v2/questions/{주제}--{지역}/results?language=ko&week={주}` | 답변 전문, 가게, 언급 횟수 |

받는 코드는 [`collect/fetch.py`](collect/fetch.py)입니다. 17개 지역의 카페와 한식 질문 34개, 답변 949개(카페 다섯 회차, 한식 네 회차)를 읽었습니다.

숫자를 적은 글이 곧 근거로 가는 링크입니다. 가게마다 질문 화면과 가게 화면 두 곳으로 이어집니다.

| 화면의 글 | 연결된 곳 |
|---|---|
| Onjisim on GenRank.com | https://www.genrank.com/ko-kr/e/온지심-seoul-jongno |
| Jongno answers, 27 December 2026 | https://www.genrank.com/ko-kr/q/places-cafes--seoul-jongno |
| [난포 화면](https://door.creav.kr/seongsu/korean-food/nanpo/) Named in 14 of 24 AI answers, four weeks to 27 December 2026 | https://www.genrank.com/ko-kr/q/places-dining-korean--seoul-seongdong |
| [난포 화면](https://door.creav.kr/seongsu/korean-food/nanpo/) Nanpo on GenRank.com | https://www.genrank.com/ko-kr/e/난포-seoul-seongdong |
| [센 결과 화면](https://door.creav.kr/facts/) "The 34 questions behind these numbers" | 숫자를 센 질문 34개 전부 |

## 데이터에서 찾은 사실

**AI는 종로 카페 "온지심"을 6번 추천하면서 주소도 지도 링크도 준 적이 없습니다. 그 문 앞 50m 안에는 다른 식당, 카페, 술집이 57곳 있습니다.** 첫 화면 바로 아래에서 그 58개 이름을 모두 간판으로 보여 줍니다. 눈으로 찾아보거나 하나만 켤 수 있습니다.

| 2026-11-29 ~ 12-27 | |
|---|---|
| 답변 본문에서 이름을 확인한 언급(7,115번에서 표기가 다른 733번을 뺌) | 6,382번 |
| 그중 주소도 지도 링크도 없던 것 | 4,356번 |
| 이 기간에 한 번도 알려 준 적이 없는 가게 | 431곳 중 148곳 |
| 1층이 아닌 가게 94곳을 말한 546번 가운데 몇 층인지 말하지 않은 것 | 400번 |
| 가게 이름을 말한 7,115번 가운데 간판을 말한 것 | 12번(모두 "간판이 없다" 또는 "거의 없다") |

세는 법과 한계는 [docs/detail.md](docs/detail.md)에 있습니다.

## 무엇이 새로운가

- **간판의 글자를 읽습니다.** 방향이나 위치로 짐작하지 않고, 카메라에 잡힌 한글을 휴대폰 안에서 읽어 찾는 이름과 비교합니다. 읽은 글자가 문 앞에 등록된 이웃 이름에 더 가까우면 켜지 않습니다.
- **이웃 이름까지 압니다.** GenRank.com의 가게를 공공 상가 정보와 이어, 문 앞 50m에 등록된 이름을 카메라의 비교에 씁니다. 이웃이 4곳 이상인 가게 화면에서는 그 이름들도 보여 줍니다. 간판과 등록된 이름은 다를 수 있습니다.
- **같은 이름의 여러 글씨를 보여 줍니다.** 가게 431곳마다 굵은 글씨, 붓글씨, 세로 간판으로 어떻게 보일 수 있는지와 글자마다 읽는 소리를 알려 줍니다.

## 다시 여는 때

- **일요일마다:** 저장한 가게가 새 회차에서 더 언급됐는지 덜 언급됐는지 알려 주고, 첫 화면 위에 바뀐 수를 적습니다. 이번 주에 처음 나온 가게도 간판으로 보여 줍니다.
- **약속을 잡을 때:** 한국인이 가게와 시간을 링크로 보냅니다. 친구가 달력에 넣으면 알림 속 주소가 그 가게를 다시 엽니다(아이폰은 10분 전, 안드로이드는 구글 캘린더의 기본 알림). 보낸 가게는 한국어 화면에 남아 다시 보낼 수 있습니다. 하루 안의 약속은 첫 화면 맨 위에 나옵니다.
- **찾은 뒤:** 간판 사진과 날짜가 도장처럼 남습니다. 사진과 저장 목록은 이 휴대폰에만 있습니다.
- **신호가 없을 때:** 한 번 쓴 뒤에는 인터넷이 끊겨도 카메라로 찾습니다.

## 주소와 공유 정보

469쪽마다 주소, 제목, 설명, 대표 주소, og:title이 다르고 모두 첫 HTML의 `<head>`에 있습니다([`pages/html.mjs`](pages/html.mjs)의 `head()`). 전체 목록은 [sitemap.xml](https://door.creav.kr/sitemap.xml)입니다.

| 주소 | 제목 |
|---|---|
| https://door.creav.kr/ | Find the Door: your phone lights up the right Korean sign |
| https://door.creav.kr/ko/ | 외국인 친구에게 보내는 가게 간판: Find the Door |
| https://door.creav.kr/gangneung/cafes/ | Gangneung cafes: read the Korean sign, find the door |
| https://door.creav.kr/seongsu/korean-food/nanpo/ | Nanpo (난포), Seongsu: find the door |

## 코드

| 파일 | 하는 일 |
|---|---|
| `build.mjs`, `pages/` | 화면 만들기: 첫 화면 `home`, 한국어 `korean`, 지역 목록 `area`, 가게 `shop`, 센 결과 `facts` |
| `src/style.css`, `src/phone.css`, `src/wide.css` | 공용 모양, 휴대폰 배치, 넓은 화면 배치 |
| `src/eye.js`, `src/match.js`, `src/find.js` | 간판 읽기, 이름 비교, 카메라 화면 |
| `src/block.js`, `src/street.js` | 이웃 간판 벽, 거리 사진 체험 |
| `src/home.js`, `src/ko.js`, `src/places.js` | 첫 화면, 한국어 화면, 가게 목록과 회차 비교 |
| `src/meet.js`, `src/doors.js` | 약속과 달력, 저장과 보내는 주소 |
| `collect/` | GenRank.com에서 받기, 주소 잇기, 사실 세기 |

### 새 회차 받기

```bash
GENRANK_API_KEY=... SHOPS=shops.json BASE=https://... python3 collect/refresh.py
```

키는 환경변수로만 읽습니다. 새 회차가 없으면 아무것도 바꾸지 않고, 중간에 실패하면 지난 회차로 되돌립니다. 매주 일요일 자동으로 돕니다.

## 시험 결과와 한계

- 자유 이용 거리 사진 10장에서 고른 간판 이름 22개 중 19개를 찾았습니다. 사진에 없는 이름으로 100번 확인했을 때 잘못 켜진 적은 없었습니다.
- GenRank.com 목록의 가게를 실제 사진으로 확인한 것은 봉봉방앗간 한 곳입니다. 첫 페이지의 "Run it on this photo yourself"로 직접 해 볼 수 있습니다.
- 흘려 쓴 네온과 영문만 있는 간판은 못 읽을 수 있습니다. 상가 정보에는 문을 닫은 곳이 한동안 남습니다.

## AI 사용

기획, 코드, 글, 공유 그림 배치를 Claude(Claude Code)로 만들었습니다. 사람은 방향을 정하고 휴대폰으로 확인했습니다. 쓴 모델, 글꼴, 사진과 이용 조건은 [docs/detail.md](docs/detail.md)에 있습니다.
