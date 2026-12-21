# 전투 대사 컷인 대본 (BARKS)

작성: 2026-12-20. 상태: **[제안]** 대사 내용. 쓰는 곳: 3D 전투의 대사 컷인(정비감독 얼굴 + 한마디). 개발 3단계에서 연결.
세계관: **회수전**(AI 보수에게 점령당한 지구, 2026-12-20 확정). 기준: `docs/STORY.md`(인물·성격), `docs/SPEC.md`(컷인 얼굴은 양쪽 정비감독), `docs/RELEASE.md`(첫 발매 한국어+영어). 목소리는 첫 발매에서 빼므로(`docs/SOUND.md` 2-13) 글자만 나온다.

---

## 1. 나오는 규칙 [제안]

**누가 말하나**
- 일을 **일으킨 쪽** 감독이 말한다(내가 관통시키면 내 감독, 상대가 관통시키면 상대 감독).
- 당한 쪽은 30% 확률로 0.4초 뒤 **반응** 한 줄을 작게 덧붙인다(화면에 둘이 동시에 1줄씩).
- 플레이어 쪽 감독은 **솔**. 훈련소 1~7판과 결승, 그리고 평소 15% 확률로 솔 대신 **옥 할매**(옆자리)가 말한다.
- 상대 쪽은 그 경기의 감독(마루, 세라, 도담, 배신자 감독 보스). 양산형·정예·보수 지휘기는 사람 얼굴 대신 **주황 정돈 문양 + 기계 글자**(8장). 대인전 상대는 배신자 감독(9장).

**얼마나 자주**
- 컷인 하나는 1.5초(배속이면 배속만큼 짧게, 최소 0.8초). 한국어 18자, 영어 40자 안쪽.
- 같은 인물 다시 말하기까지 6초, 화면 전체는 3초 쉼. 그 사이에 생긴 일은 우선순위가 높은 것만 남기고 버린다.
- 자주 생기는 상황은 확률로 거른다: 큰 관통 35%, 약점 명중 60%, 부위 파괴 80%, 나머지는 100%.
- 우선순위(높은 것 먼저): 승리·전멸 > 궁극기 > 기체 파괴 > 부위 파괴 > 약점 명중 > 큰 관통 > 교체 > 라운드 시작.
- 궁극기 연출 중에는 다른 컷인을 띄우지 않는다. 궁극기 컷인 자체가 이 대사를 쓴다(양쪽 감독 얼굴, 쓴 쪽이 크게).

**질리지 않게**
- 상황마다 대사 묶음을 섞어서 하나씩 꺼내고, 다 쓰기 전에는 같은 줄이 다시 나오지 않는다(섞은 주머니 방식). 새로 섞을 때 직전 2줄은 맨 뒤로.
- 같은 경기에서 같은 줄은 한 번만.
- 설정: 대사 컷인 켜기 / 중요한 것만(궁극기·기체 파괴·승패) / 끄기.

**번역 원칙**
- 이름·부품명 같은 끼워 넣는 칸은 쓰지 않는다(한국어 조사 문제, 번역 문제를 없앰).
- 말장난과 지역 사투리 흉내는 넣지 않는다. 영어는 직역보다 같은 감정이 나는 짧은 말로.
- 나라 보스는 말투 흉내나 외국어 단어 섞기로 개성을 주지 않고, 장인의 생각으로만 준다(STORY.md 3장 원칙).

**대사 번호** `인물.상황.번호` (예: `maru.weak_hit.3`). 개발은 이 번호로 불러오고, 문구는 나중에 `config/barks.ko.json`, `barks.en.json`으로 옮긴다.

| 상황 번호 | 상황 | 누가 |
|---|---|---|
| `round_start` | 라운드 시작 | 양쪽 |
| `swap` | 정비에서 교체해 새 기체가 나옴 | 교체한 쪽 |
| `big_pen` | 큰 관통(한 방 피해가 기체 내구도의 15% 이상) | 맞힌 쪽 |
| `weak_hit` | 약점 게이지가 차서 약점 발동 | 맞힌 쪽 |
| `part_break` | 부위 파괴(하체·무기·머리·바디 중 하나 내구도 0) | 부순 쪽 |
| `ultimate` | 궁극기 발동 | 쓴 쪽 |
| `robot_down` | 상대 기체 하나 파괴 | 부순 쪽 |
| `wipe` | 내 3대 전멸 (경기 패배) | 진 쪽 |
| `win` | 경기 승리 | 이긴 쪽 |
| `react_hit` | 큰 관통·약점·부위 파괴를 당함 | 당한 쪽(30%) |
| `react_down` | 내 기체 하나를 잃음 | 당한 쪽(100%) |

