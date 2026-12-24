# 근접 무기 8종 만드는 법 (윤호 2026-12-24 도면, A안)

무료 Blender 코드로만 만듭니다. 도면 그림에서 잰 화소 좌표를 코드에 그대로 적고 축척(`s`)만 곱하므로, 크기를 바꿀 때는 `s` 하나만 고치면 됩니다.

- `onehand.py`: 도검·도끼·공성 철퇴·플라즈마 절단기. 네 가지가 같은 팔과 같은 팔뚝 끼움 받침(`cup`)을 씁니다. 한손 유압 창은 `../breaker/`에 있습니다.
- `spec.json`: 변환 규격 틀(`__SRC__`·`__ID__`를 바꿔 넣음), `finish.cjs`: 빛나는 노드에 빛 재질을 넣고 그림을 줄임(격납고 1024, 전투 512)
- 변환과 전투용 줄이기는 `../humanoid-arm/README.md`와 같습니다(`lighten-battle.js` .55).

| 파일 | 노드 |
|---|---|
| melee-sword, melee-axe, weapon-mace, melee-plasma | shoulder > elbow > mace(때리는 부분 전체, `prototype/mace-arm.js`가 움직임) |
| melee-sword | heat_edge(달아오른 날, visible로 켜고 끔) |
| melee-plasma | plasma_coil(코일), plasma_arc(집게 사이 번개, visible로 켜고 끔) |
| weapon-breaker(한손 창) | sled(충격 고리) > bit(신축 봉) > spike(창날), steam_0·steam_1(김) |

부품 목록(`std.json`)에는 창과 철퇴만 있습니다. 나머지는 계산 쪽에서 id와 수치가 정해지면 넣습니다. 붙는 자리는 철퇴와 같고, 총구 자리(`muzzle`)는 도검 [-0.476,1.14,1.82], 도끼 [-0.476,1.02,1.7], 플라즈마 [-0.476,1.2,1.88]입니다.
