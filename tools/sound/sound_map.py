# 데모용 기본 배정(sound-map.json)과 작은 묶음(assets/sounds/demo/) 만들기
import json, os, sys, subprocess, shutil
R = os.path.dirname(os.path.abspath(__file__)) + '/../../assets/sounds/'
def v(files, vol=1.0, pitch=0.05, max=4, loop=False, note=''):
    d = {'files': files, 'vol': vol, 'pitch': pitch, 'max': max}
    if loop: d['loop'] = True
    if note: d['note'] = note
    return d
MUSIC = {
  'title':    {'file': 'title_play_now', 'loop': True},
  'assembly': {'file': 'assembly_hero_preparing', 'loop': True},
  'battle':   {'file': 'battle_determination', 'loop': True},
  'boss':     {'intro': 'boss_symphonic_metal_opening', 'file': 'boss_symphonic_metal_loop', 'loop': True},
  'final':    {'file': 'final_unchained_destiny', 'loop': True},
  'win':      {'file': 'win_heavy_fanfare', 'loop': False},
  'result':   {'file': 'result_hero_joyful', 'loop': True},
  'lose':     {'file': 'lose_hero_sadness', 'loop': False},
}
EV = {
  # battle-sim.js 이벤트 → 소리. 키 형식: type[.kind 또는 .res 또는 .part]
  'shot.소구경':   v(['sg_fire_1','sg_fire_2','sg_fire_3'], .7, .06, 6, note='발사 순간(ev.t)'),
  'shot.대구경':   v(['hc_fire_1','hc_fire_2'], 1.0, .04, 2),
  'shot.미사일':   v(['missile_launch_1','missile_launch_2'], .9, .06, 4, note='일제 사격은 0.08초 간격으로 발수만큼, max 4'),
  'shot.화학':     v(['chem_spray'], .7, .05, 2),
  'shot.근접':     v(['melee_swing_heavy_1','melee_swing_heavy_2','melee_swing_light_1','melee_swing_light_2'], .8, .05, 2),
  'casing.소구경': v(['casing_1','casing_2','casing_3'], .35, .08, 3, note='발사 0.25초 뒤, 3발에 1번만'),
  'casing.대구경': v(['casing_heavy'], .6, .05, 1, note='발사 0.4초 뒤'),
  'fly.미사일':    v(['missile_fly_loop'], .4, 0, 1, loop=True, note='미사일이 날아가는 동안'),
  # 도착(ev.arrive) 시 ev.res에 따라
  'hit.pen':       v(['penetrate_1','penetrate_2','penetrate_3'], .9, .05, 4, note='대구경·미사일은 explosion_small 겹치기'),
  'hit.pen.근접':  v(['melee_hit_heavy_1','melee_hit_heavy_2'], .65, .05, 2),
  'hit.bounce':    v(['ricochet_1','ricochet_2','ricochet_3'], .8, .07, 3),
  'hit.bounce.근접': v(['melee_hit_light_1','melee_hit_light_2'], .8, .05, 2),
  'hit.block':     v(['shield_block_1','shield_block_2'], .9, .05, 3, note='방패가 막음'),
  'hit.chem':      v(['corrode_hit'], .8, .05, 3, note='속성을 알면 fire_ignite / elec_hit / corrode_hit / ice_hit'),
  'hit.cover':     v(['debris_1','debris_2'], .7, .06, 3, note='엄폐물·건물이 대신 맞음'),
  'hit.miss':      v(['miss_ground'], .5, .08, 3, note='대구경·미사일만. 소구경 빗나감은 소리 없음'),
  'hit.dodge':     v(['melee_swing_light_1'], .3, .1, 2, note='탄이 옆을 스침(선택)'),
  'explode.small': v(['explosion_small_1','explosion_small_2'], .6, .06, 3, note='대구경 관통·미사일 명중'),
  'explode.large': v(['explosion_large_1','explosion_large_2'], 1.0, .04, 2, note='탄약고 유폭·로봇 완파·궁극기'),
  'hitstop':       v(['hitstop_thump'], .6, 0, 1, note='맞는 순간 멈춤과 함께'),
  'push':          v(['knockback_scrape'], .6, .05, 2, note='ev.push가 클 때'),
  # 상태
  'weak':          v(['weakpoint_break'], 1.0, 0, 2, note='약점 게이지 터짐'),
  'broken':        v(['part_break'], 1.0, .04, 2),
  'broken.head':   v(['head_glitch'], .9, 0, 1),
  'kill':          v(['robot_down','explosion_large_1'], 1.0, 0, 1, note='둘 다 재생'),
  'drown':         v(['splash_sink'], 1.0, 0, 1),
  'reload.소구경': v(['sg_reload_out','sg_reload_in'], .6, 0, 2, note='out 재생, 재장전 끝나기 0.4초 전 in'),
  'reload.대구경': v(['hc_reload'], .8, 0, 1),
  'reloaded':      v(['hc_ready'], .5, 0, 2),
  'empty':         v(['empty_click'], .5, 0, 1),
  'order':         v(['ui_open'], .7, 0, 1, note='이동 지시 버튼'),
  'elem.fire':     v(['fire_loop'], .5, 0, 2, loop=True), 'elem.elec': v(['elec_loop'], .5, 0, 2, loop=True),
  'elem.corrode':  v(['corrode_loop'], .5, 0, 2, loop=True), 'elem.ice': v(['ice_shatter'], .8, 0, 1, note='빙결 풀릴 때'),
  'overload':      v(['overload_creak'], .6, .05, 1, note='과적 자체 파손 때'),
  # 엄폐물·건물 4단계 (layout.stages: 온전→흠집→반파→잔해)
  'cover.stage1':  v(['building_crack_1','building_crack_2'], .8, .05, 2, note='온전→흠집'),
  'cover.stage2':  v(['building_crack_2','debris_1'], .9, .04, 2, note='흠집→반파, 둘 다'),
  'coverBroken':   v(['building_collapse_1','building_collapse_2'], 1.0, .04, 1, note='반파→잔해, 2초 뒤 dust_settle'),
  'cover.dust':    v(['dust_settle'], .6, 0, 1),
  'tree.fire':     v(['tree_fire'], .6, 0, 2, loop=True),
  # 움직임 (거리에 따라 작게)
  'step.이족':     v(['step_biped_1','step_biped_2','step_biped_3','step_biped_4'], .45, .06, 4, note='발이 닿을 때'),
  'step.4족':      v(['step_biped_1','step_biped_2','step_biped_3','step_biped_4'], .4, .1, 6, note='높이 0.9배로'),
  'step.heavy':    v(['step_heavy_1','step_heavy_2'], 1.0, .05, 2, note='과적·대형'),
  'track':         v(['track_loop'], .45, 0, 2, loop=True, note='캐터필러, 속도에 맞춰 재생 속도 0.8~1.2'),
  'servo':         v(['servo_1','servo_2','servo_3'], .3, .08, 2, note='방향 바꿀 때'),
  'turret':        v(['turret_turn_loop'], .3, 0, 2, loop=True),
  'land':          v(['land'], .8, .05, 1), 'intro': v(['entrance'], .9, 0, 1, note='등장'),
  # 경기·연출·화면
  'round':         v(['round_arm','round_go'], .9, 0, 1, note='라운드 시작. 0초에 동력이 차고 0.9초에 쿵'),
  'round.old':     v(['round_start_bell','voice_fight'], 1.0, 0, 1, note='예전 라운드 시작(권투 종, Fight!). assembly-3d.html의 RSND3로 되돌릴 수 있게 남김'),
  'end':           v(['win_settle'], .9, 0, 1, note='이긴 순간. 바로 이어 음악 win'),
  'ult.ready':     v(['ult_ready'], .9, 0, 1), 'ult.cutin': v(['cutin_whoosh'], 1.0, 0, 1),
  'ult.charge':    v(['ult_charge'], 1.0, 0, 1), 'ult.freeze': v(['ult_freeze'], .9, 0, 1),
  'ult.boom':      v(['explosion_large_2'], 1.0, 0, 1), 'dmg.count': v(['dmg_count'], .6, .1, 8),
  'ui.click': v(['ui_click'], .6, 0, 3), 'ui.back': v(['ui_back'], 1.0, 0, 2), 'ui.error': v(['ui_error'], .6, 0, 1),
  'ui.open': v(['ui_open'], .6, 0, 2), 'ui.close': v(['ui_close'], .6, 0, 2),
  'part.attach': v(['part_attach'], .8, .04, 2), 'part.detach': v(['part_detach'], .8, .04, 2),
  'overload.alarm': v(['overload_alarm'], .7, 0, 1),
  'gacha.low': v(['jingle_gacha_low'], .8, 0, 1), 'gacha.mid': v(['jingle_gacha_mid'], .8, 0, 1), 'gacha.high': v(['jingle_gacha_high'], .9, 0, 1),
}