---

## 2. 솔 (Sol) — 주인공 감독

밝고 직진. 반말. 기체를 동료처럼 부른다. 지면 분해도 금방 다시 일어선다.

| 번호 | 한국어 | English |
|---|---|---|
| sol.round_start.1 | 나사 조임 끝! 연습대로 간다! | Bolts tight! Let's run it like practice! |
| sol.round_start.2 | 이번 판은 이 조립으로 간다. | We're running this build this round. |
| sol.round_start.3 | 유압 확인 끝! 뛰어! | Hydraulics checked! Move! |
| sol.round_start.4 | 별보다 조립이다. 보여 주자. | Build beats stars. Let's show them. |
| sol.round_start.5 | 차분히. 장전 틈을 노려라. | Steady. Wait for the reload gap. |
| sol.swap.1 | 교대! 예비 기체 들어간다! | Switching! Backup's going in! |
| sol.swap.2 | 상성 맞다. 이 기체로 간다. | Matchup's right. This build goes in. |
| sol.swap.3 | 쉬어. 다음 놈은 손봐 뒀어. | Rest up. I already tuned the next one. |
| sol.swap.4 | 새 다리로 판을 흔들어 보자! | Fresh legs. Let's shake things up! |
| sol.big_pen.1 | 관통! 장판 한 겹 꿰뚫었어! | Penetration! Went clean through a plate! |
| sol.big_pen.2 | 관통! 내가 노린 각도야! | Through! That's the angle I picked. |
| sol.big_pen.3 | 그 각도, 완벽해! | Perfect angle! |
| sol.big_pen.4 | 관통력 예측대로야! | Penetration right on my numbers! |
| sol.weak_hit.1 | 약점 게이지 찼다! 쏴! | Weak-point gauge is full! Fire! |
| sol.weak_hit.2 | 측면 장갑 얇다! 옆을 쏴! | Side armor's thin! Hit the flank! |
| sol.weak_hit.3 | 재장전 전에 밀어붙여! | Push before it reloads! |
| sol.weak_hit.4 | 할매 말한 급소, 저기다! | The weak spot Granny told me about! |
| sol.part_break.1 | 부품 분리 성공! 하나 떨어졌다! | Part off! One piece down! |
| sol.part_break.2 | 용접부 끊겼다! 다음 부위로! | Weld seam snapped! On to the next part! |
| sol.part_break.3 | 포신 나갔다! 사격 불가야! | Barrel's gone! They can't shoot! |
| sol.part_break.4 | 좋아. 분해 계획대로다. | Good. Teardown's going to plan. |
| sol.ultimate.1 | 과부하! 모든 무기 일제 사격! | Overload! All weapons, full volley! |
| sol.ultimate.2 | 장전 완료! 최대 출력으로! | Loaded! Give it maximum output! |
| sol.ultimate.3 | 볼트까지 조여! 끝낸다! | Torque it all down! We finish this! |
| sol.ultimate.4 | 고물상 조립술, 보여 줄게! | Junkyard builds can do this too! |
| sol.robot_down.1 | 하나 정지! 다음 표적! | One halted! Next target! |
| sol.robot_down.2 | 다음! 재장전해! | Next! Reload! |
| sol.robot_down.3 | 이제 3대 대 2대다! 밀어라! | Three against two now! Push! |
| sol.robot_down.4 | 잘했어! 기름칠 해 줄게! | Nice work! Oil's on me tonight! |
| sol.wipe.1 | …졌다. 파손 부위부터 기록해. | …We lost. Log every damaged part first. |
| sol.wipe.2 | 다시 조립해서 올게. | I'll rebuild and come back. |
| sol.wipe.3 | 미안해. 내가 다 고쳐 줄게. | Sorry, team. I'll fix every one of you. |
| sol.wipe.4 | 장갑이 얇았다. 다시 조립. | Armor was too thin. Rebuilding. |
| sol.win.1 | 이겼다! 조립 성공이야! | We won! That build worked! |
| sol.win.2 | 봤지? 우리 조립이 통했어! | See that? Our build did it! |
| sol.win.3 | 전광판에 우리 이름 뜬다! | Our name's going up on the big screen! |
| sol.win.4 | 다들 고생했어. 오늘은 기름칠! | Great job, everyone. Fresh oil tonight! |
| sol.react_hit.1 | 윽, 장갑 관통당했어…! | Ugh, they punched through the armor…! |
| sol.react_hit.2 | 괜찮아! 유압 잃지 마! | Easy! Don't lose pressure! |
| sol.react_hit.3 | 약점 자리를 노렸어?! | They aimed for the weak spot?! |
| sol.react_down.1 | 안 돼…! 격납고에서 쉬어. | No…! Rest in the hangar. |
| sol.react_down.2 | 네 몫까지 싸울게. | We'll fight for you too. |
| sol.react_down.3 | 아직 예비 부품 남았어! | We still have spare parts! |

