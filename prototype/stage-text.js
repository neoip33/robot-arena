/* 서울 세 싸움의 이름과 정찰 글을 한 곳에 모음 (2026-12-25 윤호 "이게 뭔말인지 모르겠어", "이해하게 쉽게 바꿔",
   "판2 판3 은 없애고 이번판에 대한 정찰보고", "그냥 스테이지 이름 지어서 스테이지 이름으로 바꿔")
   - 이름을 바꾸려면 STAGE만 고치면 조립 화면·정찰·보급·결과·로비·작전 지도가 모두 따라 바뀜. 코드 안의 열쇠 이름(판1~판3)은 저장 파일에 들어가므로 그대로 둠
   - 글은 처음 하는 사람이 바로 알아듣는 완전한 문장으로. 가운뎃점으로 낱말만 잇지 않음 */
export const STAGE = { 판1: '잿빛 골목', 판2: '끊어진 다리', 판3: '어둑시니의 밤' };
export const eul = s => s + ((s.charCodeAt(s.length - 1) - 44032) % 28 ? '을' : '를');

/* 조립 화면 아래 정찰 보고: 누가 나오는지 → 상태 → 조심할 점. garage.js의 ENEMIES를 바꾸면 여기도 바꿀 것 */
export const BRIEF = window.S2 ? {
  판1: ['상대는 두 다리 로봇 2대와 네 다리 로봇 1대입니다.', '모두 낡아서 몸통 내구도가 80%만 남은 채로 싸움을 시작합니다.', "'순찰 포수'는 대구경 포를 2문 달아서 맞으면 아픕니다. 쏘고 나서 다시 장전할 때를 노리세요."],
  판2: ['상대는 캐터필러 로봇 2대와 네 다리 로봇 1대입니다. 방패와 미사일을 처음 들고 나옵니다.', '몸통 내구도는 60%만 남아 있습니다. 정면 장갑이 두꺼우니 얇은 옆과 뒤를 노리세요.', "'종지기 경비'는 멀리서 쏜 대구경 포도 튕겨 냅니다. 화학 분사기로 장갑을 녹이면 뚫립니다."],
  판3: ["상대는 키가 14m인 보스 '어둑시니' 한 대입니다.", '정면 장갑이 아주 두껍습니다. 화학 분사기로 장갑을 녹인 다음 같은 곳을 쏘세요.', '한 대로는 이기기 어렵습니다. 우리 로봇 세 대가 이어서 싸우며 조금씩 부숴야 합니다.']
} : {
  판1: ['상대는 두 다리 로봇 3대입니다.', '모두 낡아서 몸통 내구도가 60%만 남아 있고, 조준도 서툽니다.', '세 번째 로봇은 짐이 너무 무거워서 느립니다.'],
  판2: ['상대는 캐터필러 로봇 3대입니다. 느리지만 정면 장갑이 두껍습니다.', '장갑이 얇은 옆과 뒤를 노리세요.'],
  판3: ['상대는 로봇 3대이고, 마지막에 보스가 나옵니다.', '보스는 우리 공격을 미리 읽고 막습니다.']
};
export const reportHTML = (k, i, n, bonus) => `<div class="hd"><small>정찰 보고</small><strong>${STAGE[k]}</strong><span class="dots" role="img" aria-label="${n}개 스테이지 가운데 ${i + 1}번째">${Array.from({ length: n }, (_, j) => `<i class="${j < i ? 'done' : j === i ? 'now' : ''}"></i>`).join('')}</span></div>
<button type="button" class="more" aria-expanded="false">상대와 조심할 점 보기</button><div class="tx">${BRIEF[k].map(t => `<p>${t}</p>`).join('')}${bonus ? `<p class="bn">받은 보급: ${bonus}</p>` : ''}</div>`;

/* 넓은 화면은 세 문장을 그대로, 좁은 화면(폰 가로·폭 1180 이하)은 단추를 누르면 위로 펼침 */
export const REPORT_CSS = `
#gScout{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:18px;color:#e3ecf4;word-break:keep-all}
#gScout .hd{flex:none;display:grid;grid-template-columns:auto auto;align-items:center;justify-content:start;column-gap:10px;padding-right:18px;border-right:1px solid #2c4a63}
#gScout small{font-size:12px;color:#ff8a7c}#gScout strong{grid-column:1/-1;grid-row:2;font-size:17px;line-height:1.4;font-weight:700;color:#fff;white-space:nowrap}
#gScout .dots{display:flex;gap:5px}#gScout .dots i{width:7px;height:7px;border-radius:50%;box-sizing:border-box;border:1px solid #5b7389}#gScout .dots .done{background:#5fd39a;border-color:#5fd39a}#gScout .dots .now{background:#f2b134;border-color:#f2b134}
#gScout p{margin:0;font-size:13px;line-height:19px;color:#d3dfe9}#gScout .bn{color:#7fe8ff}#gScout .more{display:none}
@media (min-width:901px) and (max-width:1180px){#gScout .more{display:block;min-height:44px;padding:0 14px;border:1px solid #2c4a63;border-radius:6px;background:none;color:#e3ecf4;font-size:13px}
#gScout .tx{display:none;position:fixed;left:12px;bottom:78px;z-index:31;max-width:560px;padding:12px 16px;border:1px solid #2c4a63;border-left:3px solid #ff6a5a;border-radius:6px;background:rgba(12,20,30,.97)}#gScout.open .tx{display:block}#gScout .tx p{font-size:14px;line-height:1.55}#gScout .tx p+p{margin-top:4px}}
@media (max-width:900px){#gScout{flex-direction:column;align-items:stretch;gap:8px}#gScout .hd{border:0;padding:0}#gScout p+p{margin-top:3px}}`;