# ---- 3단계 보강 (Freesound CC0) ----
EV.update({
  'shot.대구경':   v(['hc_fire_3','hc_fire_4','hc_fire_5','hc_fire_6','hc_fire_1'], 1.0, .04, 2),
  'shot.미사일':   v(['missile_launch_3','missile_launch_4','missile_launch_5','missile_launch_1'], .9, .06, 4, note='한 발씩. 일제 사격은 salvo.*'),
  'salvo.4':       v(['missile_salvo_4'], 1.0, .03, 1, note='미사일 4발 이하 일제 사격'),
  'salvo.8':       v(['missile_salvo_8'], 1.0, .03, 1, note='5발 이상'),
  'missile.smoke': v(['missile_smoke'], .5, .05, 2, note='발사 0.3초 뒤 연기 꼬리'),
  'missile.incoming': v(['missile_incoming'], .7, .05, 3, note='도착 1초 전, 맞는 쪽이 플레이어일 때'),
  'explode.large': v(['explosion_large_3','explosion_large_4','explosion_large_1','explosion_large_2'], 1.0, .04, 2),
  'explode.huge':  v(['explosion_huge'], 1.0, 0, 1, note='탄약고 유폭·경기 끝 결정타'),
  'kill':          v(['robot_down','explosion_huge'], 1.0, 0, 1, note='둘 다 재생'),
  'cover.stage1':  v(['building_crack_3','building_crack_1','building_crack_2'], .8, .05, 2, note='온전→흠집'),
  'cover.stage2':  v(['building_half_1','building_half_2'], 1.0, .04, 2, note='흠집→반파'),
  'coverBroken':   v(['building_collapse_3','building_collapse_4','building_collapse_1'], 1.0, .04, 1, note='반파→잔해, 1.5초 뒤 cover.dust'),
  'coverBroken.missile': v(['building_collapse_5'], 1.0, 0, 1, note='미사일·대구경으로 무너질 때'),
  'cover.dust':    v(['dust_settle_2','dust_settle'], .5, 0, 1),
  'cover.glass':   v(['glass_break_1','glass_break_2','glass_break_3'], .7, .06, 2, note='유리 있는 건물이 맞을 때 가끔'),
  'hit.cover':     v(['debris_3','debris_4','debris_1','debris_2'], .7, .06, 3),
  'step.이족':     v(['step_mech_1','step_mech_2','step_mech_3','step_mech_4','step_mech_5','step_mech_6'], .45, .05, 4, note='발이 닿을 때'),
  'step.4족':      v(['step_quad_1','step_quad_2','step_quad_3','step_quad_4'], .4, .06, 6),
  'track':         v(['track_loop_2'], .45, 0, 2, loop=True, note='캐터필러, 속도에 맞춰 재생 속도 0.8~1.2'),
  'track.start':   v(['track_start'], .6, .03, 1, note='멈췄다 출발할 때'),
  'servo':         v(['servo_4','servo_5','servo_1','servo_2'], .3, .08, 2),
  'hydraulic':     v(['hydraulic_1','hydraulic_2'], .5, .05, 2, note='무기 전개·착지 뒤'),
  'ult.start':     v(['ult_braam'], 1.0, 0, 1, note='궁극기 버튼 누른 순간'),
  'ult.charge':    v(['ult_charge_2','ult_charge_3','ult_charge'], 1.0, 0, 1),
  'ult.riser':     v(['ult_riser'], .9, 0, 1, note='흑백 정지 직전'),
  'ult.boom':      v(['ult_impact_1','ult_impact_2','ult_impact_3'], 1.0, 0, 1),
  'ult.shockwave': v(['ult_shockwave'], .9, 0, 1), 'ult.elec': v(['ult_emp'], .9, 0, 1, note='전기 궁극기'),
  'ui.hover': v(['ui_hover'], .4, 0, 2), 'ui.confirm': v(['ui_confirm'], .6, 0, 1), 'ui.click': v(['ui_click_2'], .6, 0, 3),
  'ui.notify': v(['ui_notify'], .6, 0, 1), 'ui.scan': v(['ui_scan'], .5, 0, 1, note='부품 정보 보기'),
  'gacha.open': v(['gacha_open'], .8, 0, 1), 'gacha.reveal': v(['gacha_reveal'], .8, 0, 1),
  'gacha.low': v(['jingle_gacha_low'], .8, 0, 1, note='0.5~2.5성'), 'gacha.mid': v(['gacha_rare','jingle_gacha_mid'], .9, 0, 1, note='3~4성'),
  'gacha.high': v(['gacha_legend','jingle_gacha_high'], 1.0, 0, 1, note='4.5~5성, 둘 다'), 'merge.ok': v(['gacha_success'], .8, 0, 1),
  'crowd.loop': v(['crowd_loop'], .25, 0, 1, loop=True, note='경기 내내 작게'),
  'crowd.cheer': v(['crowd_cheer_1','crowd_cheer_2'], .6, .03, 1, note='결정타·승리'),
  'crowd.gasp': v(['crowd_gasp'], .5, 0, 1, note='약점 파손·역전'),
})
MUSIC['title'] = {'file': 'title_epic_main_menu', 'loop': True}
MUSIC['battle'] = {'file': 'battle_fight_better_future', 'loop': True, 'alt': ['battle_arcade_metal', 'battle_determination']}
MUSIC['training'] = {'file': 'battle_fast_fight', 'loop': True}
MUSIC['boss'] = {'intro': 'boss_metal8_opening', 'file': 'boss_metal8_loop', 'loop': True}
MUSIC['final'] = {'file': 'final_mega_boss', 'loop': True}
MUSIC['win'] = {'file': 'win_embers', 'loop': False}
MUSIC['lose'] = {'file': 'lose_embers', 'loop': False}
MUSIC['result'] = {'file': 'after_embers', 'loop': True}
MUSIC['ult_finish'] = {'file': 'ending_epic_choir', 'loop': False, 'note': '경기를 끝내는 결정타 연출(5~8초)에서 앞부분만'}
# ---- 4단계(2026-12-21): 새 세계관 "AI에게 점령당한 지구, 도시 탈환 전쟁" ----
EV.update({
  'amb.city':        v(['amb_city_ruins','amb_abandoned','amb_eerie_wind'], .35, 0, 1, loop=True, note='점령된 도시 맵 배경(셋 중 하나를 맵마다)'),
  'amb.war':         v(['amb_war_distant'], .3, 0, 1, loop=True, note='먼 곳 전투 소리, 탈환전 맵에 겹치기'),
  'amb.base':        v(['amb_base_hum','amb_bunker','amb_generator'], .3, 0, 1, loop=True, note='저항군 기지(조립·정비 화면)'),
  'amb.underground': v(['amb_underground'], .3, 0, 1, loop=True, note='지하 기지·터널'),
  'amb.camp':        v(['amb_camp'], .5, 0, 1, loop=True, note='야영지·쉬는 화면'),
  'base.siren':      v(['siren_air_raid'], .5, 0, 1, note='출격·적 습격 경보'),
  'base.klaxon':     v(['base_klaxon'], .5, 0, 1, note='기지 경고음'),
  'base.radio':      v(['base_radio_static','base_morse'], .45, .02, 1, note='작전 통신·브리핑'),
  'ai.beep':         v(['ai_beep_1','ai_beep_2'], .5, .06, 2, note='양산형 AI 기체 소리 신호'),
  'ai.wake':         v(['ai_wake','ai_power_up'], .7, .04, 1, note='AI 기체 등장·기동'),
  'ai.down':         v(['ai_power_down','ai_shutdown'], .8, .04, 1, note='AI 기체 완파(전원 꺼짐)'),
  'ai.scan':         v(['ai_scan'], .5, .03, 1, note='AI가 목표를 찾음(발견)'),
  'ai.lock':         v(['ai_lock'], .6, .03, 1, note='AI가 조준을 맞춤'),
  'ai.glitch':       v(['ai_glitch_1','ai_glitch_2','ai_malfunction'], .45, .05, 2, note='AI 머리 고장·전기 피해. 원본이 커서 vol 낮춤'),
  'ai.data':         v(['ai_data','ai_data_whoosh','ai_signal'], .5, .05, 2, note='점령 네트워크·화면 전환'),
  'ai.interference': v(['ai_interference'], .35, 0, 1, note='전파 방해. 원본이 커서 vol 낮춤'),
  'ai.drone':        v(['ai_drone_flyby'], .6, .05, 2, note='정찰 드론이 지나감'),
  'ai.drone.loop':   v(['ai_drone_loop'], .3, 0, 1, loop=True, note='맴도는 드론'),
  'ai.core':         v(['ai_core_heartbeat'], .6, 0, 1, note='도시 중심 AI 핵·보스 방 앞'),
  'yokai.roar':      v(['yokai_roar_1','yokai_roar_2','yokai_roar_3'], 1.0, .04, 1, note='요괴 보스 등장·궁극기. 기계음을 섞은 포효'),
  'yokai.growl':     v(['yokai_growl'], .8, .05, 1, note='보스 대기·체력 낮음'),
  'yokai.awaken':    v(['yokai_awaken'], 1.0, 0, 1, note='보스 2단계 변신'),
  'yokai.laugh':     v(['yokai_laugh','witch_laugh'], .8, .03, 1, note='보스가 우리 로봇을 부숨'),
  'yokai.ghost':     v(['ghost_whisper','ghost_groan','undead_groan'], .6, .05, 1, note='귀신 계열 보스'),
  'yokai.choir':     v(['ghost_choir','horror_drone'], .5, 0, 1, loop=True, note='보스 방 배경'),
  'yokai.whistle':   v(['death_whistle'], .7, 0, 1, note='보스 필살기 예고'),
  'nation.korea':    v(['kr_gayageum','kr_daegeum','kr_dagu'], .7, 0, 1, note='나라 입장 장식음. kr_dagu는 북 대신 임시'),
  'nation.japan':    v(['jp_taiko_1','jp_taiko_2','jp_shakuhachi','jp_temple_bell','jp_koto'], .7, 0, 1),
  'nation.japan.loop': v(['jp_taiko_loop'], .5, 0, 1, loop=True),
  'nation.china':    v(['cn_gong','cn_erhu','cn_guzheng'], .8, 0, 1),
  'nation.russia':   v(['ru_balalaika'], .7, 0, 1),
  'nation.norway':   v(['no_war_horn','no_deep_horn'], .8, 0, 1),
  'nation.egypt':    v(['eg_oud','eg_snake_melody'], .8, 0, 1),
  'nation.egypt.loop': v(['eg_darbuka_loop'], .5, 0, 1, loop=True),
  'nation.greece':   v(['gr_bouzouki','gr_lyre'], .7, 0, 1),
  'nation.mexico':   v(['mx_pan_flute','mx_maracas'], .8, 0, 1),
  'nation.usa':      v(['us_banjo','us_harmonica'], .7, 0, 1),
})
MUSIC['city'] = {'file': 'city_imaginary_dystopia', 'loop': True, 'alt': ['city_dark', 'city_empty', 'city_bleak_terminal', 'city_wastelands', 'city_village_ruins'], 'note': '점령된 도시(탐색·지도)'}
MUSIC['base'] = {'file': 'base_factory', 'loop': True, 'alt': ['base_cold_silence', 'base_laments_war'], 'note': '저항군 기지'}
MUSIC['ai_battle'] = {'file': 'ai_open_warfare', 'loop': True, 'alt': ['ai_savage_ambush', 'ai_cybersecutor', 'ai_machines', 'ai_electric_city', 'ai_claimed_by_void', 'ai_simulation_unknown'], 'note': 'AI 기체와 싸우는 탈환전'}
MUSIC['yokai_boss'] = {'file': 'yokai_ancient_evil', 'loop': True, 'alt': ['yokai_apocalypse', 'yokai_menacing_otherworld', 'yokai_hunter_lifeform', 'yokai_witch_lair', 'yokai_whispers'], 'note': '요괴 모티브 AI 보스'}
MUSIC['nation_japan'] = {'file': 'jp_fight', 'loop': True, 'alt': ['jp_prepare_swords', 'jp_koto_booth']}
MUSIC['nation_china'] = {'file': 'cn_oriental_1', 'loop': True, 'alt': ['cn_oriental_2']}
MUSIC['nation_russia'] = {'file': 'ru_preobrazhensky_march', 'loop': True}
MUSIC['nation_norway'] = {'file': 'no_viking_march', 'loop': True, 'alt': ['no_vikings_at_shore', 'no_thor_victory']}
MUSIC['nation_egypt'] = {'file': 'eg_hidden_temple', 'loop': True, 'alt': ['eg_arab_synthwave']}
MUSIC['nation_greece'] = {'file': 'gr_greek_city', 'loop': True, 'alt': ['gr_greek_boss']}
MUSIC['nation_usa'] = {'file': 'us_spaghetti_western', 'loop': True, 'alt': ['us_western_rock_metal', 'us_old_west']}
# ---- 5단계(2026-12-22): 체험판(12-27)용. 회전식 다총열 소구경, 대구경 주퇴 복귀, v0.3 신호, 서울 도심 소품 ----
EV.update({
  # 회전식 다총열 소구경: 시작 → 연사 반복(loop) → 멈춤. 탄피는 연사 동안 반복, 멈출 때 end 한 번
  'rot.spinUp':        v(['rot_spin_up'], .8, .03, 1, note='방아쇠 직후 0.9초. 끝나면 rot.fire.loop'),
  'rot.fire.loop':     v(['rot_fire_loop','rot_fire_loop_2'], .5, 0, 1, loop=True, note='연사 중 SND.loop로. 연사 가속(패턴 예고 mag)에는 rate 1.15'),
  'rot.burst':         v(['rot_burst'], .8, .04, 2, note='반복 대신 짧게 한 번 쏠 때'),
  'rot.spinDown':      v(['rot_spin_down'], .7, .03, 1, note='연사 멈춤·탄창 바닥'),
  'casing.rotary.loop': v(['casing_shower_loop'], .45, 0, 1, loop=True, note='연사 중 탄피가 쏟아짐'),
  'casing.rotary.end': v(['casing_shower_end'], .5, .05, 1, note='멈춘 뒤 마지막 탄피'),
  'rot.overheat':      v(['rot_overheat'], .8, .03, 1, note='과열(연사 속도 떨어짐)'),
  'rot.cool':          v(['rot_overheat_tick'], .5, .03, 1, note='과열이 풀리며 식는 소리'),
  # 대구경 포
  'recoil.대구경':     v(['hc_recoil_return'], .8, .04, 2, note='발사 0.35초 뒤, 포신이 유압으로 돌아오며 철컥'),
  'backblast':         v(['backblast'], .8, .04, 2, note='battle-sim backblast 이벤트(후폭풍)'),
  # v0.3 신호. 키 이름 = battle-sim 이벤트 type
  'tell':              v(['sig_tell'], .7, 0, 1, note='상대 패턴 예고(tell)'),
  'forecast':          v(['sig_forecast'], .6, 0, 1, note='우리 머리가 패턴을 읽음(forecast), UI 버스 권장'),
  'counter':           v(['sig_counter'], .7, .02, 1, note='카운터 성공'),
  'stagger':           v(['sig_stagger'], .9, .03, 2, note='경직'),
  'ult.full':          v(['ult_full'], .8, 0, 1, note='궁극기 게이지 100%. ult.ready(버튼 켜짐)보다 화려'),
  # 서울 도심 소품. coverBroken.<type>, hit.cover.<type>
  'coverBroken.car':     v(['prop_car_crash'], 1.0, .04, 2, note='승용차 파괴. 뒤에 prop.carAlarm 반복을 몇 초 걸어도 됨'),
  'prop.carAlarm':       v(['prop_car_alarm_loop'], .3, 0, 1, loop=True, note='부서진 차 경보, 4~6초 뒤 끄기'),
  'coverBroken.busStop': v(['prop_bus_stop'], .9, .04, 2, note='버스 정류장 유리벽'),
  'coverBroken.barrier': v(['prop_barrier_1','prop_barrier_2'], 1.0, .05, 2, note='콘크리트 방벽'),
  'coverBroken.crate':   v(['prop_crate_1','prop_crate_2'], .9, .06, 2, note='나무 상자'),
  'coverBroken.drums':   v(['prop_drum_burst'], .65, .04, 2, note='드럼통이 터짐'),
  'hit.cover.drums':     v(['prop_drum_hit'], .7, .06, 3, note='드럼통에 맞음(텅)'),
  'hit.cover.car':       v(['prop_drum_hit'], .6, .1, 3, note='차에 맞음(금속)'),
})
# ---- 조립 손맛(다른 스레드가 json에 직접 넣었던 키를 여기로 옮김, 지우지 말 것) ----
EV.update({
 "asm.drop": {
  "files": [
   "asm_drop_heavy"
  ],
  "vol": 0.9,
  "pitch": 0.05,
  "max": 2,
  "note": "하체·바디가 내려와 닿는 순간. 무거울수록 높이 낮춤"
 },
 "asm.clamp": {
  "files": [
   "asm_clamp"
  ],
  "vol": 0.8,
  "pitch": 0.06,
  "max": 3,
  "note": "무기·방패·머리가 닿는 순간"
 },
 "asm.bolt": {
  "files": [
   "asm_bolt",
   "asm_bolt_long"
  ],
  "vol": 0.55,
  "pitch": 0.06,
  "max": 2,
  "note": "닿은 뒤 0.12초, 볼트 조이기"
 },
 "asm.ratchet": {
  "files": [
   "asm_ratchet"
  ],
  "vol": 0.5,
  "pitch": 0.08,
  "max": 2
 },
 "asm.twist": {
  "files": [
   "asm_twist"
  ],
  "vol": 0.7,
  "pitch": 0.05,
  "max": 1,
  "note": "머리 돌려 잠그기"
 },
 "asm.hiss": {
  "files": [
   "asm_hiss"
  ],
  "vol": 0.45,
  "pitch": 0.08,
  "max": 2,
  "note": "조립 끝에 압축 공기"
 },
 "asm.weld": {
  "files": [
   "asm_weld"
  ],
  "vol": 1.6,
  "pitch": 0.05,
  "max": 2,
  "note": "용접 불꽃"
 },
 "asm.arm": {
  "files": [
   "asm_arm",
   "servo_4",
   "servo_5"
  ],
  "vol": 0.45,
  "pitch": 0.08,
  "max": 2,
  "note": "로봇팔이 부품을 들고 올 때"
 },
 "asm.crane": {
  "files": [
   "asm_crane"
  ],
  "vol": 0.5,
  "pitch": 0.04,
  "max": 1,
  "note": "공장 조립: 큰 부품이 위에서 내려올 때"
 },
 "asm.power": {
  "files": [
   "asm_power"
  ],
  "vol": 0.8,
  "pitch": 0,
  "max": 1,
  "note": "공장 조립 마지막: 동력이 차오르고 눈이 켜짐"
 },
 "asm.wake": {
  "files": [
   "ai_wake"
  ],
  "vol": 0.6,
  "pitch": 0,
  "max": 1,
  "note": "눈 불빛 켜짐"
 },
 "asm.buzzer": {
  "files": [
   "asm_buzzer"
  ],
  "vol": 0.45,
  "pitch": 0,
  "max": 1,
  "note": "공장 조립 시작"
 },
 "asm.lever": {
  "files": [
   "asm_lever"
  ],
  "vol": 0.55,
  "pitch": 0.06,
  "max": 2,
  "note": "등급·탄 바꿀 때"
 },
 "asm.stomp": {
  "files": [
   "land",
   "step_mech_1"
  ],
  "vol": 0.9,
  "pitch": 0.03,
  "max": 1,
  "note": "완성 후 한 발 구르기"
 },
 "asm.cut": {
  "files": [
   "cutin_whoosh"
  ],
  "vol": 0.35,
  "pitch": 0.1,
  "max": 2,
  "note": "공장 조립 장면 전환"
 },
 "asm.factory": {
  "files": [
   "asm_factory_loop"
  ],
  "vol": 0.3,
  "pitch": 0,
  "max": 1,
  "loop": True,
  "note": "공장 조립 중 배경"
 },
 "asm.detach": {
  "files": [
   "part_detach"
  ],
  "vol": 1.3,
  "pitch": 0.06,
  "max": 2,
  "note": "부품 떼기"
 }
})
# ---- 6단계(2026-12-22): 체험판 첫인상과 새 화면(타이밍 카운터·약점 찬스·결과·보급) ----
EV.update({
  'ui.start':        v(['ui_start'], .9, 0, 1, note='제목 화면 "출격 준비" 버튼'),
  'counter.ring':    v(['counter_ring'], .7, 0, 1, note='링이 좁혀 오기 시작할 때(예고 0.6초) 재생. 파일 1.0초 지점 = PERFECT 순간(예고 1.6초)'),
  'counter.perfect': v(['counter_perfect'], .8, .02, 1, note='PERFECT COUNTER'),
  'counter.good':    v(['counter_good'], .8, .03, 1, note='GOOD'),
  'weak.chance':     v(['weak_chance'], .7, 0, 1, note='약점 찬스 열림(0.4초 박동 3번)'),
  'weak.hit':        v(['weak_hit'], 1.0, .03, 1, note='WEAKPOINT HIT'),
  'hitstop.heavy':   v(['hitstop_heavy'], 1.0, .03, 2, note='히트스톱 순간 묵직한 한 방(카운터·약점·대구경 직격)'),
  'supply.in':       v(['supply_cards_in'], .7, 0, 1, note='보급 카드 3장 등장'),
  'supply.hover':    v(['supply_hover'], .5, .05, 2, note='카드 위에 올림'),
  'supply.pick':     v(['supply_latch'], .9, 0, 1, note='카드 고름'),
  'supply.reroll':   v(['supply_reroll'], .7, .03, 1, note='다시 뽑기'),
  'reason.flip':     v(['reason_flip'], .7, .05, 3, note='진 이유 카드 한 장마다, 0.15초 간격'),
  'defeat.hit':      v(['defeat_hit'], .9, 0, 1, note='패배 글자가 뜰 때, 음악 slice_lose 전에'),
})
# 체험판 음악: 서울 3판이 점점 긴장되게(순찰조 → 중간보스 → 보스)
MUSIC['slice_title'] = {'file': 'title_epic_main_menu', 'loop': True, 'alt': ['title_play_now'], 'note': '제목 화면'}
MUSIC['slice_hangar'] = {'file': 'assembly_hero_preparing', 'loop': True, 'alt': ['base_factory'], 'note': '격납고 조립. 낮게 amb.base를 겹쳐도 좋음'}
MUSIC['slice_map'] = {'file': 'city_bleak_terminal', 'loop': True, 'note': '작전 지도(서울 3판 고르기)'}
MUSIC['seoul_1'] = {'file': 'ai_open_warfare', 'loop': True, 'note': '서울 1판 순찰조: 긴장 낮음'}
MUSIC['seoul_2'] = {'file': 'ai_savage_ambush', 'loop': True, 'note': '서울 2판 중간보스: 더 빠르게'}
MUSIC['seoul_3'] = {'intro': 'boss_metal9_opening', 'file': 'boss_metal9_loop', 'loop': True, 'note': '서울 3판 보스: 가장 세게'}
MUSIC['slice_win'] = {'file': 'win_embers', 'loop': False, 'note': '승리 5초, 끝나면 slice_supply'}
MUSIC['slice_supply'] = {'file': 'after_embers', 'loop': True, 'note': '보급 고르기 화면. 승리 곡의 여운이 이어지는 느낌'}
MUSIC['slice_lose'] = {'file': 'base_cold_silence', 'loop': True, 'note': '패배·진 이유 화면(조용히 다시 고치러 가는 느낌)'}
RULES = {'maxVoices': 16, 'busVol': {'music': .55, 'sfx': .9, 'ui': .7},
  'speed': '×2·×4 배속에서는 같은 키를 0.06초 안에 다시 부르면 무시, 발걸음·탄피는 끔',
  'format': 'canPlayType("audio/ogg")가 되면 ogg, 아니면 mp3(사파리). 반복 소리는 Web Audio loop로',
  'distance': '카메라에서 먼 로봇의 소리는 vol × 0.6, 좌우 팬은 화면 x 위치로 -0.6~0.6'}
