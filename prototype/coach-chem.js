/* 화학 무기 맛보기 (2026-12-23 윤호: "튜토리얼에서 화학무기를 강제적으로 한 번은 쓰게 해서 효과를 맛보게해")
   화학 무기와 포를 함께 단 기체가 두꺼운 상대를 처음 만났을 때 한 번만, 같은 바디를 세 번 쏘게 함:
     철갑탄이 튕김 → 부식액으로 장갑을 녹임 → 철갑탄이 뚫림
   분사기가 없는 기체가 먼저 만나면 튕기는 것까지만 보여 주고, 정비 창에서 분사기를 단 기체를 추천한 뒤 녹이기부터 이어 감.
   원은 전투 계산의 S.aimNext(다음 원이 뜰 부위)로 부르고, 고를 수 있는 탄은 그 걸음의 것 하나. 결과는 ammoFx 이벤트로 확인한 실제 값만 보여 줌.
   coach.js가 매 프레임 CHEM3.tick을 부름. 다른 안내 카드가 떠 있는 동안은 기다림 */
(function () {
  'use strict';
  const CFG = { start: .6, settle: 1.25, tries: 4, thick: 130 };   // 시작 뒤 이만큼(전투 초) 지나서 · 쏜 뒤 결과를 모으는 시간 · 빗나가거나 엄폐물에 막히면 다시 해 보는 횟수 · 이보다 두꺼운(mm) 상대에게만 맛보기를 하고 분사기 기체를 먼저 내보냄
  const T = {
    ap1: ['장갑이 두꺼운 상대예요', '<b>철갑탄</b>이 통하는지 한 발 쏴 봐요'], acid: ['이번엔 화학 무기예요', '<b>부식액</b>으로 같은 곳을 쏴 보세요'], ap2: ['이제 철갑탄을 쏴 보세요', '부식액에 장갑이 녹아 얇아졌어요. 이번엔 <b>철갑탄</b>이 뚫어요!'],
    bounce: (n, m) => ['튕겼어요!', `장갑 <b>${n}mm</b>를 뚫지 못했어요. 이럴 때 화학 무기로 장갑을 녹여요`], near: n => ['가까워서 뚫렸어요', `장갑 <b>${n}mm</b>는 멀리서는 튕겨요. 화학 무기로 녹이면 멀리서도 뚫려요`], swap: (n, m, w) => ['튕겼어요!', `장갑 <b>${n}mm</b>는 멀리서 못 뚫어요. 다음엔 <b>${w}</b>를 내보내 분사기로 녹이세요`], melt: (n, m) => [`장갑 -${n}mm`, `이제 <b>${m}mm</b>만 남았어요. 녹은 장갑은 돌아오지 않아요`], pierce: () => ['뚫었어요!', '두꺼운 상대는 <b>녹인 다음 뚫기.</b> 화학 무기와 포를 함께 달면 할 수 있어요'] };
  const AMMO = { ap1: 'ap', acid: 'acid', ap2: 'ap' }, NEXT = { ap1: 'acid', acid: 'ap2' }, C = { ap: '#4fdcff', acid: '#9dff3a' };
  let S0 = null, step = '', id = 0, shot = null, tries = 0, ev = 0, alone = false, want = null, moved = '', mm0 = 0;   // alone: 분사기가 없는 기체 · mm0: 만났을 때의 바디 장갑 · want: 못 뚫은 상대 { ib 번호, mm 바디 장갑 }. 정비 창의 추천에 씀

  const kinds = S => S.A.guns.filter(g => S.A.hp[g.part] > 0).map(g => g.w.kind);
  const chance = (S, cut) => { const B = S.B, a = B.armor.body; B.armor.body = Math.max(0, a - cut); const p = RA.SIM.aimPreview(S, 'A', 'body', 'ap'); B.armor.body = a; return p && p.chance != null ? p.chance : null; };
  /* 우리 편에서 분사기를 단, 아직 싸울 수 있는 기체의 번호. 없으면 -1 */
  const holder = M => M.my.findIndex(r => !r.dead && r.build && (r.build.weapons || []).some(w => (RA.SIM.C.weapons[w.key] || {}).kind === '화학'));
  /* 이 상대로 맛보기가 성립하는지. both = 지금은 철갑이 잘 안 뚫리고 한 번 녹이면 뚫림, alone = 뚫을 수 없는데 분사기는 다른 기체에 있음 */
  function fits(S, M, told) {
    if (S.B.armor.body < CFG.thick) return '';   // 얇은 상대(판1의 92mm)는 대구경 포로 뚫리므로 화학 무기 이야기를 꺼내지 않음
    const k = kinds(S), L = RA.SIM.aimAmmo(S, 'A'), left = n => (L.find(a => a.k === n) || {}).left || 0; if (!k.some(x => /구경|미사일/.test(x))) return '';
    if (!k.includes('화학')) return !told && M && holder(M) >= 0 && left('ap') >= 1 && chance(S, 0) < .2 ? 'alone' : '';
    const pv = RA.SIM.aimPreview(S, 'A', 'body', 'acid'); return !!pv && left('ap') >= (told ? 1 : 2) && left('acid') >= 1 && chance(S, 0) < .2 && chance(S, pv.val) > .6 ? 'both' : '';
  }
  /* 두꺼웠던 상대의 장갑이 이미 녹아 철갑이 뚫리는 상태인지 */
  const melted = S => mm0 >= CFG.thick && S.B.armor.body < mm0 - 20 && kinds(S).some(x => /구경|미사일/.test(x)) && ((RA.SIM.aimAmmo(S, 'A').find(a => a.k === 'ap') || {}).left || 0) >= 1 && chance(S, 0) > .6;
  function stop(S) { step = ''; id = 0; shot = null; if (S && S.aimNext) S.aimNext = null; }

  window.CHEM3 = {
    /** 첫 라운드에 나갈 기체: 맛보기를 아직 안 했고 첫 상대가 포로 못 뚫는 두꺼운 장갑이면 분사기를 단 기체. 아니면 원래 순서 */
    first(M) { const e = M.en[M.ib], mm = e && e.build && e.build.bodyStat ? e.build.bodyStat.armor : 0, i = holder(M), c = window.COACH3; moved = ''; if (i < 1 || mm < CFG.thick || !c || !c.on || c.state().seen.includes('chem')) return M.ia; moved = M.my[i].name; return i; },
    /** 정비 창의 추천: 못 뚫은 상대가 아직 서 있으면 분사기를 단 기체로 교체 */
    pit(M, swaps) { const e = M.en[M.ib], mm = e.build && e.build.bodyStat ? e.build.bodyStat.armor : 0, i = want && !e.dead && (want.ib === M.ib || mm >= want.mm * .9) ? holder(M) : -1; return swaps.some(([, n]) => n === i) ? { k: 's' + i, t: `${M.my[i].name} 출격`, why: '화학 분사기로 두꺼운 장갑을 녹일 수 있어요' } : null; },
    CFG, get step() { return step; }, get info() { return { id, shot: !!shot, tries, alone }; },   // info: 검사에서 멈춘 까닭을 볼 때
    stop() { stop(S0); }, reset() { stop(S0); tries = 0; },
    owns: t => !!step && t === id,
    /** 지금 걸음에서 고를 수 있는 탄. 맛보기 원이 아니면 null */
    ammo(target) { return step && target === id ? AMMO[step] : null; },
    text: () => step === 'ap1' && moved ? [T.ap1[0], `그래서 <b>${moved}</b>가 먼저 나왔어요. <b>철갑탄</b>이 통하는지 한 발 쏴 봐요`] : T[step], color: () => C[AMMO[step]],
    /** 탄을 고르는 동안 아래에 뜨는 한 줄 */
    cap: () => step === 'ap1' ? '<b class="r">튕김</b>이라고 나와도 괜찮아요. 왜 튕기는지 보려고 쏘는 한 발이에요' : '',
    fired(target, S) { if (step && target === id) { shot = { id, t: S.time, fx: {}, val: 0, armor: Math.round(S.B.armor.body) }; id = 0; } },
    /* api: { show(카드), done(끝남), busy(다른 카드가 떠 있음) } */
    tick(b, v, api) {
      const S = b.S; if (S !== S0) { const won = step === 'ap2' && shot && S0 && S0.B.dead; stop(null); S0 = S; mm0 = S.B.armor.body; tries = 0; ev = 0; if (won) { api.show({ key: 'chem', big: 1, c: '#7ff0b4', t: T.pierce() }); api.done(); return; } }   // 마지막 철갑이 상대를 바로 쓰러뜨리면 다음 라운드 첫머리에 알려 줌
      if (!step && !shot) { ev = S.events.length; if (api.busy || S.time < CFG.start || S.A.spot === false || v.targets.length || tries > CFG.tries) return; const told = api.seen('chem-ap1'); if (melted(S)) { alone = false; step = 'ap2'; return; } const f = fits(S, b.M, told); if (!f) return; alone = f === 'alone'; step = told ? 'acid' : 'ap1'; return; }
      for (; ev < S.events.length; ev++) { const e = S.events[ev];
        if (e.type === 'aimOpen' && e.who === 'A' && e.forced && !shot) id = e.id;
        else if (e.type === 'aimClose' && e.id === id && !e.used) { id = 0; if (++tries > CFG.tries) { stop(S); return; } }   // 안 누르고 지나감
        else if (shot && e.type === 'ammoFx' && e.who === 'B' && e.aim === shot.id) { shot.fx[e.fx] = 1; if (e.fx === 'melt') shot.val += e.val || 0; } }
      if (!shot && !id && /^(ap1|acid)$/.test(step) && melted(S)) step = 'ap2';   // 평소 원에서 부식액을 먼저 써 버렸으면 튕기는 걸음을 건너뜀
      if (!shot && !id && S.A.aim && S.A.aim.left[AMMO[step]] === 0) S.A.aim.left[AMMO[step]] = 1;   // 빗나가거나 비스듬히 튕겨 그 탄을 다 썼으면 한 발만 채움. 첫 철갑탄이 빗나간 때도 같음(안 그러면 '녹인 다음 뚫기'를 못 보고 끝남)
      if (!shot && !id && !S.aimNext && !v.targets.length && (RA.SIM.aimAmmo(S, 'A').find(a => a.k === AMMO[step]) || {}).ok) S.aimNext = 'body';   // 그 탄이 장전된 뒤에만 원을 부름
      if (!shot || S.time - shot.t < CFG.settle || api.busy) return;
      const r = shot, ok = step === 'acid' ? r.fx.melt : r.fx.bounce || r.fx.pierce, kind = r.fx.pierce ? 'pierce' : step === 'acid' ? 'melt' : 'bounce'; shot = null;
      if (!ok || step === 'ap2' && kind !== 'pierce') { if (++tries > CFG.tries) { stop(S); return; } return; }   // 엄폐물에 막혔거나 비스듬히 튕김: 같은 걸음을 다시
      if (kind === 'pierce' && step === 'ap2') { api.show({ key: 'chem', who: 'B', part: 'body', big: 1, c: '#7ff0b4', t: T.pierce() }); stop(S); api.done(); return; }
      if (alone) { if (kind === 'bounce') { api.show({ key: 'chem-ap1', who: 'B', part: 'body', c: '#ff9c90', t: T.swap(r.armor, 0, b.M.my[holder(b.M)]?.name || '분사기 기체') }); want = { ib: b.M.ib, mm: r.armor }; } stop(S); tries = 9; return; }
      if (kind === 'pierce') api.show({ key: 'chem-ap1', who: 'B', part: 'body', c: C.ap, t: T.near(r.armor) });   // 원을 누르는 사이 거리가 좁혀지면 첫 철갑이 뚫리기도 함
      else api.show({ key: 'chem-' + step, who: 'B', part: 'body', big: kind === 'melt', c: kind === 'melt' ? C.acid : '#ff9c90', t: kind === 'melt' ? T.melt(Math.round(r.val), Math.round(S.B.armor.body)) : T.bounce(r.armor) });
      step = NEXT[step]; tries = 0;   // 다시 해 보는 횟수는 걸음마다 새로 셈(앞 걸음에서 많이 빗나가면 마지막 '뚫기'를 못 보고 끝남)
    }
  };
})();
