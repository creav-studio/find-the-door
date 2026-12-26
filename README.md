# Find the Door

**한글을 못 읽는 외국인이 거리에서 가게를 찾는 도구입니다.** 가게 이름을 넣고 휴대폰 카메라를 들면 화면이 회색이 되고, 찾는 가게 간판만 켜집니다.

- 사용: https://door.creav.kr (설치와 가입 없음, 휴대폰 브라우저)
- 데이터 출처: GenRank.com

![휴대폰 화면 다섯 장: 간판 벽, 실제 거리 사진에서 찾은 봉봉방앗간, 찾은 간판이 남은 목록, 연습 그림과 층 안내, 가게 화면](docs/phone.png)

두 번째 화면이 핵심 결과입니다. GenRank.com의 [강릉 카페 답변](https://www.genrank.com/ko-kr/q/places-cafes--gangneung) 26개 중 3개에 나온 "봉봉방앗간"을 실제 거리 사진에서 읽고, 그 간판만 켰습니다. https://door.creav.kr 의 "Run it on this photo yourself" 단추로 누구나 같은 사진을 자기 브라우저에서 다시 읽혀 볼 수 있습니다.

## 누가 언제 쓰나

지도 앱이 "도착했습니다"라고 했는데 눈앞에 간판이 열 개 있고, 어느 것이 그 가게인지 읽을 수 없는 여행자입니다. 가게 이름은 AI나 지도에서 복사해 왔습니다.

1. 첫 화면의 간판 벽에서 이름을 누르거나 적습니다. 한글이면 목록에 없는 가게도 됩니다. 영문은 목록에 있는 434곳에서 찾습니다.
2. 카메라를 듭니다. 읽은 간판에 흰 테두리가 생깁니다.
3. 찾는 간판만 켜집니다. 2층 이상이거나 지하면 어디를 봐야 하는지도 알려 줍니다.

갈 곳을 못 정했으면 17개 지역의 카페와 한식집 목록에서 고릅니다.

## 다시 여는 때

- **여행 전:** 갈 가게를 저장하고, 목록을 주소 하나로 일행에게 보냅니다.
- **거리에서:** 가게를 찾으면 그 간판 사진과 날짜가 목록에 남습니다. 저장은 이 휴대폰 안에만 합니다.
- **신호가 없을 때:** 한 번 쓴 뒤에는 인터넷이 끊겨도 카메라로 찾습니다.
- **새 회차가 나왔을 때:** 이번 주에 AI 답변에 처음 나온 가게를 따로 보여 줍니다.

## GenRank 데이터에서 찾은 사실

**AI는 가게 이름을 5,567번 말하면서 간판 이야기는 9번 했고, 9번 모두 "간판이 없다" 또는 "거의 없다"였습니다.**

| 2026-11-29 ~ 12-20, 네 회차, 17개 지역 × 카페·한식 | |
|---|---|
| 읽은 답변 | 745개 (한식 질문은 12-06부터) |
| 가게 이름 언급 | 5,567번 |
| 그 가게의 간판을 말한 것 | 9번 |
| 층을 아는 295곳(전체 434곳) 가운데 1층이 아닌 곳 | 100곳 |
| 등록 주소가 강남 하나인 "필경재"를 추천한 다른 지역 | 11곳 |

세는 법은 `collect/facts.py`에 있습니다. "K푸드의 간판"처럼 대표라는 뜻으로 쓴 문장과, 을지로 전체를 설명한 문장 하나는 뺐습니다. 남은 문장은 모두 사람이 읽을 수 있게 출력됩니다. "외관"을 말한 문장은 간판으로 세지 않았습니다. 질문이 한국어이므로 외국어로 물었을 때의 답은 다를 수 있습니다.

## 데이터를 쓰는 방법

| 쓰는 것 | API v2 경로 |
|---|---|
| 측정이 끝난 가장 최근 주 | `GET /api/v2/runs?language=ko` |
| 지역별 질문의 답변 전문, 가게, 언급 횟수 | `GET /api/v2/questions/{주제}--{지역}/results?language=ko&week={주}` |

- 가게 순서는 최근 4주 언급 횟수(`cells_4w`)의 합입니다. GenRank.com이 매긴 순위가 아니며 화면에도 그렇게 적었습니다.
- 가게 이름을 소상공인시장진흥공단 상가 정보의 주소와 잇습니다. 주소가 하나로 정해지지 않는 가게는 싣지 않습니다. 434곳 중 57곳은 AI 답변에 적힌 주소와도 같았습니다.
- AI가 여러 도시에 추천한 이름은 주소가 두 번 확인되지 않으면 뺍니다. 이번 회차에 17건을 뺐습니다.
- 언급 횟수를 적은 글 자체가 근거가 된 GenRank.com 질문 화면으로 가는 링크입니다. 카메라로 간판을 찾은 결과 화면에도 같은 링크가 나옵니다.

### GenRank.com으로 가는 주소

| 화면 | 연결된 곳 |
|---|---|
| 첫 화면 "Named in 10 of 18 AI answers on GenRank.com, 20 December 2026" | https://www.genrank.com/ko-kr/q/places-dining-korean--seoul-seongdong |
| 실제 사진 "Named in 3 of 26 AI answers on GenRank.com, 20 December 2026" | https://www.genrank.com/ko-kr/q/places-cafes--gangneung |
| 지역 목록과 가게 화면 "This shop on GenRank.com" | 가게마다 GenRank.com의 그 가게 화면(434곳). 예: https://www.genrank.com/ko-kr/e/난포-seoul-seongdong |
| 첫 화면 "The 34 questions behind these numbers" | 숫자를 센 질문 34개 전부 |

자료 하나하나가 어느 답변에서 왔는지 방문자가 바로 확인할 수 있습니다.

## 느리거나 실패할 때

![상태 화면 여섯 장: 느린 확인, 확인 실패와 다시 시도, 새 회차 알림, 카메라 거부, 간판 읽기 파일 실패, 목록에 없는 이름](docs/states.png)

| 상황 | 화면에 나오는 말과 다음 행동 |
|---|---|
| 새 회차를 확인하는 중 | Checking for a newer edition than 20 December 2026. |
| 3초 넘게 걸림 | Still checking, the connection is slow. You can already use the names from 20 December 2026. |
| 확인 실패 | We could not check for a newer edition. 지금 이름은 그대로 쓸 수 있고 Try again 단추가 나옵니다. |
| 인터넷 끊김 | You are offline. 저장된 회차 날짜를 밝히고 카메라는 계속 됩니다. |
| 새 회차가 나옴 | The edition of (날짜) is ready. Show it 단추가 나옵니다. |
| 새 회차가 9일 넘게 늦음 | The next edition is late. 지금 회차 날짜를 밝힙니다. |
| 간판 읽기 파일을 못 받음 | The sign reader did not download. Try again 단추가 나옵니다. |
| 카메라가 막힘 | 사진 고르기와 연습 거리로 이어집니다. |
| 이름이 목록에 없음 | 한글 이름을 붙여 넣으라고 알립니다. 한글이면 목록에 없어도 찾습니다. |
| GenRank API가 응답하지 않음 | `collect/fetch.py`가 기다렸다 다시 부르고, 끝내 안 되면 지난 회차 화면을 그대로 둡니다. |

그림의 2099년 날짜는 새 회차 알림을 시험하려고 넣은 것입니다. 위 상황은 인터넷 끊김까지 모두 일부러 일으켜 화면에서 확인했습니다. API 응답 없음은 화면이 아니라 자료를 받는 명령에서 처리합니다.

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
- 폭 320, 390, 1280에서 가로로 넘치는 것이 없고, 단추 높이는 44px 이상입니다. 아래가 그 폭에서 찍은 첫 화면과 지역 목록입니다.
- 글자는 15, 17, 20, 28, 34px을 기본으로 쓰고 간격은 4의 배수입니다.
- 숫자는 그림으로도 보여 줍니다. 답변 745개를 표시 745개로 그리고 간판을 말한 9개만 켰습니다. 층은 건물 모양 막대로 그렸습니다.
- 움직임 줄이기 설정을 켜면 간판이 켜지는 움직임이 없습니다.

![폭 320, 390, 1280의 첫 화면과 폭 320, 390의 지역 목록](docs/widths.png)

## 주소마다 다른 제목과 공유 정보

첫 화면, 지역 34쪽, 가게 434쪽을 합친 469쪽에 서로 다른 주소, 제목, 설명, 대표 주소(canonical), 공유 제목(og:title)이 있습니다. 공유 그림(og:image)은 지역과 종류마다 다른 35장입니다. 모두 [sitemap.xml](https://door.creav.kr/sitemap.xml)에 있습니다.

| 주소 | 제목 |
|---|---|
| https://door.creav.kr/ | Find the Door: your phone lights up the right Korean sign |
| https://door.creav.kr/gangneung/cafes/ | Gangneung cafes: read the Korean sign, find the door |
| https://door.creav.kr/seongsu/korean-food/nanpo/ | Nanpo (난포), Seongsu: find the door |

## AI 사용

기획, 코드, 글, 공유 그림 배치를 Claude(Claude Code)로 만들었습니다. 사람은 방향을 정하고 휴대폰으로 확인했습니다.

## 사용한 것

- PaddleOCR PP-OCRv5 (Apache License 2.0), ONNX Runtime Web 1.31.1 (MIT). 전문은 `src/m/licences.txt`
- 글꼴: Google Fonts의 Black Han Sans, Do Hyeon, Song Myung, IBM Plex Sans KR
- 봉봉방앗간 사진: Wikimedia Commons, [최광모, 2016년, CC0](https://commons.wikimedia.org/wiki/File:2016%EB%85%84_4%EC%9B%94_%EA%B0%95%EC%9B%90%EB%8F%84_%EA%B0%95%EB%A6%89%EC%8B%9C_%EB%B4%89%EB%B4%89%EB%B0%A9%EC%95%97%EA%B0%84_DSC00109.jpg). 켜진 결과 그림(`src/real-lit.jpg`)은 이 도구가 그린 그대로입니다.
- 시험과 화면 그림에 쓴 다른 거리 사진: Wikimedia Commons, CC0 ([사진 1](https://commons.wikimedia.org/wiki/File:20200806_164450_things_places_in_south_korea_IMG_9606.jpg), [사진 2](https://commons.wikimedia.org/wiki/File:2020-07-05_things_places_in_south_korea_IMG_2265.jpg))
