# Find the Door 자세한 설명

[README](../README.md)에서 이어집니다.

## GenRank 데이터에서 찾은 사실

**AI는 종로의 카페 "온지심"을 6번 추천하면서 주소도 지도 링크도 준 적이 없습니다. 그 문 앞 50m 안에는 다른 식당과 카페가 57곳 있습니다.**

| 2026-11-29 ~ 12-27, 다섯 회차 | |
|---|---|
| 답변 본문에서 가게 이름을 확인한 언급 | 6,382번 |
| 그중 주소도 지도 링크도 없던 것 | 4,356번 |
| 다섯 주 동안 한 번도 알려 준 적이 없는 가게 | 431곳 중 148곳 |
| 50m 안에 있는 다른 식당과 카페(가운데 값) | 10곳 |
| 50m 안에 20곳 이상 있는 가게 | 146곳 |

세는 법은 `collect/around.py`에 있습니다. 이름이 나온 곳부터 다음 가게 이름 전까지 도로명 주소, 지번 주소, 길 이름, 네이버·카카오·구글 지도 링크가 하나라도 있으면 알려 준 것으로 쳤습니다. 옆 가게의 주소가 섞여도 알려 준 것으로 치므로 4,356번은 적게 센 값입니다. "익선동"이나 "종로3가역 6번 출구"처럼 동네나 역만 말한 것은 주소로 치지 않았습니다. 본문과 이름 표기가 다른 733번은 뺐습니다. 주변 가게는 소상공인시장진흥공단 상가 정보에 등록된 곳이고, 문을 닫은 곳이 늦게 빠질 수 있습니다.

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

## 느리거나 실패할 때

![빈 결과 세 가지(목록에 없는 이름, 사진에 없는 간판, 글자가 없는 사진), 느린 응답, GenRank API 응답 없음, 확인 요청 실패, 인터넷 끊김, 카메라 막힘](states.jpg)

| 상황 | 화면에 나오는 말과 다음 행동 |
|---|---|
| 빈 결과: 목록에 없는 이름 | No shop called “(적은 이름)” on our list. 지도 앱이나 예약에서 한글 이름을 복사해 붙여 넣으라고 알립니다. 한글이면 목록에 없어도 찾습니다. |
| 빈 결과: 사진에 그 간판이 없음 | Not here. We read 30 signs and none is (찾는 이름). 몇 군데를 읽었는지 알려 줍니다. |
| 빈 결과: 글자가 없음 | No lettering found. 더 가까이 가거나 선명한 사진을 쓰라고 알립니다. |
| 이웃 가게 이름을 못 받음 | 찾는 이름이 그대로 읽힌 간판만 켜고, 가까이 왔는지는 알려 드리지 못한다고 말합니다. |
| 새 회차를 확인하는 중 | Checking for a newer edition than 27 December 2026. |
| 3초 넘게 걸림 | Still checking, the connection is slow. You can already use the names from 27 December 2026. |
| 확인 실패 | We could not check for a newer edition. 지금 이름은 그대로 쓸 수 있고 Try again 단추가 나옵니다. |
| 인터넷 끊김 | You are offline. 저장된 회차 날짜를 밝히고 카메라는 계속 됩니다. |
| 새 회차가 나옴 | The edition of (날짜) is ready. Show it 단추가 나옵니다. |
| 새 회차가 9일 넘게 늦음 | The next edition is late. 지금 회차 날짜를 밝힙니다. |
| 휴대폰에 저장할 공간이 없음 | 읽기 파일을 저장하지 못해도 받은 것으로 바로 찾습니다. 다음에 다시 받습니다. |
| 간판 읽기 파일을 못 받음 | The sign reader did not download. Try again 단추가 나옵니다. |
| 카메라가 막힘 | 사진 고르기와 연습 거리로 이어집니다. |
| GenRank API가 응답하지 않음 | GenRank.com did not answer when we asked for new names on (날짜). 지금 보는 회차 날짜와 다시 묻는 때를 함께 알립니다. 한국어 화면에도 나옵니다. |