# ---- 7단계: 2탄 피탄(묵직한 금속)·바이퍼 화학탄·지원 사격·어둑시니 궤도포 (build_kit7.py, 2026-12-23) ----
EV.update({
  'hit.pen.대구경':    v(['hit_metal_1','hit_metal_2','hit_metal_3'], 1.0, .04, 2, note='두꺼운 철판이 우그러지며 뚫림'),
  'hit.bounce.대구경': v(['hit_clang_1','hit_clang_2','hit_clang_3'], .9, .04, 2, note='깡 울리고 튕겨 나감'),
  'hit.pen.소구경':    v(['mg_metal_1','mg_metal_2','mg_metal_3','mg_metal_4'], .85, .06, 4, note='기관포 연사. 짧게'),
  'hit.bounce.소구경': v(['mg_ping_1','mg_ping_2','mg_ping_3','mg_ping_4'], .5, .07, 4),
  'hit.chem.acid':     v(['chem_hit_acid'], 1.3, .05, 2, note='부식액: 철퍽, 치이익'),
  'hit.chem.fire':     v(['chem_hit_fire'], 1.0, .05, 2, note='소이액: 화악, 타닥'),
  'hit.chem.emp':      v(['chem_hit_emp'], 1.4, .05, 2, note='전도 연무: 파지직, 웅 꺼짐'),
  'hit.chem.slow':     v(['chem_hit_glue'], 1.0, .05, 2, note='점착액: 철퍽, 쩌억'),
  'shot.화학':         v(['chem_shot_1','chem_shot_2'], .8, .05, 2, note='밸브 철컥 + 뿜기'),
  'shot.궤도포':       v(['boss_cannon_1','boss_cannon_2'], 1.7, .03, 2, note='어둑시니 궤도포. 우리 포보다 낮고 긺'),
  'support.call':      v(['support_call'], .8, 0, 1, note='지원 사격 알림이 뜰 때: 무전, 먼 포성'),
  'support.in':        v(['missile_incoming'], .6, .04, 1, note='지원 포탄이 떨어지기 1초 전부터'),
})
# ---- 8단계: 근접 8종 휘두름·맞음, 격납고 잠금 (build_kit8.py, 2026-12-24) ----
EV.update({
  'swing.sword': v(['swing_sword'], 0.55, .05, 2, note='도검 휘두름'),
  'swing.axe': v(['swing_axe'], 0.7, .05, 2, note='도끼 휘두름'),
  'swing.mace': v(['swing_mace'], 0.8, .05, 2, note='공성 철퇴 휘두름'),
  'swing.plasma': v(['swing_plasma'], 0.5, .05, 2, note='플라즈마 절단기 휘두름'),
  'swing.spear': v(['swing_spear'], 0.7, .05, 2, note='유압 창 휘두름'),
  'swing.lance': v(['swing_lance'], 0.9, .05, 2, note='랜스 휘두름'),
  'swing.halberd': v(['swing_halberd'], 0.75, .05, 2, note='할버드 휘두름'),
  'swing.bardiche': v(['swing_bardiche'], 0.75, .05, 2, note='바디시 휘두름'),
  'hit.melee.sword': v(['melee_sword_1','melee_sword_2'], 1.25, .04, 2, note='도검 맞음'),
  'hit.melee.axe': v(['melee_axe_1','melee_axe_2'], 0.9, .04, 2, note='도끼 맞음'),
  'hit.melee.mace': v(['melee_mace_1','melee_mace_2'], 1.0, .04, 2, note='공성 철퇴 맞음'),
  'hit.melee.plasma': v(['melee_plasma'], 1.3, .04, 2, note='플라즈마 절단기 맞음'),
  'hit.melee.spear': v(['melee_spear_1','melee_spear_2'], 0.9, .04, 2, note='유압 창 맞음'),
  'hit.melee.lance': v(['melee_lance_1','melee_lance_2'], 1.0, .04, 2, note='랜스 맞음'),
  'hit.melee.halberd':        v(['melee_halberd_chop'], .95, .05, 2, note='할버드 내려치기'),
  'hit.melee.halberd.thrust': v(['melee_halberd_thrust'], .95, .05, 2, note='할버드 찌르기'),
  'hit.melee.bardiche': v(['melee_bardiche_1','melee_bardiche_2'], 1.35, .04, 2, note='바디시 맞음'),
  'asm.lockTwo': v(['asm_lock_two'], 1.0, 0, 1, note='양손 무기가 두 칸을 잠금'),
  'asm.pair':    v(['asm_pair'], .9, 0, 1, note='방패와 한손 창이 한 벌로 맞물림'),
})
# ---- 10단계(2026-12-25): 다시 편곡한 배경 음악(tools/sound/score/build.py). old = 예전 곡. sound3.js의 MUSIC_SET = 'old' 또는 주소 &bgm=old로 되돌림 ----
def score(role, name, note, loop=True):
    old = {k: x for k, x in MUSIC.get(role, {}).items() if k != 'alt'}
    MUSIC[role] = {'file': 'score_' + name, 'loop': loop, 'note': note, **({'old': old} if old else {})}
