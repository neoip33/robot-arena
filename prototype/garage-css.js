/* 조립 화면의 바탕 모양 값(1탄부터 같이 씀). 체험판의 모양은 garage-slice.js SLICE_CSS, 3탄만의 값은 s3-garage.css */
export const BASE_CSS = `
body.demo>header,body.demo>main,body.demo #battle{display:none!important}
#gOff{position:fixed;left:0;top:0;z-index:31;display:none;pointer-events:none;padding:7px 12px;border:1px solid #7fe8ff;border-radius:6px;background:rgba(8,16,26,.94);color:#dff6ff;font-size:13px;text-align:center;white-space:nowrap}
#gOff.on{display:block} #gOff.off{border-color:#f2b134;color:#ffd27a} #gOff.no{border-color:#e5533d;color:#ffb3a6} #gOff img{display:none;width:84px;height:84px;margin:0 auto 4px} #gOff.far img{display:block}
body.gOffOn #gSideBox{outline:2px dashed #f2b134;outline-offset:-3px}
#garage{position:fixed;inset:0;display:grid;grid-template-rows:auto 1fr auto;background:#0a1422;color:#e6f0f8;font:14px/1.5 'IBM Plex Sans KR',sans-serif;
 background-image:linear-gradient(rgba(95,224,208,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(95,224,208,.04) 1px,transparent 1px);background-size:48px 48px}
#garage button{font:inherit;color:inherit;cursor:pointer}
.g-top{display:flex;align-items:center;gap:14px;padding:10px 18px;border-bottom:1px solid #22384f}
.g-top h1{margin:0;font:400 20px 'Orbit',sans-serif;letter-spacing:2px}.g-top h1 b{color:#f2b134;font-weight:400}
.g-top .tabs{display:flex;gap:6px;margin-left:12px}
.g-top .tabs button{min-height:40px;padding:0 14px;border:1px solid #2f4b66;border-radius:4px;background:rgba(14,27,44,.8)}
.g-top .tabs button.on{border-color:#f2b134;color:#f2b134}.g-top .tabs small{display:block;font-size:11px;color:#8ea6ba;line-height:1.1}
.g-top .home{margin-left:auto;min-height:40px;padding:0 14px;border:1px solid #2f4b66;border-radius:4px;background:none}
.g-body{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(360px,1fr);min-height:0}
.g-view{position:relative;min-height:0;border-right:1px solid #22384f}
.g-view canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab}
.g-name{position:absolute;left:18px;right:120px;top:14px;font:400 15px 'Orbit',sans-serif;color:#5fe0d0;letter-spacing:1px;pointer-events:none}
.g-stats{position:absolute;left:14px;right:14px;bottom:12px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;pointer-events:none}
.g-stats div{background:rgba(10,20,34,.86);border:1px solid #22384f;border-radius:4px;padding:6px 8px}
.g-stats b{display:block;font:500 16px 'Orbit','IBM Plex Sans KR',sans-serif;color:#eef6fc}.g-stats small{color:#8ea6ba;font-size:11px}
.g-stats .bad b{color:#ff6a5a}
.g-side{display:grid;grid-template-rows:auto auto 1fr;min-height:0}
.g-ptabs{display:flex;gap:0;border-bottom:1px solid #22384f}
.g-ptabs button{flex:1;min-height:44px;border:0;border-bottom:2px solid transparent;background:none;color:#8ea6ba;font-weight:500}
.g-ptabs button.on{color:#f2b134;border-bottom-color:#f2b134}
.g-equip{padding:8px 14px;border-bottom:1px solid #22384f;display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:52px}
.g-equip .cur{display:flex;align-items:center;gap:6px;border:1px solid #2f4b66;border-radius:4px;padding:3px 4px 3px 10px;background:rgba(14,27,44,.8)}
.g-equip .cur b{font-weight:500}.g-equip .cur small{color:#8ea6ba}
.g-equip .cur button{min-height:32px;min-width:32px;border:1px solid #2f4b66;border-radius:3px;background:none;font-size:12px;padding:0 6px}
.g-equip .cur button.on{border-color:#5fe0d0;color:#5fe0d0}
.g-equip .g-hint{color:#8ea6ba;font-size:12px}#gFireN b{color:#e3ecf4}
.g-list{overflow:auto;padding:12px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;align-content:start}
.g-card{display:block;text-align:left;border:1px solid #22384f;border-radius:5px;background:rgba(14,27,44,.75);padding:6px 8px 8px}
.g-card:hover,.g-card:focus-visible{border-color:#5fe0d0;outline:none}
.g-card.on{border-color:#f2b134;background:rgba(242,177,52,.07)}
.g-card img{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:radial-gradient(circle at 50% 60%,#1a2d44,#0d1828 70%);border-radius:3px;margin-bottom:5px}
.g-card img.wait{animation:gwait 1.1s ease-in-out infinite alternate}@keyframes gwait{from{opacity:.35}to{opacity:.8}}
.g-card b{font-weight:600;font-size:14px}.g-card .st{color:#f2b134;font-size:12px;margin-left:4px;border:0;padding:0;background:none}
.g-card small{display:block;color:#8ea6ba;font-size:11.5px;line-height:1.35}
.g-bot{display:flex;align-items:center;gap:14px;padding:10px 18px;border-top:1px solid #22384f;flex-wrap:wrap}
.g-bot .grp{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.g-bot .lab{color:#8ea6ba;font-size:12px;margin-right:2px}
.g-bot .grp button{min-height:40px;padding:0 12px;border:1px solid #2f4b66;border-radius:4px;background:rgba(14,27,44,.8);font-size:13px}
.g-bot .grp button.on{border-color:#5fe0d0;color:#5fe0d0}
.g-bot .go{margin-left:auto;min-height:48px;padding:0 28px;border:1px solid #f2b134;border-radius:4px;background:#f2b134;color:#0c131d!important;font-weight:600;font-size:16px}
.g-bot .go:disabled{opacity:.45;cursor:not-allowed}
.g-bot .msg{color:#ff8a7a;font-size:12px}.g-bot .msg.scout{color:#9fd8e8}.g-bot .grp button.done{color:#8ea6ba}
.g-flash{animation:gflash .5s 4 alternate}@keyframes gflash{to{box-shadow:0 0 0 3px #ff5a4a;color:#ff5a4a}}
#gload{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0a1422;color:#8ea6ba;font:15px 'IBM Plex Sans KR',sans-serif;z-index:5}
@media (max-width:900px){#garage{display:block;overflow-y:auto}.g-top{flex-wrap:wrap;gap:8px;padding:8px 12px}.g-top h1{font-size:17px}.g-top .tabs{margin-left:0;order:3;width:100%}.g-top .tabs button{flex:1;padding:0 6px}.g-body{display:block}.g-view{border-right:0;border-bottom:1px solid #22384f}.g-view canvas{position:relative;height:340px}.g-stats{position:static;grid-template-columns:repeat(3,1fr);padding:0 12px 10px}.g-side{display:block}.g-list{overflow:visible;grid-template-columns:repeat(2,1fr)}.g-bot{gap:8px;padding:8px 12px 76px}.g-bot .go{position:fixed;left:12px;right:12px;bottom:10px;z-index:3;margin:0;box-shadow:0 -8px 20px #0a1422}}
`;
