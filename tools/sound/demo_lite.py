# 데모 아티팩트용 가벼운 소리 묶음: assets/sounds-lite/ (sound-map.json + demo/...)
# 3D 전투(prototype/sound3.js)가 쓰는 키만 남기고, 키마다 파일은 최대 3개, 음악은 전투에 나오는 5역할만 낮은 음질로.
import json, os, shutil, subprocess, re
H = os.path.dirname(os.path.abspath(__file__)) + '/../../'
SRC = H + 'assets/sounds/'; OUT = H + 'assets/sounds-lite/'
m = json.load(open(SRC + 'sound-map.json'))
DROP = re.compile(r'^(gacha\.|merge\.|crowd\.|part\.|overload|elem\.|salvo\.|missile\.|tree\.|track\.start|hydraulic|servo|turret|coverBroken\.missile|cover\.glass|ui\.(hover|scan|notify|confirm|back|error|close)|fly\.|empty|step\.heavy$|amb\.|base\.|ai\.|yokai\.|nation\.)')
KEEP_FILES = 3
ev = {}
for k, e in m['events'].items():
    if DROP.match(k) and k != 'step.heavy': continue
    e = dict(e); e['files'] = e['files'][:KEEP_FILES]; ev[k] = e
ev['step.heavy'] = dict(m['events']['step.heavy'])
mus = {r: m['music'][r] for r in ('battle', 'boss', 'final', 'win', 'lose') if r in m['music']}
for r in mus: mus[r] = {k: v for k, v in mus[r].items() if k != 'alt'}
out = dict(m, events=ev, music=mus, note='데모 아티팩트용 가벼운 묶음. 전체는 assets/sounds/')
shutil.rmtree(OUT, ignore_errors=True)
for sub in ('sfx/ogg', 'sfx/mp3', 'music/ogg', 'music/mp3'): os.makedirs(OUT + 'demo/' + sub)
json.dump(out, open(OUT + 'sound-map.json', 'w'), ensure_ascii=False, indent=1)
names = sorted({f for e in ev.values() for f in e['files']})
for n in names:
    for x in ('ogg', 'mp3'): shutil.copy(SRC + f'sfx/{x}/{n}.{x}', OUT + f'demo/sfx/{x}/{n}.{x}')
mn = sorted({v[k] for v in mus.values() for k in ('file', 'intro') if k in v})
for n in mn:
    s = SRC + f'music/{n}.ogg'
    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', s, '-ac', '2', '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '0', OUT + f'demo/music/ogg/{n}.ogg'], check=True)
    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', s, '-ac', '2', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '80k', OUT + f'demo/music/mp3/{n}.mp3'], check=True)
print(len(ev), 'keys,', len(names), 'sfx,', len(mn), 'music')