## 3. 옥 할매 (Granny Ok) — 스승, 솔의 옆자리

짧고 투박하다. 칭찬은 아끼고 핵심만 짚는다. 30년 전 우승 감독의 여유.

| 번호 | 한국어 | English |
|---|---|---|
| ok.round_start.1 | 서두르지 마라. 상대부터 봐. | Don't rush. Watch them first. |
| ok.round_start.2 | 기계는 거짓말 안 한다. 믿어라. | Machines don't lie. Trust it. |
| ok.round_start.3 | 한 번만 말하면 된다. 제때. | Say it once. At the right time. |
| ok.swap.1 | 잘 바꿨다. | Good switch. |
| ok.swap.2 | 상성을 봤구먼. | You checked the matchup. Good. |
| ok.swap.3 | 쉬게 하는 것도 감독 일이다. | Resting them is part of the job. |
| ok.big_pen.1 | 그렇지. | That's it. |
| ok.big_pen.2 | 두꺼운 놈은 그렇게 뚫는 거다. | That's how you crack thick armor. |
| ok.big_pen.3 | 흠, 각이 좋았다. | Hm. Good angle. |
| ok.weak_hit.1 | 옆을 잡았으면 놓지 마라. | Got their flank? Don't let go. |
| ok.weak_hit.2 | 약한 데는 숨겨도 티가 나는 법이다. | Weak spots always show. |
| ok.weak_hit.3 | 거기다. 계속. | There. Keep at it. |
| ok.part_break.1 | 다리를 잃으면 그냥 과녁이지. | No legs, just a target. |
| ok.part_break.2 | 무기 없는 로봇은 무섭지 않아. | A bot without weapons isn't scary. |
| ok.part_break.3 | 하나씩 벗겨 내라. | Peel them one piece at a time. |
| ok.ultimate.1 | 지금이다. 끝내라. | Now. Finish it. |
| ok.ultimate.2 | 아껴 둔 보람이 있구먼. | Worth the wait. |
| ok.ultimate.3 | 이 맛에 감독 한다. | This is why we do it. |
| ok.robot_down.1 | 하나. | One. |
| ok.robot_down.2 | 들뜨지 마라. 아직 남았다. | Don't get cocky. More to go. |
| ok.robot_down.3 | 깔끔했다. | Clean work. |
| ok.wipe.1 | 카드 봐라. 고치고 다시. | Read the cards. Fix it. Again. |
| ok.wipe.2 | 지는 날도 있다. 왜 졌는지만 알면 된다. | Some days you lose. Just know why. |
| ok.wipe.3 | 별 탓 하지 마라. 조합 탓이다. | Don't blame the stars. Blame the build. |
| ok.win.1 | …제법이구나. | …Not bad. |
| ok.win.2 | 오늘은 내가 국수 산다. | Noodles are on me tonight. |
| ok.win.3 | 30년 전 생각이 나는구먼. | Takes me back thirty years. |
| ok.react_hit.1 | 고칠 데가 하나 늘었구먼. | One more thing to fix. |
| ok.react_hit.2 | 정면을 돌려라. | Turn the front to them. |
| ok.react_down.1 | 괜찮다. 남은 둘로 해. | It's fine. Win with the other two. |
| ok.react_down.2 | 저 녀석은 내가 고쳐 놓마. | I'll patch that one up. |

## 4. 마루 (Maru) — 악역, 최종 보스

약 올리는 맛이 핵심. 돈과 별 자랑, 솔을 "고물상", 솔의 기체를 "고철"이라 부른다. 지면 남 탓. 단, 욕설·외모 비하·잔인한 말은 쓰지 않는다.

