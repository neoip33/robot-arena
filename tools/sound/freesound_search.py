import re,sys,json,subprocess,html,os,urllib.parse
def get(u):
    return subprocess.run(['curl','-s','-m','40',u],capture_output=True,text=True).stdout
def search(q,n=8,maxdur=15,page=1):
    u=f"https://freesound.org/search/?q={urllib.parse.quote_plus(q)}&f=license:%22Creative+Commons+0%22&s=Downloads+(most+first)&page={page}"
    t=get(u); out=[]
    for m in re.finditer(r'<div\s+class="bw-player"([^>]*)>',t):
        a=dict(re.findall(r'data-([a-z-]+)="([^"]*)"',m.group(1)))
        if 'sound-id' not in a: continue
        d=float(a.get('duration',0))
        if d>maxdur: continue
        out.append(dict(id=a['sound-id'],user=a['username'],title=html.unescape(a.get('title','')),dur=round(d,2),dl=int(a.get('num-downloads',0)),ogg=a['ogg'].replace('-lq.','-hq.'),q=q))
        if len(out)>=n: break
    return out
def lic_ok(s):
    t=get(f"https://freesound.org/people/{s['user']}/sounds/{s['id']}/")
    return ('publicdomain/zero' in t) and ('licenses/by' not in t.split('publicdomain/zero')[0][-3000:])
if __name__=='__main__':
    cfg=json.load(open(sys.argv[1])); res=[]
    for cat,qs in cfg.items():
        for q in qs:
            maxdur=60 if any(k in q for k in ('loop','crowd','ambience','rumble')) else 15
            for s in search(q,8,maxdur):
                if not lic_ok(s): print('NOT CC0',s['id'],s['title']); continue
                p=f"/tmp/dl/fs/{s['id']}.ogg"
                if not os.path.exists(p): subprocess.run(['curl','-s','-m','60','-o',p,s['ogg']])
                s['cat']=cat; s['path']=p; res.append(s)
            print(cat,q,len(res),flush=True)
    json.dump(res,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