그림은 컴퓨터의 Chrome에서 휴대폰 크기로 각 상황을 일부러 일으켜 찍었습니다. API가 응답하지 않으면 `collect/fetch.py`가 기다렸다 네 번까지 다시 부릅니다. 끝내 안 되면 `collect/refresh.py`가 그 날짜를 `src/status.json`에 적고, `build.mjs`가 `week.json`으로 옮기고, `src/home.js`의 `check()`가 화면에 알립니다.

## 간판을 읽는 방법

PaddleOCR PP-OCRv5 모델을 ONNX Runtime Web으로 휴대폰 안에서 돌립니다. **사진과 영상은 서버로 보내지 않습니다.** 처음 한 번 약 33MB를 내려받습니다.

- `src/eye.js`: 글자가 있는 곳을 찾아 읽습니다. 세로 간판은 글자를 떼어 가로로 눕혀 읽습니다.
- `src/match.js`: 읽은 글자와 이름을 자음과 모음으로 풀어 비교합니다. 문 앞 50m에 등록된 이웃 이름에 더 가까우면 켜지 않습니다. 한 글자만 다른 간판은 잘못 읽은 것과 구별하기 어려워, 이웃 이름에 없으면 켜질 수 있습니다.
- `src/find.js`: 처음 찾은 뒤 잠깐 더 보고, 가장 크게 잡힌 화면을 보여 줍니다.

### 시험 결과와 한계

- 자유 이용 거리 사진 10장에서 고른 간판 이름 22개 중 19개를 찾았습니다. 이름은 만든 사람이 사진을 보고 골랐으므로 실제 성적은 더 낮을 수 있습니다.
- 위 10장과 별도로, GenRank 답변에 나온 가게의 자유 이용 사진 한 장(봉봉방앗간)에서 비슷한 이름을 섞어 두고 찾았습니다. 첫 글자가 기둥에 가려 "*봉방앗간"으로 읽었지만 맞게 켰습니다. GenRank 목록의 가게를 실제 사진으로 확인한 것은 아직 이 한 곳입니다.
- 사진에 없는 이름으로 100번 확인했을 때 잘못 켜진 적은 없었습니다.
- 흘려 쓴 네온, 나무에 새긴 글씨, 영문만 있는 간판은 못 읽을 수 있습니다.
- 카메라를 쓸 수 없으면 사진 고르기와 연습 거리(그림)로 씁니다. 연습 거리는 실제 거리가 아닙니다.
- 상가 정보는 늦게 바뀔 수 있어 택시 카드에 확인 안내를 적었습니다.

## 사용한 것

- PaddleOCR PP-OCRv5 (Apache License 2.0), ONNX Runtime Web 1.31.1 (MIT). 전문은 `src/m/licences.txt`
- 글꼴: Google Fonts의 Black Han Sans, Do Hyeon, Song Myung, IBM Plex Sans KR
- 봉봉방앗간 사진: Wikimedia Commons, [최광모, 2016년, CC0](https://commons.wikimedia.org/wiki/File:2016%EB%85%84_4%EC%9B%94_%EA%B0%95%EC%9B%90%EB%8F%84_%EA%B0%95%EB%A6%89%EC%8B%9C_%EB%B4%89%EB%B4%89%EB%B0%A9%EC%95%97%EA%B0%84_DSC00109.jpg). 켜진 결과 그림(`src/moment.jpg`)은 이 도구가 그린 그대로입니다.
- 첫 화면의 대전 밤거리: Wikimedia Commons, [Aatu Dorochenko, 2020년, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Daejeon_lights.jpg). 잘라 냈습니다(`photo/crop.py`). 고친 그림 `src/street.jpg`, `src/og/home.jpg`, `src/og/ko.jpg`도 같은 조건(CC BY-SA 4.0)입니다. 사진 속 가게는 GenRank 자료와 관계가 없습니다.
- 시험과 화면 그림에 쓴 다른 거리 사진: Wikimedia Commons, CC0 ([사진 1](https://commons.wikimedia.org/wiki/File:20200806_164450_things_places_in_south_korea_IMG_9606.jpg), [사진 2](https://commons.wikimedia.org/wiki/File:2020-07-05_things_places_in_south_korea_IMG_2265.jpg))