| 번호 | 한국어 | English |
|---|---|---|
| maru.round_start.1 | 고철끼리 모여서 뭐 하려고? | A pile of scrap. What's the plan? |
| maru.round_start.2 | 이 판 끝나면 그 고철도 보수님께 수거시켜 줄게. | After this, I'll haul your scrap away too. |
| maru.round_start.3 | 별 몇 개짜리야, 그거? 안 세도 되겠다. | How many stars is that? Don't bother counting. |
| maru.round_start.4 | 빨리 끝내자. 나 약속 있거든. | Make it quick. I have plans. |
| maru.round_start.5 | 구경값은 내가 낼게, 고물상. | Admission's on me, junkyard. |
| maru.swap.1 | 하나 더 꺼내 줄게. 비싼 걸로. | Here's another one. The expensive kind. |
| maru.swap.2 | 질릴 때까지 갈아 끼워 줄게. | I'll keep swapping till you're sick of it. |
| maru.swap.3 | 이건 네 고물상 통째보다 비싸. | This one costs more than your whole junkyard. |
| maru.swap.4 | 아직 몸풀기였어. | That was just a warm-up. |
| maru.big_pen.1 | 아, 뚫렸네? 원래 그렇게 얇았어? | Oh, punched through? Was it always that thin? |
| maru.big_pen.2 | 이게 5성 관통력이야. 처음 보지? | That's five-star penetration. First time? |
| maru.big_pen.3 | 장갑을 종이로 만들었구나. | Did you build that armor out of paper? |
| maru.big_pen.4 | 아프지? 돈 맛이야. | Hurts, right? That's what money tastes like. |
| maru.weak_hit.1 | 뒤통수가 다 보여, 고물상. | I can see right behind you, junkyard. |
| maru.weak_hit.2 | 약점 위치, 친절하게 표시해 놨더라. | Thanks for labeling your weak spots. |
| maru.weak_hit.3 | 거기 맞으면 아프다고 할매가 안 알려 줬어? | Granny never told you that spot hurts? |
| maru.weak_hit.4 | 하하, 휘청거리는 거 봐. | Ha! Look at it wobble. |
| maru.part_break.1 | 부품 하나 떨어졌다. 주워 가. 고물상이잖아. | Dropped a part. Pick it up. You run a junkyard. |
| maru.part_break.2 | 다리 없이도 뛰어 봐. | Go on, run without legs. |
| maru.part_break.3 | 무기가 없네? 박치기라도 해 봐. | No weapon? Try a headbutt. |
| maru.part_break.4 | 머리가 나갔구나. 주인 닮아서. | Lost its head. Just like its owner. |
| maru.ultimate.1 | 이게 진짜 돈 쓴 맛이다! | This is what real money buys! |
| maru.ultimate.2 | 엎드려, 고물상! | Get down, junkyard! |
| maru.ultimate.3 | 별 다섯 개의 차이를 보여 주지! | Let me show you what five stars means! |
| maru.ultimate.4 | 전광판 봐! 내 이름만 뜰 거야! | Watch the big screen! Only my name goes up! |
| maru.robot_down.1 | 하나 치웠다. 고철 수거 완료. | One down. Scrap collected. |
| maru.robot_down.2 | 남은 것도 금방 따라갈 거야. | The rest will follow soon. |
| maru.robot_down.3 | 고칠 돈은 있어? | Got the cash to fix that? |
| maru.robot_down.4 | 원래 그 정도였잖아. | That's all it ever was. |
| maru.wipe.1 | …운이야. 이번 한 번뿐이야. | …Luck. Just this once. |
| maru.wipe.2 | 부품 탓이야. 당장 다 바꿔! | It's the parts. Replace them all! |
| maru.wipe.3 | 기억해 둬, 고물상. 다음엔 안 봐줘. | Remember this, junkyard. No mercy next time. |
| maru.wipe.4 | 이건… 경기장이 이상한 거야! | This… this arena is rigged! |
| maru.win.1 | 별이 다야. 돈도 다고. | Stars are everything. So is money. |
| maru.win.2 | 고물상은 고물상답게 살아. | Stick to the junkyard where you belong. |
| maru.win.3 | 다음엔 좀 덜 지루하게 해 봐. | Try to be less boring next time. |
| maru.win.4 | 전광판에 내 이름, 잘 보이지? | Can you see my name up there? |
| maru.react_hit.1 | 쳇, 긁혔잖아! 그거 얼마짜린 줄 알아?! | Tch, a scratch! Know what that cost?! |
| maru.react_hit.2 | 요행이야. | Pure fluke. |
| maru.react_hit.3 | 감히 내 기체에?! | You dare touch my machine?! |
| maru.react_down.1 | 괜찮아. 하나 더 사면 돼. | Whatever. I'll just buy another. |
| maru.react_down.2 | 그거 정비사 누구야? 잘라! | Who tuned that one? They're fired! |
| maru.react_down.3 | …웃지 마, 고물상. | …Stop smiling, junkyard. |