score('slice_title', 'title', '제목 화면')
score('slice_hangar', 'hangar', '로비·격납고')
score('slice_map', 'map', '작전 지도·정찰')
score('seoul_1', 'seoul1', '잿빛 골목(낮, 을지로)')
score('seoul_2', 'seoul2', '끊어진 다리(노을, 청계천)')
score('seoul_3', 'seoul3', '어둑시니의 밤(밤비, 서울역)')
score('slice_lose', 'lose', '진 이유 화면')
score('battle', 'seoul1', '시험장 등 판이 정해지지 않은 전투')
score('final', 'seoul3', '마지막 1대1. 시험장은 대부분 이 곡')
score('boss', 'seoul3', '보스전')
score('story_open', 'open', '이야기 시작 25초: 차갑고 조용하다가 끝 6초에 결의', False)
score('story_bridge', 'bridge', '스테이지 사이 8초: 낮은 긴장', False)
score('story_end', 'ending', '서울 탈환 41초: 정적에서 따뜻해지고 34초쯤부터 불안한 한 음', False)
# ---- 11단계(2026-12-25, 윤호 "오락실 코인넣는듯한 사운드"): 신호·화면 소리를 낮은 기계음으로 (build_kit10.py). old = 예전 소리. sound3.js의 SFX_SET = 'old' 또는 주소 &sfx=old로 되돌림 ----
def mech(key, name, vol, note, pitch=None):
    e = EV[key]; EV[key] = {**e, 'files': [name], 'vol': vol, 'pitch': e['pitch'] if pitch is None else pitch, 'note': note, 'old': {k: e[k] for k in ('files', 'vol', 'pitch', 'max')}}
