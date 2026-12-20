# 데모용 기본 배정(sound-map.json)과 작은 묶음(assets/sounds/demo/) 만들기
import json, os, subprocess, shutil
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
  'hit.pen.근접':  v(['melee_hit_heavy_1','melee_hit_heavy_2'], 1.0, .05, 2),
  'hit.bounce':    v(['ricochet_1','ricochet_2','ricochet_3'], .8, .07, 3),
  'hit.bounce.근접': v(['melee_hit_light_1','melee_hit_light_2'], .8, .05, 2),
  'hit.block':     v(['shield_block_1','shield_block_2'], .9, .05, 3, note='방패가 막음'),
  'hit.chem':      v(['corrode_hit'], .8, .05, 3, note='속성을 알면 fire_ignite / elec_hit / corrode_hit / ice_hit'),
  'hit.cover':     v(['debris_1','debris_2'], .7, .06, 3, note='엄폐물·건물이 대신 맞음'),
  'hit.miss':      v(['miss_ground'], .5, .08, 3, note='대구경·미사일만. 소구경 빗나감은 소리 없음'),
  'hit.dodge':     v(['melee_swing_light_1'], .3, .1, 2, note='탄이 옆을 스침(선택)'),
  'explode.small': v(['explosion_small_1','explosion_small_2'], .9, .06, 3, note='대구경 관통·미사일 명중'),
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
  'step.heavy':    v(['step_heavy_1','step_heavy_2'], .6, .05, 2, note='과적·대형'),
  'track':         v(['track_loop'], .45, 0, 2, loop=True, note='캐터필러, 속도에 맞춰 재생 속도 0.8~1.2'),
  'servo':         v(['servo_1','servo_2','servo_3'], .3, .08, 2, note='방향 바꿀 때'),
  'turret':        v(['turret_turn_loop'], .3, 0, 2, loop=True),
  'land':          v(['land'], .8, .05, 1), 'intro': v(['entrance'], .9, 0, 1, note='등장'),
  # 경기·연출·화면
  'round':         v(['round_start_bell','voice_fight'], 1.0, 0, 1),
  'end':           v(['voice_winner'], 1.0, 0, 1, note='그다음 음악 win/lose'),
  'ult.ready':     v(['ult_ready'], .9, 0, 1), 'ult.cutin': v(['cutin_whoosh'], 1.0, 0, 1),
  'ult.charge':    v(['ult_charge'], 1.0, 0, 1), 'ult.freeze': v(['ult_freeze'], .9, 0, 1),
  'ult.boom':      v(['explosion_large_2'], 1.0, 0, 1), 'dmg.count': v(['dmg_count'], .6, .1, 8),
  'ui.click': v(['ui_click'], .6, 0, 3), 'ui.back': v(['ui_back'], .6, 0, 2), 'ui.error': v(['ui_error'], .6, 0, 1),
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
  'ui.hover': v(['ui_hover'], .4, 0, 2), 'ui.confirm': v(['ui_confirm'], .6, 0, 1), 'ui.click': v(['ui_click_2','ui_click'], .6, 0, 3),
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
MUSIC['win'] = {'file': 'win_victory_sting', 'loop': False}
MUSIC['ult_finish'] = {'file': 'ending_epic_choir', 'loop': False, 'note': '경기를 끝내는 결정타 연출(5~8초)에서 앞부분만'}
RULES = {'maxVoices': 16, 'busVol': {'music': .55, 'sfx': .9, 'ui': .7},
  'speed': '×2·×4 배속에서는 같은 키를 0.06초 안에 다시 부르면 무시, 발걸음·탄피는 끔',
  'format': 'canPlayType("audio/ogg")가 되면 ogg, 아니면 mp3(사파리). 반복 소리는 Web Audio loop로',
  'distance': '카메라에서 먼 로봇의 소리는 vol × 0.6, 좌우 팬은 화면 x 위치로 -0.6~0.6'}
def main():
    names = sorted({f for e in EV.values() for f in e['files']})
    for n in names: assert os.path.exists(R + f'sfx/ogg/{n}.ogg'), n
    out = {'version': 1, 'note': '데모 기본 배정(윤호가 플레이 영상으로 보고 바꿀 수 있게 임시로 정함). 파일 경로는 assets/sounds/demo/ 기준', 'rules': RULES, 'music': MUSIC, 'events': EV}
    json.dump(out, open(R + 'sound-map.json', 'w'), ensure_ascii=False, indent=1)
    D = R + 'demo/'; shutil.rmtree(D, ignore_errors=True)
    for sub in ('sfx/ogg', 'sfx/mp3', 'music/ogg', 'music/mp3'): os.makedirs(D + sub)
    for n in names:
        shutil.copy(R + f'sfx/ogg/{n}.ogg', D + f'sfx/ogg/{n}.ogg'); shutil.copy(R + f'sfx/mp3/{n}.mp3', D + f'sfx/mp3/{n}.mp3')
    mus = sorted({m[k] for m in MUSIC.values() for k in ('file', 'intro') if k in m})
    for n in mus:
        src = R + f'music/{n}.ogg'
        subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', src, '-c:a', 'libvorbis', '-q:a', '1', D + f'music/ogg/{n}.ogg'], check=True)
        subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', src, '-c:a', 'libmp3lame', '-b:a', '96k', D + f'music/mp3/{n}.mp3'], check=True)
    shutil.copy(R + 'sound-map.json', D + 'sound-map.json')
    print(len(names), 'sfx,', len(mus), 'music')
main()