**결승 전용 (보수 문양의 옥룡이 나올 때)**

| 번호 | 한국어 | English |
|---|---|---|
| maru.final_okryong.1 | 알아보겠어? 보수님이 다 배우셨어. 이제 이건 우리 거야. | Recognize it? MEND learned it all. It's ours now. |
| maru.final_okryong.2 | 네 할매 기체로 널 부숴 주지. | I'll crush you with Granny's own machine. |
| maru.final_okryong.3 | 고물상에 두기엔 아까웠다니까. | Too good for a junkyard. I told you. |
| sol.final_okryong.1 | 옥룡…! 돌려받으러 왔어! | Okryong…! I came to take it back! |
| ok.final_okryong.1 | …오랜만이구나, 옥룡. 금방 데려가마. | …Long time, Okryong. I'll bring you home. |

## 5. 세라 (Sera) — 저항군 본대 감독, 회색 인물

저항군 본대 노 사인의 감독. 차분하고 짧은 말투. 상대를 얕보지 않고 평가한다. 3막에서 마루에게 속아 솔을 막아서는 한 판(보스)에 쓴다. 악당 말투는 쓰지 않는다.

| 번호 | 한국어 | English |
|---|---|---|
| sera.round_start.1 | 시작하죠. | Let's begin. |
| sera.round_start.2 | 전광판은 필요 없어요. 결과만 남으면 돼요. | No billboards needed. Only results. |
| sera.round_start.3 | 어떻게 짰는지 보여 주세요. | Show me what you built. |
| sera.swap.1 | 상성대로. | By the matchup. |
| sera.swap.2 | 이쪽이 맞아요. | This one fits. |
| sera.swap.3 | 계산 끝났어요. | Calculation done. |
| sera.big_pen.1 | 예상한 각도예요. | The angle I expected. |
| sera.big_pen.2 | 장갑이 한 칸 모자랐네요. | One layer short on armor. |
| sera.big_pen.3 | 정확해요. | Precise. |
| sera.weak_hit.1 | 몸통이 늦게 돌았어요. | The torso turned too late. |
| sera.weak_hit.2 | 거기가 비어 있었죠. | That spot was open. |
| sera.weak_hit.3 | 약점은 숨긴다고 사라지지 않아요. | Hiding a weakness doesn't remove it. |
| sera.part_break.1 | 하나 정리. | One part cleared. |
| sera.part_break.2 | 이제 선택지가 줄었네요. | Fewer options for you now. |
| sera.part_break.3 | 수리할지, 바꿀지. 고민되겠죠. | Repair or switch. Tough call. |
| sera.ultimate.1 | 지금이 정답이에요. | Now is the answer. |
| sera.ultimate.2 | 마무리합니다. | Closing it out. |
| sera.ultimate.3 | 타이밍은 한 번뿐이에요. | You only get one timing. |
| sera.robot_down.1 | 하나. 계획대로. | One. As planned. |
| sera.robot_down.2 | 나쁘지 않은 기체였어요. | Not a bad machine. |
| sera.robot_down.3 | 다음. | Next. |
| sera.wipe.1 | …제 계산이 틀렸네요. | …My math was wrong. |
| sera.wipe.2 | 좋은 감독이네요. 누가 가르쳤는지 알 것 같아요. | Good director. I think I know who taught you. |
| sera.wipe.3 | 인정할게요. | I'll admit it. |
| sera.win.1 | 다시 조립해 오세요. 기다릴게요. | Rebuild and come back. I'll wait. |
| sera.win.2 | 별이 아니라 판단에서 졌어요. | You lost on judgment, not stars. |
| sera.win.3 | 오늘은 여기까지. | That's all for today. |
| sera.react_hit.1 | 흥미롭네요. | Interesting. |
| sera.react_hit.2 | 그걸 노렸어요? | You went for that? |
| sera.react_down.1 | 괜찮아요. 아직 둘 남았어요. | Fine. Two left. |
| sera.react_down.2 | 계산을 고칠게요. | I'll adjust the math. |

