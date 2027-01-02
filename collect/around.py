"""가게 문 앞 50m 안에 다른 식당과 카페가 몇 곳 있는지, AI 가 그 가게를 말할 때 주소도 말했는지 센다 → ../src/around.json
주변: 상가 정보에 등록된 식당, 카페, 술집의 수와 이름(names, 가까운 순서). 이름이 같은 곳은 한 번만 센다. 좌표는 건물마다 하나라 같은 건물의 가게는 한 점에 모인다.
주소: 이름이 나온 곳부터 다음 가게 이름 전까지(길어도 450자) 도로명 주소나 지번 주소가 하나라도 있거나 네이버·카카오·구글 지도 링크가 있으면 알려 준 것으로 친다. 다른 뜻의 숫자가 걸려도 알려 준 것으로 치므로 '알려 주지 않음'은 적게 센 값이다."""
import bisect,json,re,unicodedata,math,collections,pathlib,random,statistics,sys
from join import F,WEEKS,ROAD,nz
from pages import core
R=50
LOT=re.compile(r'[가-힣]+\d?(?:동|가|리)\s?\d+(?:-\d+)?(?!\d*\s?(?:원|분|시|층|호|가지|번 ?출구|m|km|%|~|명|개|년|월|곳))')
# 번지 없이 '을지로14길'처럼 길 이름만 말해도 알려 준 것으로 친다
MAP=re.compile(r'[가-힣]+로\d+[가-힣]*길|map\.naver|naver\.me|map\.kakao|kko\.to|google\.[a-z.]+/maps|maps\.(?:google|app)')
# 화면에 보일 문장. 원문에 그대로 있을 때만 쓴다
QUOTE=('분카샤','골목 구석에 있어서 찾아가기 힘들었다는 후기가 있어요','It is tucked away in an alley, and reviewers say it was hard to find')
# 화면(match.js)은 읽은 글자에서 숫자를 떼고 비교하므로 여기서도 뗀다: '153부대찌게'와 '부대찌게'는 같은 이름으로 본다
letters=lambda s:re.sub(r'[^가-힣a-z]','',unicodedata.normalize('NFKC',s).lower())
bare=lambda s:re.sub(r'[^가-힣A-Za-z0-9]','',s).lower()
key=lambda q:q['sign']+'|'+q['addr']
def around(P):
    G=collections.defaultdict(list)
    for r in json.load(open(F)):
        if r[5] and r[6]: G[int(float(r[5])*1000),int(float(r[6])*1000)].append((re.sub(r'\s','',r[1]),float(r[5]),float(r[6]),r[1].strip()))
    out={}
    for q in P:
        la,lo=q['lat'],q['lng'];me={re.sub(r'\s','',q[k]) for k in('ko','sign')};N={}
        for a in(-1,0,1):
            for b in(-1,0,1):
                for n,y,x,show in G.get((int(la*1000)+a,int(lo*1000)+b),()):
                    dx,dy=(x-lo)*111320*math.cos(math.radians(la)),(y-la)*111320
                    d=math.hypot(dx,dy)
                    if d<=R and any(bare(m) in bare(n) and(len(bare(m))>2 or d<=10) for m in me): continue # '솥내음종로인점'처럼 지점 이름이 붙은 자기 가게
                    if d<=R and n not in me: N.setdefault(n,(round(d),show))
        out[key(q)]=dict(n=len(N),names=[s for _,s in sorted(N.values())])  # 가까운 순서
    # 보이면 거의 다 왔다고 알릴 이웃: 전국 어디든 100m 넘게 떨어진 곳에 같은 이름이나 그 이름으로 시작하는 가게(체인점)가 있으면 뺀다
    # '만선타운1, 2, 3'처럼 이웃끼리 이름이 겹쳐도 어느 가게인지 가릴 수 없어 뺀다
    A=sorted((letters(n),y,x) for v in G.values() for n,y,x,_ in v)
    for q in P:
        o=out[key(q)];la,lo=q['lat'],q['lng'];o['only']=[]
        for s in o['names']:
            b=letters(s);i=bisect.bisect_left(A,(b,));alone=len(b)>2 and not any(n!=s and (letters(n).startswith(b) or letters(n) and b.startswith(letters(n))) for n in o['names'])
            while alone and i<len(A) and A[i][0].startswith(b):
                _,y,x=A[i];i+=1
                alone=math.hypot((x-lo)*111320*math.cos(math.radians(la)),(y-la)*111320)<=100
            if alone: o['only'].append(s)
    return out
