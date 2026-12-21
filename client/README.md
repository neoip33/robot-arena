# PC 데모 클라이언트

본편 시험판(`prototype/assembly-3d.html`: 조립 + 3D 3대 전멸전 + 소리)을 내려받아 실행하는 PC 프로그램으로 묶는다.
게임 코드는 고치지 않고 감싸기만 한다. 게임을 고치면 아래 명령으로 다시 만들면 된다.

## 만들기
```
cd client
npm install          # 처음 한 번 (Electron 내려받기, 약 1분)
node build.js        # → client/out/로봇투기장-데모-윈도우.zip (약 165MB)
npm start            # 만들지 않고 바로 켜 보기
```
- `--platform=linux` 또는 `--platform=darwin`으로 다른 운영체제용도 만든다 (맥은 서명이 없어 경고가 뜸).
- GitHub의 Actions → "PC 데모 만들기" → Run workflow로 눌러도 만들어진다 (결과는 그 실행의 Artifacts에서 내려받기).

## 들어가는 것
| 파일 | 어디서 |
|---|---|
| `start.html` | 첫 화면 (시작하기·전체 화면·끝내기, 들어 있는 것과 단축키) |
| `game/prototype/` | assembly-3d.html, battle-sim.js, sound3.js, vendor(three.js·글꼴) |
| `game/config`, `game/robot-parts.json` | 규칙 숫자와 부품 데이터 |
| `game/assets/sounds/demo` | 데모 소리 (ogg만, mp3는 뺌) |

- 게임 파일은 `app://game/...` 주소로 내준다. `file://`로 열면 크롬이 모듈과 fetch를 막기 때문.
- 단축키: F11 전체 화면, F1 첫 화면, F12 개발자 도구(문제 확인용).
- 기체 저장(localStorage)은 프로그램을 껐다 켜도 남는다 (윈도우 사용자 폴더의 AppData 안).
- 서명하지 않은 프로그램이라 윈도우 처음 실행 때 "PC 보호" 창이 뜰 수 있다 → "추가 정보" → "실행". 스팀에 올릴 때는 스팀이 실행 파일을 배포하므로 따로 서명하지 않아도 된다.