## 6. 도담 (Dodam) — 마루의 후배 배신자 감독 (체험판 3판)

성실한 존댓말. 마루를 "마루 형"이라 부르며 동경한다. 얄밉기보다 열심히인 상대.

| 번호 | 한국어 | English |
|---|---|---|
| dodam.round_start.1 | 마루 형이 보고 있어요. 대충 안 해요. | Maru's watching. I won't slack off. |
| dodam.round_start.2 | 오늘은 제가 이길 거예요! | I'm winning today! |
| dodam.swap.1 | 형한테 배운 대로! | Just like Maru taught me! |
| dodam.swap.2 | 다음은 이 아이예요! | This one's next! |
| dodam.big_pen.1 | 됐다! 들어갔어요! | Yes! It went in! |
| dodam.big_pen.2 | 형 기체는 역시 세요! | Maru's machine really is strong! |
| dodam.weak_hit.1 | 거기 약하죠? 연습했어요! | That spot's weak, right? I practiced! |
| dodam.part_break.1 | 하나 부쉈어요! | Broke one! |
| dodam.ultimate.1 | 이거 형이 쓰는 거 보고 따라 한 거예요! | I learned this from watching Maru! |
| dodam.ultimate.2 | 받아 보세요! | Take this! |
| dodam.robot_down.1 | 하나 이겼어요! | Got one! |
| dodam.wipe.1 | 형한테 혼나겠다…. | Maru's going to be so mad…. |
| dodam.wipe.2 | 다음엔 꼭 이길 거예요. | I'll definitely win next time. |
| dodam.win.1 | 형! 봤어요?! | Maru! Did you see?! |
| dodam.win.2 | 별 차이는 못 이겨요. 형이 그랬어요. | Stars always win. Maru said so. |
| dodam.react_hit.1 | 앗, 형 기체가…! | Ah, Maru's machine…! |
| dodam.react_down.1 | 괜찮아요, 아직 있어요! | It's okay, I've got more! |

## 7. 도시 보스: 배신자 감독

도시 보스 중 사람(배신자 감독)만 여기에 둔다. 보수 직속 보스(베르겐, 도쿄, 베이징)는 8장. 성격과 배신 이유는 STORY.md 4장, 도시와 금기 지휘기는 docs/CITIES.md.

