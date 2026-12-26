/* 정식판에서 얻는 높은 등급 부품을 이긴 화면에 보여 주기만 함 (2026-12-27 윤호 "아쉬움이 남아야하는데", 범위 "서울 전체").
   체험판 상자는 3성까지라 여기 여섯 가지는 체험판에서 얻을 수 없음. 전투·뽑기 숫자는 바꾸지 않음.
   그림은 tools/scenes/bake-tease.js가 정식판 모델을 찍은 것. 모델이 바뀌면 다시 찍기.
   지도의 잠긴 부산(world-map.js)과 엔딩 끝 이무기 장면(story-cut.js)도 같은 열쇠 하나로 끔: &off=tease */
import './lab-in-trial.js';
export const TEASE = !!(window.NEW3 && window.NEW3.on('tease'));
/* 스테이지마다 세 가지. 나중 스테이지일수록 높은 등급 */
const SHOW = {
  판2: [['gun-singijeon', '신기전', '3.5성 미사일'], ['legs-bulgom', '불곰', '4성 캐터필러'], ['melee-halberd-cheongryong', '청룡언월도', '4성 근접 무기']],
  판3: [['gun-gumiho', '구미호', '5성 기관포'], ['legs-chukji', '축지', '5성 이족 하체'], ['melee-sword-excalibur', '엑스칼리버', '5성 근접 무기']] };
const src = f => new URL(`./scenes/v3/tease/${f}.webp`, import.meta.url).href;
export const teaseHTML = key => TEASE && SHOW[key] ? `<aside class="tz" aria-label="정식판에서 획득하는 부품"><b>정식판에서 획득</b>${SHOW[key].map(([f, n, g]) => `<figure><img alt="" src="${src(f)}"><figcaption>${n}<small>${g}</small></figcaption></figure>`).join('')}</aside>` : '';
export const TEASE_CSS = `
.tz{display:flex;align-items:stretch;gap:10px;box-sizing:border-box;text-align:left;font-family:'IBM Plex Sans KR',sans-serif;color:#e3ecf4}.tz>b{flex:none;font:400 15px/1.4 'Orbit','IBM Plex Sans KR',sans-serif;color:#f2b134;word-break:keep-all}
.tz figure{flex:1 1 0;min-width:0;margin:0;display:flex;align-items:center;gap:10px;padding:4px 12px 4px 4px;border:1px solid rgba(242,177,52,.38);border-radius:6px;background:linear-gradient(90deg,rgba(242,177,52,.13),rgba(12,20,31,.88) 60%)}
.tz img{flex:none;width:102px;height:68px;object-fit:contain}.tz figcaption{min-width:0;font-size:15px;font-weight:600;line-height:1.3;white-space:nowrap}.tz small{display:block;font-size:12px;font-weight:400;color:#b9cad8}
.rs .tz{margin:16px auto 0;align-items:center;gap:14px}
.sc.end .tz{grid-column:1/-1;align-items:center;gap:14px;margin:-10px 0 14px;padding-bottom:14px;border-bottom:1px solid #2c4a63}
@media (max-width:900px){.tz{flex-wrap:wrap;gap:6px}.tz>b{flex:1 0 100%}.tz figure{flex-direction:column;gap:2px;padding:4px;text-align:center}.tz img{width:66px;height:44px}.tz figcaption{font-size:13px}.tz small{font-size:11px}.sc.end .tz{margin:0;gap:6px}}
@media (max-height:860px){.rs .tz{margin-top:8px}.tz img{width:72px;height:48px}.tz figure{padding-top:1px;padding-bottom:1px}}
@media (max-height:520px) and (orientation:landscape){.sc.end .tz{flex-wrap:nowrap;margin:-6px 0 8px;padding-bottom:6px;gap:8px}.sc.end .tz>b{flex:none;font-size:13px}.sc.end .tz figure{flex-direction:row;gap:6px;padding:0 6px 0 2px;text-align:left}.tz img{width:48px;height:32px}.sc.end .tz small{display:inline;margin-left:6px}
.rs .tz{position:absolute;right:10px;top:8px;width:234px;margin:0;gap:4px;flex-flow:row wrap}.rs .tz>b{flex:1 0 100%;font-size:12px;line-height:1.2;text-align:right}.rs .tz figure{flex-direction:column;gap:0;padding:2px;text-align:center}#b3end .rs:has(.tz) .why{max-width:calc(100% - 500px);box-sizing:border-box}.rs .tz figcaption{font-size:11px;line-height:1.2}.rs .tz small{font-size:10px}}`;