def spoken(t,name,others):
    """답변에서 이 가게를 말한 부분"""
    ps=[m.start() for m in re.finditer(re.escape(name),t)];stop=sorted(m.start() for n in others for m in re.finditer(re.escape(n),t))
    return [t[p:min([x for x in stop if x>p+1]+[p+450])] for p in ps]
def main():
    PG=json.load(open('../src/pages.json'));P=list({key(q):q for p in PG for q in p['places']}.values());O=around(P)
    # 화면에 있는 가게마다: 같은 지역 질문의 모든 주 답변에서 말한 횟수와 주소를 말한 횟수
    want=collections.defaultdict(dict);quote=None
    for p in PG:
        for q in p['places']: want[f"{p['cat']}--{p['region']}"][key(q)]=nz(q['sign'])
    c=collections.Counter();S=[]
    for w in WEEKS:
        for f in sorted(pathlib.Path(w).glob('*.json')):
            for r in json.loads(f.read_text())['responses']:
                t=r['response_text'] or ''
                if not t: continue
                names={core(e['name']) for e in r['entities']}-{''}
                for e in r['entities']:
                    n=core(e['name'])
                    if not n: continue
                    seg=spoken(t,n,{x for x in names if x!=n and x not in n and n not in x})
                    if not seg: c['본문에 이름 표기가 다름']+=1;continue
                    hit=any(ROAD.search(s) or LOT.search(s) or MAP.search(s) for s in seg);c['named']+=1;c['addr']+=hit;S.append((hit,n,seg[0][:200].replace('\n',' / ')))
                # 가게마다: 같은 가게가 '익선애뜻', '익선애뜻 IK seon atteut'처럼 다른 표기로 나와도 한 가게로 묶는다
                for k,n in want[f.stem].items():
                    mine={core(e['name']) for e in r['entities'] if n in nz(e['name'])}-{''}
                    if not mine: continue
                    at=[m.start() for x in mine for m in re.finditer(re.escape(x),t)]
                    rest={x for x in names if n not in nz(x)}
                    hit=any(ROAD.search(z) or LOT.search(z) or MAP.search(z) for x in mine for z in spoken(t,x,rest)) or not at
                    o=O[k];o['named']=o.get('named',0)+1;o['told']=o.get('told',0)+hit
                if QUOTE[1] in t: quote=dict(sign=QUOTE[0],ko=QUOTE[1],en=QUOTE[2],q=f.stem,week=w[-10:])
    v=sorted(o['n'] for o in O.values());A=[o for o in O.values() if o.get('named')]
    d=dict(r=R,shops=len(v),mid=statistics.median_low(v),many=sum(x>=20 for x in v),alone=sum(x==0 for x in v),named=c['named'],addr=c['addr'],never=sum(o['told']==0 for o in A),seen=len(A),quote=quote,each=O)
    json.dump(d,open('../src/around.json','w'),ensure_ascii=False,separators=(',',':'))
    print({k:x for k,x in d.items() if k!='each'},dict(c))
    if '--sample' in sys.argv:
        random.seed(3)
        for h in(True,False):
            print('\n주소 말함' if h else '\n주소 말하지 않음')
            for x in random.sample([s for s in S if s[0]==h],22): print(' ',x[1],'|',x[2])
if __name__=='__main__': main()
