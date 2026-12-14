# 초대 교부 문헌 아카이브

초대 교부들의 편지와 순교 기록을 원문에서 한국어로 옮겨 싣는 블로그의 저장소입니다.

**사이트**: https://kevinjung-archive.github.io

## 이 아카이브를 시작한 까닭

《성경의 통찰》(가제)을 쓰며 초대 교회 시대의 자료를 살피던 중, 교부들의 순교 기록과 그들이 남긴 편지가 신약 성경과 함께 오늘의 성도들이 읽어야 할 소중한 자료라는 생각이 들었습니다. 그래서 그 글들을 원문에서 한국어로 옮겨 한곳에 모으기 시작했습니다.

순교가 막연하고 아득하게 느껴지는 시대입니다. 그러나 순교를 앞둔 사람이 직접 쓴 편지와, 그 죽음을 곁에서 지켜본 이들이 남긴 기록은 시대를 넘어 오늘 우리의 영혼에도 울림을 줍니다. 그리스도의 영광을 위하여 이 작은 작업을 이어 갑니다.

## 실린 문헌

- 이그나티우스의 일곱 편지
- 폴리카르포스의 서신과 순교(《빌립보인에게》, 《폴리카르포스의 순교》)

전체 목록은 사이트의 [문헌 목록](https://kevinjung-archive.github.io/contents/)에 있습니다.

## 번역 방법과 원칙

- 그리스어·라틴어 원문에서 옮기는 것을 원칙으로 하고, 원문을 구할 수 없을 때만 저작권이 끝난 영역본을 씁니다. 글마다 끝에 원문 판본을 밝힙니다.
- 원문의 장·절 번호를 그대로 유지합니다.
- 교부가 인용한 성경 구절은 한국어 성경의 문구를 따르지 않고 교부가 쓴 원문에서 직접 옮깁니다.
- 작품마다 작성 시기와 장소, 배경을 덧붙이고, 해석의 쟁점은 해당 절 아래 '참고'로 둡니다. 추정한 내용은 추정이라고 밝힙니다.
- 각 번역은 Claude(Anthropic)로 초벌 번역하고 Kevin Jung이 검토·수정했습니다.

자세한 내용은 사이트의 [소개](https://kevinjung-archive.github.io/about/) 페이지에 있습니다.

## 저장소 구성

GitHub Pages(Jekyll, minima 테마)로 만든 사이트입니다.

| 위치 | 내용 |
|---|---|
| `_posts/` | 글. 저자(묶음)마다 소개 글 하나와 작품 글들 |
| `_data/authors.yml` | 목차에 나올 묶음과 순서 |
| `_includes/doc-tree.html` | 목차(PC는 왼쪽 메뉴, 휴대폰은 왼쪽 아래 버튼으로 여는 시트) |
| `_layouts/default.html` | 페이지 틀, 절 번호·괄호 설명·글자 크기 조절 스크립트 |
| `assets/js/bibleref.js` | 본문의 성경 위치를 개역한글 링크로 바꾸는 스크립트 |
| `assets/css/archive.css` | 사이트 스타일 |
| `assets/images/` | 본문 이미지. 출처와 라이선스는 각 그림의 설명에 밝힘 |

## 라이선스

- **번역문**: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ko)([LICENSE.md](LICENSE.md)). 사도 교부 문헌은 James Tauber·Seumas Macdonald, *[Open Apostolic Fathers](https://github.com/jtauber/apostolic-fathers)*(Kirsopp Lake 1912년 판 교정본, CC BY-SA 4.0)를 원문으로 삼았습니다.
- **이미지**: 위키미디어 공용 등에서 가져왔으며, 저작자와 라이선스를 각 그림 아래에 밝혔습니다.
- **목차 아이콘**: [Bootstrap Icons](https://icons.getbootstrap.com)의 "list", MIT License, Copyright (c) 2019-2024 The Bootstrap Authors.
