/* 전투 자세(2026-12-25 윤호 시안 C: 총 크게 + 무릎 굽혀 벌린 자세 + 발·종아리 크게). 그림이 바뀌지만, 게임이 모델 크기로 재는 발밑·몸 반지름(footRad3)도 따라 커짐:
   이족은 엄폐물에서 32cm 더 떨어져 서고(2.08→2.40m), 붙어 싸우는 거리도 조금 멀어짐. 명중·피해·속도 숫자는 그대로
   3탄은 기본으로 켜짐(2026-12-25 윤호 "이거도 넣어줘", 끄기 &off=stance). 시험장은 기본 꺼짐: 시스템 탭 '전투 자세', 주소 lab.html?stance=1. 로비(lobby-robot.js)와 조립 화면도 같은 값을 씀. 값은 기체를 만들 때와 매 화면에 읽음
     STANCE3.legs(G.g)      이족 모델의 종아리·발을 키우고, 발이 커진 만큼 허리를 올릴 높이(모델 단위)를 돌려줌
     STANCE3.gun(부품, 칸)   손(팔 자리 0·1)에 드는 무기의 크기 배율
     STANCE3.gait           biped-gait.js가 읽는 서는 자세(없으면 예전 걸음과 똑같음) */
(function (G) {
  const Q = new URLSearchParams(G.location ? G.location.search : ''), lab = Q.has('lab');
  const CFG = {
    on: lab ? +(Q.get('stance') || 0) > 0 : !!(G.NEW3 && G.NEW3.on('stance')),
    gun: { 소구경: 1.65, 화학: 1.4, 대구경: 1.25, 미사일: 1.25 }, k: 1,   // 손에 든 무기(계열별). k = 전체에 곱하는 막대. 큰 포는 이미 커서 조금만
    calf: [1.24, 1.05, 1.28], foot: [1.38, 1.24, 1.42],                    // 종아리·발 배율(앞뒤, 위아래, 좌우)
    squat: .23, spread: .15, stag: .17, yaw: .24,                         // 무릎 굽혀 낮추는 깊이, 발을 옆으로 벌리는 거리, 앞뒤로 어긋난 거리(철퇴 든 오른팔 쪽 발이 앞), 발끝을 바깥으로 여는 각. 모델 단위(바디 폭 = 1)
    run: { squat: .75, spread: .45, stag: 0, yaw: .5 },                   // 걷고 달릴 때 남는 몫
    fly: .7,                                                             // 대시·도약·다리 파손 중에는 이만큼 덜(그 동작이 이미 몸을 낮추고 숙임)
    lean: .1, arm: { a: .3, p: .04 }, low: { a: .05, p: -.22 },            // 윗몸 숙임, 겨눈 팔(윗팔을 앞으로 든 각, 아래팔이 위를 보는 각), 상대를 못 찾았을 때 낮춰 든 팔
  };
  const on = () => CFG.on;
  function legs(root, T = G.THREE) {   // 로비처럼 THREE를 모듈로만 쓰는 화면은 T를 넘김
    if (!CFG.on) return 0; let drop = 0;
    for (const s of ['L', 'R']) {
      const knee = root.getObjectByName('knee_' + s), ank = root.getObjectByName('ankle_' + s); if (!knee || !ank) return 0;
      const w = new T.Group(); w.name = 'calf_wrap_' + s; w.scale.fromArray(CFG.calf); for (const c of knee.children.slice()) if (c !== ank) w.add(c); knee.add(w);   // 발목은 밖에 두어 다리 길이는 그대로
      root.updateMatrixWorld(true); const b = new T.Box3().setFromObject(ank), y = ank.getWorldPosition(new T.Vector3()).y, k = ank.getWorldScale(new T.Vector3()).y; ank.scale.fromArray(CFG.foot); drop = Math.max(drop, (y - b.min.y) / k * (CFG.foot[1] - 1));
    }
    return drop;
  }
  const gun = (p, slot) => CFG.on && slot < 2 && p && CFG.gun[p.family] ? CFG.gun[p.family] * CFG.k : 1;
  G.STANCE3 = { CFG, on, legs, gun, get gait() { return CFG.on ? CFG : null; } };
})(typeof window === 'undefined' ? globalThis : window);
