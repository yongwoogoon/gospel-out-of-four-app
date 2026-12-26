# 넷이 전한 복음서 — 앱

사복음서 조화본 [『넷이 전한 복음서』](https://github.com/yongwoogoon/gospel-out-of-four)를 읽는 앱입니다.

**웹앱(베타): <https://yongwoogoon.github.io/gospel-out-of-four-app/>**

최종 목표는 독립된 iOS, 안드로이드 앱이고, 지금은 웹앱으로 만든 베타입니다. 역본은 앱뿐 아니라 전자책과 출력물에도 쓰므로, 앱에만 필요한 것은 모두 이 저장소에 두고 역본 저장소에는 넣지 않습니다.

역본의 데이터(`../gospel-out-of-four/data`)를 읽어 보여 줍니다. 빌드 과정과 외부 라이브러리가 없으며, GitHub Pages에는 `tools/build_pages.py`가 만든 `docs`를 올립니다.

## 열어 보기

```
node tools/serve.mjs
```

브라우저에서 <http://127.0.0.1:5173/> 을 엽니다. `index.html`을 파일로 바로 열면 데이터를 불러오지 못하므로 서버가 필요합니다.

## 원고를 고친 뒤

1. 역본을 다시 만들어 `../gospel-out-of-four`에 반영한다. 두 저장소는 같은 폴더 안에 나란히 둔다.
2. `python tools/sync_data.py`를 실행해 `data/ko.json`, `data/ko-easy.json`, `data/en.json`을 새로 가져온다.
3. `python tools/build_pages.py`를 실행해 `docs`를 다시 만든다.

## GitHub Pages(독립 주소)

- 저장소의 Settings → Pages에서 Branch는 `main`, 폴더는 `/docs`로 둔다. `docs`를 다시 만들어 올리면 몇 분 안에 반영된다.
- 홈 화면에 추가하면 주소창 없이 앱처럼 열린다. 이름, 아이콘, 시작 주소는 `pages/manifest.webmanifest`와 `tools/build_pages.py`의 `HEAD`에서 정한다. 아이콘은 `tools/make_icons.py`로 만든다.
- 홈 화면 앱은 사파리와 저장 공간을 따로 쓰므로, 처음 열 때는 기본 설정으로 시작한다.
- 올리기 전에 보려면 미리보기 서버에서 <http://127.0.0.1:5173/docs/>를 연다.

## 기능

| 기능 | 설명 |
|---|---|
| 언어 | 위 막대의 `한 / EN / 한·EN`. 한·EN은 절마다 한국어, 영어 순으로 보여 준다 |
| 쉬운말 / 전통 | 설정의 "한국어 → 본문"에서 고른다. 기본값은 쉬운말(`ko-easy.json`). 전통(`ko.json`)은 처음 고를 때 불러온다. 한·EN에서도 쓸 수 있다. 데이터의 이름(`ko`, `ko-easy`, `en`)은 `langs()`가 정한다 |
| 용어 | 설정에서 하나님/하느님, 세례/침례를 따로 고른다. 기본값은 하나님, 세례 |
| 출처와 각주 | 절 끝의 기호(`◦`, 각주가 있으면 `※`)를 누르면 그 자리에 펼쳐지고, 다시 누르면 접힌다 |
| 예수님 말씀 | 벽돌색 글자. 설정에서 끌 수 있다. 데이터의 `« »` 표시를 따른다 |
| 단락 이동 | 화면을 좌우로 밀거나, 마우스를 화면 양 끝에 대면 나타나는 단추를 누르거나, 키보드 ← →. 한 화면에 한 단락(예: 1.13)씩 보인다 |
| 본문 모양 | 기본은 절마다 한 줄. 설정의 "문단으로 이어 보기"를 켜면 문단으로 이어서 보여 준다. 본문은 양끝을 맞춘다 |
| 글꼴 | 고딕 / 명조. 한국어와 영어에 함께 적용된다. 명조는 기기에 한글 명조체가 없을 수 있어(아이폰 등) 고를 때 Google Fonts의 Noto Serif KR을 불러온다 |
| 그 밖에 | 목차, 글자 크기, 밝은/어두운 화면, 마지막으로 읽은 단락과 절 기억(`gof.last`, `gof.spot`). 주소에 단락이나 절이 있으면 주소가 먼저다 |

주소는 `#s5-12`(단락), `#s5-12-v4`(절), `#preface`(엮은이의 말) 꼴입니다. 설정은 브라우저의 localStorage에 저장됩니다.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면의 틀 |
| `css/style.css` | 모양. 색은 맨 위의 변수에서 고친다(`--jesus`가 예수님 말씀의 색) |
| `js/app.js` | 동작 전부. 데이터의 표시를 화면으로 바꾸는 곳은 `markup()` |
| `data/*.json` | 공개용 데이터의 사본. 직접 고치지 않는다 |
| `pages/` | 홈 화면 앱의 설정(manifest)과 아이콘. 독립 주소에만 쓴다 |
| `tools/` | 데이터 가져오기, 미리보기 서버, 아이콘과 GitHub Pages 폴더 만들기 |

## 아직 없는 것

검색, 책갈피와 밑줄, 인터넷 없이 읽기, 통용 명칭 병기 숨기기, 각주 종류별 켜고 끄기.

## 이용 조건

- **역본의 글(서문, 본문, 각주, 데이터)**: © 2026 Jerome Lee, [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.ko). 자세한 내용은 [역본 저장소의 이용 조건](https://github.com/yongwoogoon/gospel-out-of-four/blob/main/LICENSE.md)을 따릅니다.
- **앱의 코드와 아이콘**: © 2026 Jerome Lee. 이용 조건은 아직 정하지 않았습니다.
