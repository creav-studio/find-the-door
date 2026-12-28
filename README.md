# Find the Door

**한글을 못 읽는 외국인이 거리에서 가게를 찾는 도구입니다.** 가게 이름을 넣고 휴대폰 카메라를 들면 화면이 회색이 되고, 찾는 가게 간판만 켜집니다.

- 사용: https://door.creav.kr (설치와 가입 없음, 휴대폰 브라우저)
- 데이터 출처: GenRank.com

- 한국어 화면: https://door.creav.kr/ko/

![휴대폰 화면 다섯 장: 대전 밤거리 간판에 읽은 글자가 붙은 모습, 그 거리에서 간판 하나만 켜진 모습, 한국어 화면, 받은 가게 링크, 실제 거리 사진에서 읽어 낸 봉봉방앗간의 한국어 결과](docs/phone.png)

## 10초 체험

첫 화면은 간판이 빽빽한 실제 대전 거리입니다. 친구가 기다리는 가게를 눈으로 찾아 누릅니다. "Light it up"을 누르면 간판마다 읽은 글자가 붙고, 이어서 거리가 회색이 되면서 찾는 간판만 켜집니다. 내려받을 것도 허락할 것도 없습니다.

한국어 화면은 외국인 친구와 약속을 잡는 한국인이 씁니다. 같은 거리에서 친구 휴대폰에 간판이 어떻게 켜지는지 본 다음, 만날 가게를 링크로 보냅니다. 친구가 링크를 열면 그 가게를 찾는 카메라 단추가 맨 위에 나옵니다.

화면에 붙는 테두리와 글자, 켜지는 위치는 이 도구의 간판 읽기에 같은 사진을 넣어 얻은 기록입니다(`photo/read.mjs` → `src/street.json`의 `read`, `hit`). 글자가 있는 16군데를 읽었고, "대한곱창"은 "대한곰창"으로 읽었지만 가장 비슷한 이름이라 맞게 켰습니다. 틀리게 읽은 글자도 고치지 않고 보여 줍니다. 손으로 누를 수 있는 간판의 위치와 뜻풀이만 사람이 적었습니다. 카메라 없이 그 자리에서 읽히는 것은 아래의 봉봉방앗간 사진에서 해 볼 수 있습니다.

휴대폰 언어가 한국어면 한국어 화면이 먼저 나옵니다. 친구가 보낸 가게 링크로 왔거나, 저장한 가게가 있거나, 영어를 고른 사람은 넘기지 않습니다. 한국어 화면의 카메라와 실제 사진 읽기도 한국어로 안내합니다.

## 읽어서 찾은 결과

