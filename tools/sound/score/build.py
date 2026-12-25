"""배경 음악 2차(2026-12-25) 만들기: 악기 녹음 받기 → 연주 → assets/sounds/music/score_*.ogg 와 manifest.json
쓰기: python3 tools/sound/score/build.py [title hangar map seoul1 seoul2 seoul3 lose ending open bridge]
그다음: python3 tools/sound/sound_map.py score_title …(새로 만든 이름)
필요: pip install numpy scipy numba soundfile pyloudnorm, ffmpeg. 처음 한 번은 녹음 1081개(약 100MB)를 받음
곡 = n_*.py, 편곡 부품 = kit2.py, 주제 선율·악기 = theme.py, 연주 엔진 = orch.py, 녹음 목록(모두 Freesound CC0) = samples.json"""
import os,sys,json,subprocess
from concurrent.futures import ThreadPoolExecutor as T
H=os.path.dirname(os.path.abspath(__file__));W=os.environ.setdefault('MUSIC_WORK','/tmp/w');R=os.path.join(H,'../../../assets/sounds/')
for d in('smp','npy','out'):os.makedirs(f'{W}/{d}',exist_ok=True)
L={'title':('제목',True,'제목 화면. 차가운 도시에서 시작해 저항군의 노래로 커졌다가 다시 식음'),'hangar':('조립',True,'로비·격납고. 불 꺼진 정비창의 낮은 피아노와 첼로'),'map':('지도',True,'작전 지도. 낮은 맥박과 먼 호른'),
 'seoul1':('전투',True,'잿빛 골목(낮, 을지로). 메마르고 좁음, 순찰대의 쇳소리 발걸음'),'seoul2':('전투',True,'끊어진 다리(노을, 청계천). 물결 같은 셋잇단 현과 먼 종'),'seoul3':('보스',True,'어둑시니의 밤(밤비, 서울역). 반음으로 부딪히는 낮은 덩어리와 합창, 끝에 저항군의 노래'),
 'lose':('패배',True,'진 이유 화면. 느린 피아노와 첼로'),'ending':('엔딩',False,'서울 탈환 41초. 정적에서 따뜻해지고 마지막에 불안한 한 음'),'open':('이야기',False,'이야기 시작 25초. 차갑고 조용하다가 끝 6초에 결의'),'bridge':('이야기',False,'스테이지 사이 8초. 낮은 긴장')}
def fetch():
    s=json.load(open(f'{H}/samples.json'))
    def f(x):
        p=f'{W}/smp/{x[0]}.ogg'
        if not os.path.exists(p) or os.path.getsize(p)<500:subprocess.run(['curl','-sf','--retry','3','-m','60','-o',p,x[1]],check=True)
    with T(12) as t:list(t.map(f,[(a[1],a[4]) for a in s['sel']]+[(a[0],a[3]) for a in s['kit']]))
    if not os.path.exists(f'{W}/index.json'):subprocess.run([sys.executable,f'{H}/prep.py'],check=True)
def one(n):
    a=[f'{H}/n_{n}.py'] if os.path.exists(f'{H}/n_{n}.py') else [f'{H}/n_rest.py',n]
    r=subprocess.run([sys.executable,*a],capture_output=True,text=True);assert r.returncode==0,r.stderr
    o=os.path.abspath(f'{R}music/score_{n}.ogg');subprocess.run(['ffmpeg','-v','error','-y','-i',f'{W}/out/{n}.wav','-c:a','libvorbis','-q:a','3',o],check=True);return r.stdout
if __name__=='__main__':
    N=sys.argv[1:] or list(L);fetch()
    with T(3) as t:
        for o in t.map(one,N):print(o,end='')
    p=R+'manifest.json';m=json.load(open(p));mus={e['name']:e for e in m['music']}
    for n in N:
        k='score_'+n;role,loop,ko=L[n];mus[k]=dict(name=k,role=role,title=k,author='로봇 투기장 (직접 작곡, 악기 녹음 Freesound CC0)',license='CC0',url='https://freesound.org/people/sgossner/',loop=loop,ko=ko,level='맞춤',ogg=f'music/{k}.ogg')
    m['music']=list(mus.values());json.dump(m,open(p,'w'),ensure_ascii=False,indent=1)