| 번호 | 한국어 | English |
|---|---|---|
| bangul.round_start.1 | 잡을 수 있으면 잡아 봐! | Catch me if you can! |
| bangul.weak_hit.1 | 옆이 비었네, 헤헤. | Side's open, hehe. |
| bangul.ultimate.1 | 놀이는 끝! 진짜 간다! | Playtime's over! Here I come! |
| bangul.win.1 | 너무 느려, 너무 느려! | Too slow, too slow! |
| bangul.wipe.1 | 쳇, 발을 묶을 줄이야! | Tch, you pinned my feet! |
| sawol.round_start.1 | 거리는 우리가 정한다. | We decide the distance. |
| sawol.big_pen.1 | 사거리 안이다. | You're in range. |
| sawol.ultimate.1 | 일제 사격, 준비. 쏴. | Full volley. Ready. Fire. |
| sawol.win.1 | 다가오지 못하면 이길 수 없다. | Can't close in, can't win. |
| sawol.wipe.1 | 측면을 내주다니. 내 실수다. | I gave up the flank. My mistake. |
| vera.round_start.1 | 한 발이면 된다. | One shot is enough. |
| vera.big_pen.1 | 장갑이 무슨 소용이지. | What good is armor? |
| vera.ultimate.1 | 장전 끝. | Loaded. |
| vera.win.1 | 무거운 건 이유가 있다. | Heavy for a reason. |
| vera.wipe.1 | 장전하는 틈을 봤군. 좋은 눈이다. | You saw the reload gap. Good eye. |
| lupita.round_start.1 | 천천히 녹여 줄게. | I'll melt you down nice and slow. |
| lupita.weak_hit.1 | 이제 장갑이 얇아졌지? | Armor's getting thin, isn't it? |
| lupita.ultimate.1 | 한꺼번에 터뜨린다! | Let it all burst at once! |
| lupita.win.1 | 조금씩, 조금씩. 그게 비결이야! | Little by little. That's the secret! |
| lupita.wipe.1 | 교체로 끊어 내다니! 머리 좋네! | You broke it off with swaps! Clever! |
| hank.round_start.1 | 자자, 쇼 타임이다! 탄은 넉넉하게 챙겼지! | Showtime, folks! Brought plenty of ammo! |
| hank.big_pen.1 | 쏟아붓는 게 최고야! | More bullets, more fun! |
| hank.ultimate.1 | 마지막 탄창까지 다 간다! | Every last mag! |
| hank.win.1 | 박수! 박수! 오늘의 주인공은 나야! | Applause! Today's star is me! |
| hank.wipe.1 | 이런, 다 튕겨 냈어? 장갑 좋네! | Whoa, bounced it all? Nice armor! |
| nadia.round_start.1 | 당신 무기 구조, 흥미롭네요. | Your weapon layout is fascinating. |
| nadia.part_break.1 | 예상대로, 무기부터 무너졌어요. | As predicted, the weapon went first. |
| nadia.ultimate.1 | 분석 끝났어요. | Analysis complete. |
| nadia.win.1 | 무기가 없으면 아무것도 못 하죠. | Without weapons, you can't do a thing. |
| nadia.wipe.1 | 무기를 여러 개 달다니. 기록해 둘게요. | Multiple weapons. I'll note that down. |
| nikos.round_start.1 | 어디 있는지 찾을 수 있겠나? | Can you even find me? |
| nikos.big_pen.1 | 보이지 않는 탄은 피할 수 없지. | Can't dodge what you can't see. |
| nikos.ultimate.1 | 이 늙은이도 한 방은 있다네. | This old man still has one shot in him. |
| nikos.win.1 | 서두르는 젊은이는 늘 먼저 보이지. | The young and hasty always show themselves first. |
| nikos.wipe.1 | 허허, 나를 찾아냈구먼. 훌륭해. | Heh, you found me. Splendid. |


## 8. 보수 (MEND): 양산형 · 정예 · 지휘기

얼굴 대신 주황 정돈 문양, 고정폭 기계 글자. 감정이 없고 정중하다. 사람을 "원인", 싸움을 "정돈"이라 부른다. 같은 줄을 여러 기체가 써도 어색하지 않게 짧게.

| 번호 | 한국어 | English |
|---|---|---|
| mend.round_start.1 | 작업 구역 확보. 정돈을 시작합니다. | Work zone secured. Sorting begins. |
| mend.round_start.2 | 미등록 기체 확인. | Unregistered machine detected. |
| mend.round_start.3 | 한 구역, 한 기체. 규정을 지켜 주십시오. | One zone, one machine. Please observe the rules. |
| mend.swap.1 | 교대 완료. | Changeover complete. |
| mend.swap.2 | 다음 작업 기체 투입. | Deploying next work unit. |
| mend.big_pen.1 | 손상 확인. 계속합니다. | Damage confirmed. Continuing. |
| mend.weak_hit.1 | 취약부 확인. | Weak point located. |
| mend.part_break.1 | 부품 분리 완료. | Part detached. |
| mend.part_break.2 | 회수 대상 추가. | Added to collection list. |
| mend.ultimate.1 | 안전 제한 해제. 과부하 작업. | Safety limits off. Overload operation. |
| mend.ultimate.2 | 일괄 정돈. | Bulk sorting. |
| mend.robot_down.1 | 미등록 기체 1, 정지. | Unregistered machine: 1, halted. |
| mend.robot_down.2 | 회수합니다. | Collecting. |
| mend.wipe.1 | 구역 통제 상실. 원인을 기록합니다. | Zone control lost. Logging cause. |
| mend.wipe.2 | 대응 기체를 학습합니다. | Learning countermeasures. |
| mend.win.1 | 구역 정돈 완료. 원인을 이동시킵니다. | Zone sorted. Relocating cause. |
| mend.win.2 | 정상 상태로 돌아갑니다. | Returning to normal state. |
| mend.react_hit.1 | 경미한 손상. | Minor damage. |
| mend.react_down.1 | 작업 기체 손실. 보충합니다. | Work unit lost. Replenishing. |