mech('tell', 'sig_brace', 1.0, '상대가 큰 공격을 준비: 유압이 차오르고 관절이 두 번 잠김', .03)
mech('forecast', 'sig_read', .8, '우리 관제 모듈이 공격을 읽음: 릴레이 둘과 낮은 웅', .03)
mech('counter', 'parry_foe', .9, '반격당하거나 막힘')
mech('counter.ring', 'ring_ratchet', .8, '링이 좁혀 오기 시작할 때 재생. 래칫이 빨라지고 파일 1.0초 지점 = 완벽 반격 순간(예고 1.6초)')
mech('counter.perfect', 'parry_perfect', 1.0, '완벽 반격')
mech('counter.good', 'parry_good', .9, '반격 성공')
mech('weak.chance', 'weak_throb', .9, '약점 찬스 열림(0.4초 고동 3번)')
mech('ult.full', 'ult_locked', .9, '궁극기 게이지 100%: 탄창이 물리고 동력이 차오름')
mech('ult.ready', 'ult_locked', .9, '궁극기 준비됨')
mech('dmg.count', 'count_ratchet', .35, '궁극기 피해 숫자: 낮은 래칫')
mech('rot.cool', 'barrel_cool', .6, '과열이 풀리며 식는 소리')
mech('ai.beep', 'ai_relay', .6, '양산형 AI 기체 소리 신호')
mech('order', 'ui_slide', .45, '이동 지시 버튼')
mech('ui.click', 'ui_tap', .45, '단추 누름', .04)
mech('ui.confirm', 'ui_lock', .7, '확인')
mech('ui.open', 'ui_slide', .4, '창이 열림')
mech('ui.notify', 'ui_sweep', .7, '알림')
mech('ui.scan', 'ui_sweep', .8, '안내·정보가 뜸')
mech('ui.hover', 'ui_tick', .7, '올림', .05)
mech('gacha.reveal', 'box_reveal', .8, '내용물 공개')
EV.update({
  'weak.crit':  {**v(['ui_lock'], .9, 0, 1, note='치명 약점 원이 뜸: 낮은 잠금쇠를 약점 고동에 겹침'), 'old': v(['ult_ready'], .63, 0, 1)},
  'ui.tap':     v(['ui_tap'], .75, .04, 3, note='2·3탄 단추 누름(ui-hit.js). 예전 = hit.block을 높게'),
  'ui.release': v(['ui_rel'], .6, .04, 2, note='3탄 단추에서 손을 뗌. 예전 = asm.lever를 높게'),
})
# ---- 12단계(2026-12-25, 윤호 "경보만 넣자"): 피격 경보(alarm-fx.js, build_kit11.py). 무전 치직음 radio_static_1·2, radio_drop은 파일만 만들어 두고 여기 넣지 않음(윤호 "일단 소스만") ----
EV.update({
  'alarm.lock':    v(['alarm_lock'], .7, 0, 1, note='나를 겨눈 미사일 일제사격이 시작될 때 한 번'),
  'alarm.support': v(['alarm_support'], .75, 0, 1, note='나에게 오는 지원 사격이 떨어지기 1.7초 전'),
})
# 같은 키 안에서 번갈아 나는 파일끼리 크기를 맞추는 배율(ffmpeg ebur128 순간 최대 음량으로 잰 값의 가운데에 맞춤, 최대 ±8dB). 2026-12-22 소리 점검
TRIM = {
  'hit.cover': {'debris_3': .82, 'debris_4': .94, 'debris_1': 2.5, 'debris_2': 1.06},
  'hit.bounce': {'ricochet_1': 1.12, 'ricochet_2': 1.0, 'ricochet_3': .53},
  'coverBroken.crate': {'prop_crate_1': 1.9, 'prop_crate_2': .53},
  'cover.glass': {'glass_break_1': 1.93, 'glass_break_2': .6, 'glass_break_3': 1.0},
  'coverBroken': {'building_collapse_1': .65},
  'ult.charge': {'ult_charge_3': .55, 'ult_charge': 1.27},
  'cover.stage2': {'building_half_2': 1.4},
  'cover.dust': {'dust_settle_2': .8, 'dust_settle': 2.2},
}
for _k, _t in TRIM.items(): EV[_k]['trim'] = _t
# 파일 앞의 조용한 부분을 건너뛰는 초. 화면에서 닿는 순간과 소리가 터지는 순간을 맞춤(0.02초 칸으로 잰 크기 기준). 2026-12-23 소리 점검
SKIP = {
  'asm.drop': {'asm_drop_heavy': .1}, 'asm.clamp': {'asm_clamp': .1}, 'asm.twist': {'asm_twist': .05}, 'asm.weld': {'asm_weld': .16}, 'asm.detach': {'part_detach': .06},
  'yokai.roar': {'yokai_roar_1': .3, 'yokai_roar_2': .75, 'yokai_roar_3': .5}, 'yokai.growl': {'yokai_growl': .08}, 'ai.core': {'ai_core_heartbeat': .14}, 'ai.lock': {'ai_lock': .12},
  'explode.large': {'explosion_large_3': .07},
}
for _k, _t in SKIP.items(): EV[_k]['skip'] = _t
def main():
    names = sorted({f for e in EV.values() for f in e['files'] + e.get('old', {}).get('files', [])})
    for n in names: assert os.path.exists(R + f'sfx/ogg/{n}.ogg'), n
    out = {'version': 1, 'generated': '이 파일은 tools/sound/sound_map.py가 만든다. 직접 고치지 말고 sound_map.py의 EV·MUSIC을 고친 뒤 다시 실행할 것', 'note': '데모 기본 배정(윤호가 플레이 영상으로 보고 바꿀 수 있게 임시로 정함). 파일 경로는 assets/sounds/demo/ 기준', 'rules': RULES, 'music': MUSIC, 'events': EV}
    json.dump(out, open(R + 'sound-map.json', 'w'), ensure_ascii=False, indent=1)
    # 이미 있는 데모 음악은 그대로 씀(다시 인코딩하면 바이트가 바뀌고 3분 걸림). 곡을 새로 만들었으면 이름을 적어 부름: sound_map.py win_embers, 전부는 --all
    D = R + 'demo/'; again = sys.argv[1:]; keep = {}
    for e in ('ogg', 'mp3'):
        for n in (os.listdir(D + 'music/' + e) if os.path.isdir(D + 'music/' + e) and '--all' not in again else []):
            if n[:-4] not in again: keep[f'{e}/{n}'] = open(D + f'music/{e}/{n}', 'rb').read()
    shutil.rmtree(D, ignore_errors=True)
    for sub in ('sfx/ogg', 'sfx/mp3', 'music/ogg', 'music/mp3'): os.makedirs(D + sub)
    for n in names:
        shutil.copy(R + f'sfx/ogg/{n}.ogg', D + f'sfx/ogg/{n}.ogg'); shutil.copy(R + f'sfx/mp3/{n}.mp3', D + f'sfx/mp3/{n}.mp3')
    mus = sorted({m[k] for r in MUSIC.values() for m in (r, r.get('old', {})) for k in ('file', 'intro') if k in m})
    for n in mus:
        src = R + f'music/{n}.ogg'
        if f'ogg/{n}.ogg' in keep and f'mp3/{n}.mp3' in keep:
            for e in ('ogg', 'mp3'): open(D + f'music/{e}/{n}.{e}', 'wb').write(keep[f'{e}/{n}.{e}'])
            continue
        if n.startswith('score_'):   # 크기를 이미 맞춰 만든 곡. 다시 맞추면 이어지는 곳이 튀므로 그대로 씀
            shutil.copy(src, D + f'music/ogg/{n}.ogg'); subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', src, '-c:a', 'libmp3lame', '-b:a', '96k', D + f'music/mp3/{n}.mp3'], check=True); continue
        subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', src, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '1', D + f'music/ogg/{n}.ogg'], check=True)
        subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', src, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k', D + f'music/mp3/{n}.mp3'], check=True)
    shutil.copy(R + 'sound-map.json', D + 'sound-map.json')
    print(len(names), 'sfx,', len(mus), 'music')
main()
