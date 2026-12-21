# 효과음 만드는 코드

- `sources.json`: 쓴 CC0 원본 묶음의 주소·원작자·쓴 곳.
- `snd.py`: 자르기, 높이 바꾸기, 음색(EQ), 겹치기, 반복 이음매 처리, OGG/MP3 저장.
- `build_kit.py`: 효과음 101개 조리법. `python3 build_kit.py 이름1 이름2`로 일부만 다시 만들 수 있다.
- 다시 만들려면 sources.json의 묶음을 `/tmp/dl/oga/<slug>/`에 받아 풀고, 전체 파일 목록을 `/tmp/work/allfiles.txt`에 만든 뒤 실행한다(경로는 snd.py 맨 위). numpy, scipy, ffmpeg 필요.
- `build_kit2.py`: 3단계(Freesound) 66개 조리법. Freesound 원본은 `/tmp/dl/fs/<번호>.ogg`.
- `build_kit3.py`: 4단계(새 세계관) 68개 조리법. 분위기 반복음, AI 기체, 요괴 보스(`mech()`로 기계 떨림을 섞음), 나라 악기.
- `sound_map.py`: 데모 배정표 `assets/sounds/sound-map.json`과 `assets/sounds/demo/` 만들기.
- `demo_lite.py`: 3D 전투 데모 아티팩트용 가벼운 묶음 `assets/sounds-lite/`(키 54개, 효과음 92개, 음악 6곡).
