# 효과음 만드는 코드

- `sources.json`: 쓴 CC0 원본 묶음의 주소·원작자·쓴 곳.
- `snd.py`: 자르기, 높이 바꾸기, 음색(EQ), 겹치기, 반복 이음매 처리, OGG/MP3 저장.
- `build_kit.py`: 효과음 101개 조리법. `python3 build_kit.py 이름1 이름2`로 일부만 다시 만들 수 있다.
- 다시 만들려면 sources.json의 묶음을 `/tmp/dl/oga/<slug>/`에 받아 풀고, 전체 파일 목록을 `/tmp/work/allfiles.txt`에 만든 뒤 실행한다(경로는 snd.py 맨 위). numpy, scipy, ffmpeg 필요.
- `build_kit2.py`: 3단계(Freesound) 66개 조리법. Freesound 원본은 `/tmp/dl/fs/<번호>.ogg`.
- `build_kit3.py`: 4단계(새 세계관) 68개 조리법. 분위기 반복음, AI 기체, 요괴 보스(`mech()`로 기계 떨림을 섞음), 나라 악기.
- `sound_map.py`: 데모 배정표 `assets/sounds/sound-map.json`과 `assets/sounds/demo/` 만들기.
- `demo_lite.py`: 3D 전투 데모 아티팩트용 가벼운 묶음 `assets/sounds-lite/`(키 54개, 효과음 92개, 음악 6곡).
- `build_kit6.py`: 체험판(2026-12-27)용 25개. 회전식 다총열, 주퇴 복귀, 후폭풍, v0.3 신호, 서울 소품 파괴(SOUND.md 14장).
- `build_kit5.py`: 체험판 첫인상·새 화면 13개. 출격 버튼, 타이밍 카운터, 약점 찬스, 보급·진 이유 카드(SOUND.md 15장).
- 같은 이름의 조리법 파일을 새로 만들기 전에 `ls tools/sound/`로 번호가 비었는지 확인할 것(2026-12-22 build_kit4.py를 덮어쓴 일이 있음).
- `build_kit9.py`: 전투가 끝난 뒤의 소리(효과음 2개, 음악 3곡). 악기 녹음은 처음 돌릴 때 Freesound에서 알아서 받는다(SOUND.md 20장).
