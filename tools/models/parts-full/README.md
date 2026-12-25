# 정식판 낮은·중간 부품(0.5~3성) 만드는 코드

무료 Blender(파이썬 bpy) 코드만 씁니다. 유료 생성 0. 완성된 모델, 목록, 결합 자리, 그림은 프로젝트 파일 `design/parts-full/low-mid/`에 있고, 비율 규격은 `design/parts-full/규격/`에 있습니다. 게임(`prototype/`)에는 아직 넣지 않았습니다.

1. `bash setup.sh`: 체험판 도구를 옆 폴더에서 가져옴
2. `python raw.py legs_f legs-wolf,legs-tiger`: 굽지 않은 모양을 몇 초 만에 확인(`raw/`)
3. `bash make.sh legs_f legs-wolf`: 굽고 재질을 나눔(한 개 약 50초, `out/`). 여러 개는 `bash bakeall.sh 4 < 목록`(한 줄에 "파일 부품")
4. `bash resplit.sh legs-wolf`: 재질 나누기와 크기 맞추기만 다시(몇 초)
5. `node restd.mjs ../../../prototype/models/std out body-2`: 체험판 부품은 모양을 그대로 두고 재질 이름만 나눔
6. `python mklist.py 목록.json`, 규격 폴더의 `check.mjs`, `node overlap.mjs 목록.json out pose.json 결과.json`(겹침 검사)

| 파일 | 부품 |
|---|---|
| `bodies_f·t·c.py` | 바디 15종(인간형·포탑형·스텔스형) |
| `heads_f.py` | 관제 모듈 15종(정찰·능동 방어·코어 바이저) |
| `legs_f.py` | 하체 15종 |
| `guns_f.py`, `chem_f.py` | 총·포·미사일 15종, 화학 23종 |
| `melee_f.py` | 근접 6종, 방패 5종 |
| `kit.py ext.py fx.py melee_std.py convert.py` | 같이 쓰는 도구와 굽기 |
| `view/` | 부품과 조립을 나란히 찍는 도구(`serve.cjs`를 먼저 띄움) |

- 좌표: 하체·바디·관제 모듈은 옆 x, 위 y, 앞 z. 무기는 앞 x, 위 y, 바깥 z. 길이 1 = 바디 폭 = 2.4m.
- 재질 이름: `paint`(칠), `trim`(테), `metal`(쇠), `glow_*`(빛). 도색은 `paint`만 바꾸면 됩니다. 전투용은 그리기 횟수를 아끼려고 노드마다 재질 하나와 빛만 둡니다.
- 필요한 것: python bpy 5, node `@gltf-transform/core·extensions·functions`, `meshoptimizer`, `sharp`, `playwright`. 파이썬 자리는 `PY=`로 바꿉니다.