GenRank.com의 [강릉 카페 답변](https://www.genrank.com/ko-kr/q/places-cafes--gangneung) 24개 중 3개에 나온 "봉봉방앗간"을 실제 거리 사진에서 읽고, 그 간판만 켰습니다. https://door.creav.kr 의 "Run it on this photo yourself" 단추로 누구나 같은 사진을 자기 브라우저에서 다시 읽혀 볼 수 있습니다.

## 누가 언제 쓰나

지도 앱이 "도착했습니다"라고 했는데 눈앞에 간판이 열 개 있고, 어느 것이 그 가게인지 읽을 수 없는 여행자입니다. 가게 이름은 AI나 지도에서 복사해 왔습니다.

1. 첫 화면의 이름 목록에서 누르거나 적습니다. 한글이면 목록에 없는 가게도 됩니다. 영문은 목록에 있는 431곳에서 찾습니다.
2. 카메라를 듭니다. 읽은 간판에 흰 테두리가 생깁니다.
3. 찾는 간판만 켜집니다. 2층 이상이거나 지하면 어디를 봐야 하는지도 알려 줍니다.

갈 곳을 못 정했으면 17개 지역의 카페와 한식집 목록에서 고릅니다.

## 다시 여는 때

- **약속을 잡을 때:** 한국인이 가게 이름을 넣어 외국인 친구에게 링크를 보냅니다. 친구는 가게 앞에서 그 링크를 엽니다.
- **여행 전:** 갈 가게를 저장하고, 목록을 주소 하나로 일행에게 보냅니다.
- **거리에서:** 가게를 찾으면 그 간판 사진과 날짜가 목록에 남습니다. 저장은 이 휴대폰 안에만 합니다.
- **신호가 없을 때:** 한 번 쓴 뒤에는 인터넷이 끊겨도 카메라로 찾습니다.
- **새 회차가 나왔을 때:** 이번 주에 AI 답변에 처음 나온 가게를 따로 보여 줍니다.

## GenRank 데이터에서 찾은 사실

**AI는 가게 이름을 7,115번 말하면서 간판 이야기는 12번 했고, 12번 모두 "간판이 없다" 또는 "거의 없다"였습니다.**

| 2026-11-29 ~ 12-27, 다섯 회차, 17개 지역 × 카페·한식 | |
|---|---|
| 읽은 답변 | 949개 (한식 질문은 12-06부터) |
| 가게 이름 언급 | 7,115번 |
| 그 가게의 간판을 말한 것 | 12번 |
| 층을 아는 295곳(전체 431곳) 가운데 1층이 아닌 곳 | 94곳 |
| 그 94곳을 말한 546번 가운데 몇 층인지 말하지 않은 것 | 400번 |
| 등록 주소가 강남 하나인 "필경재"를 추천한 다른 지역 | 11곳 |

세는 법은 `collect/facts.py`에 있습니다. 층은 가게 이름이 나온 줄부터 세 줄 안에 층, 지하, 루프탑 같은 말이 하나라도 있으면 말한 것으로 쳤습니다. "3층 건물"처럼 다른 뜻도 말한 것으로 쳤으므로 400번은 적게 센 값입니다. "K푸드의 간판"처럼 대표라는 뜻으로 쓴 문장과, 을지로 전체를 설명한 문장 하나는 뺐습니다. 남은 문장은 모두 사람이 읽을 수 있게 출력됩니다. "외관"을 말한 문장은 간판으로 세지 않았습니다. 질문이 한국어이므로 외국어로 물었을 때의 답은 다를 수 있습니다.

## 데이터를 쓰는 방법

| 쓰는 것 | API v2 경로 |
|---|---|
| 측정이 끝난 가장 최근 주 | `GET /api/v2/runs?language=ko` |
| 지역별 질문의 답변 전문, 가게, 언급 횟수 | `GET /api/v2/questions/{주제}--{지역}/results?language=ko&week={주}` |

- 가게 순서는 최근 4주 언급 횟수(`cells_4w`)의 합입니다. GenRank.com이 매긴 순위가 아니며 화면에도 그렇게 적었습니다.
- 가게 이름을 소상공인시장진흥공단 상가 정보의 주소와 잇습니다. 주소가 하나로 정해지지 않는 가게는 싣지 않습니다. 431곳 중 41곳은 AI 답변에 적힌 주소와도 같았습니다.
- AI가 여러 도시에 추천한 이름은 주소가 두 번 확인되지 않으면 뺍니다.
- 언급 횟수를 적은 글 자체가 근거가 된 GenRank.com 질문 화면으로 가는 링크입니다. 카메라로 간판을 찾은 결과 화면에도 같은 링크가 나옵니다.

### GenRank.com으로 가는 주소

| 화면 | 연결된 곳 |
|---|---|
| 첫 화면 "Named in 14 of 24 AI answers on GenRank.com, 27 December 2026" | https://www.genrank.com/ko-kr/q/places-dining-korean--seoul-seongdong |
| 실제 사진 "Named in 3 of 24 AI answers on GenRank.com, 27 December 2026" | https://www.genrank.com/ko-kr/q/places-cafes--gangneung |
| 지역 목록과 가게 화면 "This shop on GenRank.com" | 가게마다 GenRank.com의 그 가게 화면(431곳). 예: https://www.genrank.com/ko-kr/e/난포-seoul-seongdong |
| 첫 화면 "The 34 questions behind these numbers" | 숫자를 센 질문 34개 전부 |

자료 하나하나가 어느 답변에서 왔는지 방문자가 바로 확인할 수 있습니다.

## 느리거나 실패할 때

![상태 화면 여섯 장: 느린 확인, 확인 실패와 다시 시도, 새 회차 알림, 카메라 거부, 간판 읽기 파일 실패, 목록에 없는 이름](docs/states.png)

| 상황 | 화면에 나오는 말과 다음 행동 |
|---|---|
| 새 회차를 확인하는 중 | Checking for a newer edition than 27 December 2026. |
| 3초 넘게 걸림 | Still checking, the connection is slow. You can already use the names from 27 December 2026. |
| 확인 실패 | We could not check for a newer edition. 지금 이름은 그대로 쓸 수 있고 Try again 단추가 나옵니다. |
| 인터넷 끊김 | You are offline. 저장된 회차 날짜를 밝히고 카메라는 계속 됩니다. |
| 새 회차가 나옴 | The edition of (날짜) is ready. Show it 단추가 나옵니다. |
| 새 회차가 9일 넘게 늦음 | The next edition is late. 지금 회차 날짜를 밝힙니다. |
| 간판 읽기 파일을 못 받음 | The sign reader did not download. Try again 단추가 나옵니다. |
| 카메라가 막힘 | 사진 고르기와 연습 거리로 이어집니다. |
| 이름이 목록에 없음 | 한글 이름을 붙여 넣으라고 알립니다. 한글이면 목록에 없어도 찾습니다. |
| GenRank API가 응답하지 않음 | GenRank.com did not answer when we asked for new names on (날짜). 지금 보는 회차 날짜와 다시 묻는 때를 함께 알립니다. 한국어 화면에도 나옵니다. |

그림의 2099년 날짜는 새 회차 알림을 시험하려고 넣은 것입니다. 위 상황은 인터넷 끊김까지 모두 일부러 일으켜 화면에서 확인했습니다. API가 응답하지 않으면 `collect/fetch.py`가 기다렸다 다시 부르고, 끝내 안 되면 매주 도는 작업이 받으려던 날짜를 `week.json`에 적어 화면에 알립니다.

## 간판을 읽는 방법

PaddleOCR PP-OCRv5 모델을 ONNX Runtime Web으로 휴대폰 안에서 돌립니다. **사진과 영상은 서버로 보내지 않습니다.** 처음 한 번 약 30MB를 내려받습니다.

- `src/eye.js`: 글자가 있는 곳을 찾아 읽습니다. 세로 간판은 글자를 떼어 가로로 눕혀 읽습니다.
- `src/match.js`: 읽은 글자와 이름을 자음과 모음으로 풀어 비교합니다. 비슷한 이웃 가게 이름에 더 가까우면 켜지 않습니다. "동구식당"을 찾을 때 "동부식당"은 켜지지 않습니다.
- `src/find.js`: 처음 찾은 뒤 잠깐 더 보고, 가장 크게 잡힌 화면을 보여 줍니다.

### 시험 결과와 한계

- 자유 이용 거리 사진 10장에서 고른 간판 이름 22개 중 19개를 찾았습니다. 이름은 만든 사람이 사진을 보고 골랐으므로 실제 성적은 더 낮을 수 있습니다.
- 위 10장과 별도로, GenRank 답변에 나온 가게의 자유 이용 사진 한 장(봉봉방앗간)에서 비슷한 이름을 섞어 두고 찾았습니다. 첫 글자가 기둥에 가려 "*봉방앗간"으로 읽었지만 맞게 켰습니다. GenRank 목록의 가게를 실제 사진으로 확인한 것은 아직 이 한 곳입니다.
- 사진에 없는 이름으로 100번 확인했을 때 잘못 켜진 적은 없었습니다.
- 흘려 쓴 네온, 나무에 새긴 글씨, 영문만 있는 간판은 못 읽을 수 있습니다.
- 카메라를 쓸 수 없으면 사진 고르기와 연습 거리(그림)로 씁니다. 연습 거리는 실제 거리가 아닙니다.
- 상가 정보는 늦게 바뀔 수 있어 택시 카드에 확인 안내를 적었습니다.

## 실행

Node.js 20 이상이면 됩니다. API 키 없이 화면을 만들 수 있습니다.

```bash
BASE=http://localhost:8080 node build.mjs
python3 -m http.server 8080 -d site
```

카메라는 `localhost` 또는 https 주소에서만 켜집니다. `npm test`는 이름을 로마자로 옮기는 규칙을 검사합니다.

### 새 회차 받기

키는 환경변수로만 읽고 저장소에 넣지 않습니다. 가게 주소 자료(`SHOPS`)도 저장소에 없습니다.

```bash
GENRANK_API_KEY=... SHOPS=shops.json BASE=https://... python3 collect/refresh.py
```

새 회차가 없으면 아무것도 바꾸지 않습니다. 있으면 받아서 목록과 사실을 다시 계산하고 화면을 만듭니다. 중간에 실패하면 지난 회차 화면으로 되돌립니다. 요청 사이에 2.2초를 쉬어 분당 30회 제한을 지킵니다.

## 화면을 정한 기준

- 색은 켜진 간판과 찾기 단추에만 씁니다. 나머지는 회색입니다. 도구가 하는 일이 첫 화면에서 그대로 보이게 했습니다.
- 꾸밈 규칙은 파일로 떼지 않고 쪽마다 첫 HTML의 `<style>` 안에 넣었습니다. `@media(min-width:860px)` 아래는 한 줄, 위는 두 줄 배치입니다. 원본은 `src/style.css`입니다.
- 실제 Chrome에서 잰 값입니다. 가로로 넘치는 것이 없고, 화면을 채우는 단추는 44px 이상입니다.

| 화면 폭 | 거리 사진 (위치, 크기) | "Light it up" 단추 | 가로 넘침 |
|---|---|---|---|
| 320 | 왼쪽 0, 위 196, 320×280 | 왼쪽 20, 위 549, 280×56 | 0px |
| 390 | 왼쪽 0, 위 178, 390×341 | 왼쪽 20, 위 593, 350×56 | 0px |
| 1280 | 왼쪽 621, 위 48, 559×489 | 왼쪽 100, 위 385, 465×56 | 0px |

- 거리 사진 속 작은 간판은 보이는 크기보다 사방 4px 넓게 눌립니다. 못 누르겠으면 단추로 켤 수 있습니다.
- 글자는 15, 17, 20, 28, 34px을 기본으로 쓰고 간격은 4의 배수입니다.
- 숫자는 그림으로도 보여 줍니다. 답변 949개를 표시 949개로 그리고 간판을 말한 12개만 켰습니다. 층은 건물 모양 막대로 그렸습니다.
- 움직임 줄이기 설정을 켜면 간판이 켜지는 움직임이 없습니다.

![폭 320과 390의 첫 화면, 폭 390에서 간판을 켠 모습, 한국어 화면, 폭 1280에서 간판을 켠 모습, 폭 320과 390의 지역 목록](docs/widths.png)

## 주소마다 다른 제목과 공유 정보

첫 화면, 한국어 화면, 지역 34쪽, 가게 431쪽을 합친 467쪽에 서로 다른 주소, 제목, 설명, 대표 주소(canonical), 공유 제목(og:title)이 있습니다. 공유 그림(og:image)은 화면과 지역, 종류마다 다른 36장입니다. 모두 첫 HTML의 `<head>`에 들어 있습니다. 목록에서 빠진 가게의 옛 주소는 그 지역 목록으로 보냅니다. 모두 [sitemap.xml](https://door.creav.kr/sitemap.xml)에 있습니다.

| 주소 | 제목 |
|---|---|
| https://door.creav.kr/ | Find the Door: your phone lights up the right Korean sign |
| https://door.creav.kr/ko/ | 외국인 친구에게 보내는 가게 간판: Find the Door |
| https://door.creav.kr/gangneung/cafes/ | Gangneung cafes: read the Korean sign, find the door |
| https://door.creav.kr/seongsu/korean-food/nanpo/ | Nanpo (난포), Seongsu: find the door |

## AI 사용

기획, 코드, 글, 공유 그림 배치를 Claude(Claude Code)로 만들었습니다. 사람은 방향을 정하고 휴대폰으로 확인했습니다.

## 사용한 것

- PaddleOCR PP-OCRv5 (Apache License 2.0), ONNX Runtime Web 1.31.1 (MIT). 전문은 `src/m/licences.txt`
- 글꼴: Google Fonts의 Black Han Sans, Do Hyeon, Song Myung, IBM Plex Sans KR
- 봉봉방앗간 사진: Wikimedia Commons, [최광모, 2016년, CC0](https://commons.wikimedia.org/wiki/File:2016%EB%85%84_4%EC%9B%94_%EA%B0%95%EC%9B%90%EB%8F%84_%EA%B0%95%EB%A6%89%EC%8B%9C_%EB%B4%89%EB%B4%89%EB%B0%A9%EC%95%97%EA%B0%84_DSC00109.jpg). 켜진 결과 그림(`src/real-lit.jpg`)은 이 도구가 그린 그대로입니다.
- 첫 화면의 대전 밤거리: Wikimedia Commons, [Aatu Dorochenko, 2020년, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Daejeon_lights.jpg). 잘라 냈습니다(`photo/crop.py`). 고친 그림 `src/street.jpg`, `src/og/home.jpg`, `src/og/ko.jpg`도 같은 조건(CC BY-SA 4.0)입니다. 사진 속 가게는 GenRank 자료와 관계가 없습니다.
- 시험과 화면 그림에 쓴 다른 거리 사진: Wikimedia Commons, CC0 ([사진 1](https://commons.wikimedia.org/wiki/File:20200806_164450_things_places_in_south_korea_IMG_9606.jpg), [사진 2](https://commons.wikimedia.org/wiki/File:2020-07-05_things_places_in_south_korea_IMG_2265.jpg))
