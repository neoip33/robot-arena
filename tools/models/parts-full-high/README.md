# 정식판 높은 부품(3.5~5성) 만드는 코드

무료 Blender(파이썬 bpy) 코드만 씁니다. 유료 생성 0. 완성된 모델(GLB), 목록(`부품목록.json`), 그림은 프로젝트 파일 `design/parts-full/high/`에 있고, 비율 규격은 `design/parts-full/규격/`에 있습니다. 게임에는 시험장(`lab.html?me=20~36`)에만 있습니다.

| 파일 | 부품 |
|---|---|
| `legs.py` | 하체 12종(이족·4족·캐터필러 등급마다 하나) |
| `bodies.py` | 바디 12종(인간형·포탑형·스텔스형) |
| `heads.py` | 관제 모듈 12종(정찰·능동 방어·코어 바이저) |
| `guns.py`, `chems.py` | 소구경·대구경·미사일 12종, 화학 16종 |
| `melees.py`, `shields.py` | 근접 10종(한손 5, 양손 5), 방패 4종, 등 무기 받침 |
| `hero5.py` | 5성 대표 세 대의 바디·하체, 5성 관제 모듈 3종, 루시퍼 포(2026-12-25 보스만큼 멋지게 다시 만듦). 5성 쇠를 어두운 색으로 바꾸는 것도 여기 |
| `hi.py` | 등급 크기, 겹장갑 덩어리, 날개판, 빛 틈 같은 공용 도구 |
| `kit.py ext.py pl.py boost.py melee_std.py onehand.py` | 체험판 부품에서 이어받은 도구 |
| `convert.py split.mjs` | 그림 굽기, 재질 나누기(칠·테·쇠·빛), 전투용 줄이기 |
| `clash.py clashrun.py backseat.py` | 겹침 검사와 등 무기 자리 찾기 |
| `view.py`, `view/` | 굽지 않은 모양 보기, 게임과 같은 화면으로 찍기 |

## 쓰는 법
1. `python view.py 그림.png legs-chukji,body-colosseum`: 굽지 않은 모양을 몇 초 만에 확인
2. `bash make.sh legs-chukji`: 한 부품 굽기(`out/`). 여러 개는 `bash bakeall.sh 3 < ids.txt`
3. `python mklist.py`: 목록과 결합 자리 만들기(`out/parts-std.json`), 이어서 규격 폴더의 `node check.mjs out/parts-std.json out`
4. `python clashrun.py [바디…]`: 바디마다 하체 12방향(30도씩), 관제 모듈, 무기(위아래 30도), 부스터를 모두 끼워 겹치는 넓이를 잼
5. `node view/serve.cjs 저장소 out &` 다음 `node view/pic.cjs 그림.jpg 1600 900 -30 10 "R:legs-chukji/body-colosseum/head-susanoo/cannon-lucifer,gun-gumiho"`

6. `node view/field.cjs 작업.json`: 시험장 전장에 기체와 보스를 나란히 세워 찍기(작업 모양은 파일 첫머리, `OLD=폴더`면 옛 모델로 바꿔 끼워 전후 비교). 저장소를 8811 포트로 띄워 둘 것

필요한 것: python `bpy` 5·`trimesh`, node `@gltf-transform/core·extensions·functions`, `meshoptimizer`, `sharp`, `playwright`. 파이썬 자리는 `PY=`로 바꿉니다. 겹침 검사에 체험판 부품을 같이 넣으려면 `node unpack.mjs std ../../../prototype/models/std/*.glb`로 압축을 풀어 둡니다.

## 정한 것
- 등급의 맛: 3.5성은 큰 특징 하나, 4성은 둘, 4.5성은 한두 곳만 화려하게, 5성은 겹장갑·큰 어깨·등 장비. 두 배 덩치, 검정·빨강, 등 칼날은 보스만.
- 전투 화면은 색을 약 1.8배 밝게 하므로 어두운 강판(`plate`, `gun`)은 눈에 보이는 것보다 훨씬 어둡게 구움.
- 이름은 동작 원리와 실루엣으로만 나타냄. 신이나 동물의 모양, 얼굴처럼 보이는 배치는 쓰지 않음.
- 스텔스형 바디의 옆 받침은 `x .62`(체험판은 .45). 날개와 손 무기가 부딪혀서 규격 허용 범위(.45~.66) 안에서 바깥으로 뺌.
- 인간형·스텔스형의 등 무기는 `back_R/L` 자리를 직접 적음(높이 1.32~1.56). 무기를 달 때만 `mount-back` 받침을 함께 보이면 됨.
- 파일 이름의 `halberd`·`lance`·`bardiche`·`axe`·`sword`·`mace`로 게임이 근접 동작을 고르므로 이름을 바꾸지 말 것.
