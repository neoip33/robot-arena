# 전투 시험장 (`prototype/lab.html`)

2026-12-24 윤호: "연습사격 같은 개발당시 바로 확인가능한 엔진". 주소를 열면 제목·로비 없이 서울 전장 1대1 전투가 바로 시작됨.

- 게임과 같은 계산(`battle-sim.js`)과 같은 3D 화면. `lab.html`은 `assembly-3d.html?slice=3&lab=1`로 넘기는 쪽이고, 판과 단추는 `prototype/lab.js`
- 저장된 팀은 읽지도 쓰지도 않음. 새로 고치면 처음 값
- 게임과 다른 것: 90초 시간 끝 없음, 처음부터 서로 알아본 상태, 마지막 기체 행동(자폭·방어 태세)은 기본 끔, 등장 장면은 기본 건너뜀, 1대1이라 교체·수리·지원 사격 없음
- '방금 장면'은 같은 난수와 누른 조작을 다시 계산해 마지막 6초를 절반 빠르기로 보여 줌(연기 같은 그림 효과의 무늬는 조금 다를 수 있음)

## 새 시스템에 단추·막대 더하기

`lab.js`의 목록에 한 줄. 아직 계산에 없는 것은 `ready: () => false`로 두면 흐리게 보이고, 만들 때 그 줄을 바꿈.

```js
addToggle({ id: 'anchor', label: '앵커 록', get: e => e.SIM.C.anchor.on, set: (e, v) => { e.SIM.C.anchor.on = v; } });
addSlider({ id: 'anchorT', label: '자리 잡는 시간', unit: '초', min: .2, max: 3, step: .1, get: e => e.SIM.C.anchor.t, set: (e, v) => { e.SIM.C.anchor.t = v; } });
```

- 막대에 `group: '이름'`을 주면 그 이름으로 접어 두는 묶음이 됨
- `get`/`set`은 게임이 실제로 읽는 값을 가리킬 것(시험장 안에 사본을 두지 않음). 그림 값은 `e.win.FEEL3.CFG`처럼 그 파일의 `CFG`
- 경기를 만들 때만 읽는 값이면 `again: true`(누르면 다시 시작). `SIM.create`의 옵션이면 `lab.js`의 `simOpt()`에 더함
- 사람이 누르는 새 조작(`SIM.무엇(S, 'A', …)`)이 생기면 '방금 장면'이 같도록 `lab.js`의 조작 이름 목록에 더함
- 화면 파일에서 직접 더해도 됨: `window.LAB && LAB.addToggle({...})`

게임 쪽에 둔 손잡이는 `assembly-3d.html`의 `LASTPRE.seed · simOpt · onStart · onStep · timeScale`과 `RA.restart3`. 검사는 `node tools/check/smoke.js '전투 시험장'`.

## 앵커 록 보기

"캐터필러+모아이 무기 6"이나 "캐터필러 화력"을 고르면 상대와 10m 넘게 떨어지고 가림이 없을 때 자리를 잡음. 왼쪽 위 글자가 상태, 왼쪽 둥근 단추가 사격 통제(바깥 고리가 단추에 겹치는 순간 누름). "사격 통제 직접 누르기"를 끄면 게임처럼 확률로 판정.