**보수 직속 금기 지휘기 전용** (일반 양산기보다 한 줄씩 더, 도시 이름을 말한다. dock=베르겐 드라우그, cross=도쿄 가마이타치, wall=베이징 강시)

| 번호 | 한국어 | English |
|---|---|---|
| taboo.ultimate.1 | 금기 표지를 투영합니다. 이 구역에서 물러나십시오. | Projecting taboo sign. Withdraw from this zone. |
| taboo.wipe.1 | 표지 효과 없음. …사람은 이 이야기를 두려워하지 않습니까. | Sign ineffective. …Do humans not fear this story? |

(위 두 줄은 감독이 있는 도시에서도 금기 지휘기가 궁극기를 쓰거나 쓰러질 때 기계 글자로 함께 뜬다.)

| 번호 | 한국어 | English |
|---|---|---|
| dock.round_start.1 | 베르겐 부두 관리자입니다. 부두는 정돈되어 있습니다. | Bergen Wharf manager. The wharf is in order. |
| dock.react_hit.1 | 장갑 이상 없음. | Armor unaffected. |
| dock.wipe.1 | 부두 통제를 반환합니다. …원인 분석 불가. | Returning wharf control. …Cause unknown. |
| cross.round_start.1 | 교차로 관리자입니다. 세 기체가 하나로 움직입니다. | Junction manager. Three units move as one. |
| cross.weak_hit.1 | 측면. | Flank. |
| cross.wipe.1 | 연계가 끊겼습니다. 기록합니다. | Link broken. Logging. |
| wall.round_start.1 | 베이징 성벽 관리자입니다. 시간은 충분합니다. | Beijing Wall manager. There is ample time. |
| wall.react_hit.1 | 허용 범위. | Within tolerance. |
| wall.wipe.1 | 장갑 손실 누적. 사람의 지속성을… 재계산합니다. | Cumulative armor loss. Recalculating human persistence…. |

## 9. 배신자 감독 (대인전 상대 · 이름 없는 협력 감독)

대인전에서 다른 플레이어의 편성이 배신자 감독의 기체로 나올 때 쓴다. 얼굴은 배신자 감독 초상 6종 중 하나를 무작위로. 보수에게 받은 특권을 자랑하고, 저항군을 "무허가"라고 부른다. 마루보다 덜 독하게.

| 번호 | 한국어 | English |
|---|---|---|
| traitor.round_start.1 | 무허가 감독이네. 출입증은 있어? | An unlicensed director. Got a pass? |
| traitor.round_start.2 | 보수 밑에서 사는 게 그렇게 나빠? | Is life under MEND really that bad? |
| traitor.round_start.3 | 이기면 도시 출입권 하나 더 받거든. 미안. | A win gets me another city pass. Sorry. |
| traitor.swap.1 | 이건 보수가 준 기체야. | This one's from MEND. |
| traitor.big_pen.1 | 회수 부품으론 한계가 있지. | Salvage only gets you so far. |
| traitor.weak_hit.1 | 저항군 기체는 약점이 다 똑같네. | Resistance bots all share the same weak spots. |
| traitor.ultimate.1 | 보수가 허락한 출력이야! | MEND-approved output! |
| traitor.robot_down.1 | 하나 정돈. | One sorted. |
| traitor.wipe.1 | …보수한테 뭐라고 하지. | …What do I tell MEND? |
| traitor.wipe.2 | 다음엔 더 좋은 부품 받아 올 거야. | I'll get better parts next time. |
| traitor.win.1 | 봤지? 협력하는 게 이기는 거야. | See? Cooperating is winning. |
| traitor.win.2 | 정돈 구역으로 잘 돌아가. | Enjoy the sorting zone. |
| traitor.react_hit.1 | 이거 수리비 보수가 내 주나…? | Will MEND cover this repair…? |
| traitor.react_down.1 | 괜찮아, 보충받으면 돼. | It's fine, they'll send another. |

---

## 10. 개발 메모
- 상대 쪽 감독 대사가 없는 상황(예: 방울의 `swap`)은 그냥 띄우지 않는다. 그 자리를 효과음으로 채운다.
- 나라 보스 대사를 더 늘리려면 같은 표에 번호만 이어 붙인다(`bangul.round_start.2` …).
- 체험판 장면 대본(SCRIPT-TRIAL.md)이 나오는 동안 일반 컷인은 끈다.
- 영어 문장은 원어민 검수를 한 번 거친다(출시 전 할 일).
