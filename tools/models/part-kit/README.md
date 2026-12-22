# 부품 변환기 (디자인 3D → 게임용 부품)

디자인 팀이 만든 3D 하나를 게임에 바로 끼울 수 있는 파일 한 벌로 바꾼다. 무료 Blender(파이썬 패키지)만 쓴다. **유료 생성(Tripo 등)은 부르지 않는다.** 나중에 Tripo로 뽑은 모델도 같은 규격 파일로 넣으면 된다.

## 준비
```
python3.13 -m venv bv && bv/bin/pip install bpy==5.3.1 numpy pillow scipy
npm install --prefix tools/models/part-kit
```

## 실행
```
bv/bin/python tools/models/part-kit/convert.py 규격.json 결과폴더
bv/bin/python tools/models/part-kit/check.py 부품이름 결과폴더 확인.png   # 조각을 벌려서 보기
```
한 개에 20~50초(4코어).

디자인 코드에 `PARTS` 목록이 있으면 규격 파일을 한꺼번에 만든다: `specs.py 코드폴더 규격폴더 weapons,chem`(환경변수 `KIT` = 공용 `kit.py` 폴더). 카드 모음 그림은 `sheet.py`.

## 나오는 것
| 파일 | 쓰임 |
|---|---|
| `이름.glb` | 사실풍(격납고) |
| `이름-toon.glb` | 만화풍 색(전투) |
| `이름-debris.glb` | 완파 때 몸체 조각. 그림이 없으므로 본체 재질을 씌워서 쓴다 |
| `masks/이름-paint.png` | 칠 영역(흰색 = 도색이 바뀌는 곳) |
| `cards/이름.png` | 조립 카드 그림, 투명 배경 |
| `이름.json` | 결합 자리(`sockets`는 앞 +x, `sockets_game`은 게임 좌표 앞 +z), 움직이는 노드, 장갑판, 조각 위치, 점검 경고 |

GLB는 meshopt + webp로 압축돼 있다(게임에서 쓰는 방식 그대로). 아티팩트에는 `unpack.mjs`로 푼 파일을 넣는다.

## 규격.json
| 칸 | 뜻 |
|---|---|
| `name`, `title`, `kind` | 파일 이름, 부품 이름(기획 규격표와 같은 이름이면 크기를 자동 비교), `head`/`weapon`/`legs`/`body` |
| `class` | 무기 계열(소구경, 대구경, 근접 …) |
| `source` | `.glb`, `.blend`, 또는 디자인 코드 `경로/파일.py:함수`(함수가 `kit.Part`를 돌려줌) |
| `transform` | `{scale, rotY, move}`. 이미 좌표가 맞으면 생략 |
| `nodes` | 움직이는 노드 `{barrel:{pivot, spin_axis}}`. `armor_ barrel recoil blade spin missile shield turret arm_ cap_`으로 시작하는 노드는 자동 |
| `segs` | 한 덩어리 모델에서 상자 범위로 떼기 `[{name, pivot, when:{x:[a,b]}}]` |
| `sockets` | 결합 자리. 무기 총구를 안 적으면 맨 앞 끝의 가운데로 잡음 |
| `tris`, `tex`, `chunks` | 면 수 목표(14000), 그림 크기(1024), 파손 조각 수(5) |
| `paint` / `mask_image` | 칠 재질 이름 규칙 / 이미 있는 마스크 그림 |

노드 부모 관계(정강이 → 무릎 → 엉덩이)는 원본 그대로 이어진다. 이름 붙은 노드의 위치가 곧 회전축이고, 메시는 그 아래 `mesh_이름` 자식에 있다. 투명 유리(`clear`)는 빼고 안의 내용물이 바로 보이게 한다.

좌표: 앞 +x, 위 +y, 바깥 +z, 단위 바디 폭 1, 원점 = 주 결합 자리(STANDARD.md).

## 하는 일
노드별로 합치기 → 안 보이는 속면과 볼트를 형태에서 빼기 → 면 수 줄이기 → 볼트·마모·그늘을 그림 한 장에 굽기 → 조각내기 → 압축 → 카드 그림. 면 수가 목표보다 적은 모델은 형태를 그대로 둔다.
