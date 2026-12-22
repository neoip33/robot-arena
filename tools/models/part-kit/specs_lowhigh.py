# 저·고등급 parts.json -> 변환 규격 파일들.  specs_lowhigh.py low|high parts.json 규격폴더 [부위,부위]
import sys, os, json
mode, src, dst = sys.argv[1:4]; want = (sys.argv[4] if len(sys.argv) > 4 else 'head,weapon,shield').split(',')
here = os.path.dirname(os.path.abspath(__file__)); os.makedirs(dst, exist_ok=True)
K = {'머리': 'head', '무기': 'weapon', '방패': 'shield', '하체': 'legs', '바디': 'body'}
d = json.load(open(src)); L = d['parts'] if mode == 'low' else d; cnt = {}
KEY = {'근접': 'melee', '소구경포': 'gun', '대구경포': 'cannon', '화학(화염)': 'fire', '화학(전기)': 'volt', '화학(부식)': 'acid', '화학(빙결)': 'ice', '미사일': 'missile'}
for x in L:
    if mode == 'low':
        kind = K[x['부위']]
        if kind not in want: continue
        so = {('mount' if k == 'side' else k): v for k, v in x['sockets'].items()}
        for k, v in x['joints'].items():
            if v and not isinstance(v[0], list): so[k] = {'pos': v}
            elif v:
                for i, p in enumerate(v): so[k if i == 0 else f'{k}_{i+1}'] = {'pos': p}
        nodes = {n: {'pivot': v['pivot']} for n, v in x['nodes'].items() if n != 'base' and not n.startswith('armor_')}
        b = {'head': 'head', 'shield': 'shield'}.get(kind) or KEY.get(x['종류'], x['종류']); n = f"{b}-{float(x['등급'])}"
        cnt[n] = cnt.get(n, 0) + 1
        if kind == 'head': n += '-' + 'abc'[cnt[n] - 1]
        s = dict(name=n, title=x['이름'], star=x['등급'], source=f"{here}/design_low.py:{x['이름']}"); s['class'] = x['종류']; s['paint'] = 'paint|worn'
    else:
        kind = x['part']
        if kind not in want: continue
        so = dict(x['sockets'])
        for i, p in enumerate(x.get('muzzles') or []): so['muzzle' if i == 0 else f'muzzle_{i+1}'] = {'pos': p}
        nodes = {n: {'pivot': v['pivot']} for n, v in x['moving_nodes'].items()}
        s = dict(name=x['id'], title=x['name'], star=x['star'], source=f"{here}/design_high.py:{x['id']}"); s['class'] = x['type']
    s.update(kind='weapon' if kind == 'shield' else kind, sockets=so, nodes=nodes, auto_muzzle=kind == 'weapon' and s['class'] != '근접')
    json.dump(s, open(f"{dst}/{s['name']}.json", 'w'), ensure_ascii=False, indent=1); print(s['name'], s['title'], list(nodes))
