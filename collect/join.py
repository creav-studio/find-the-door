"""GenRank 가게 이름을 공공 상가 주소와 잇고, AI 답변에 적힌 주소와 대조한다.
두번확인: 공공자료 한 곳 + AI 답변 주소 일치 / 한번확인: 공공자료 한 곳, 답변엔 주소 없음 / 버림: 어긋남·여러 곳·없음"""
import json,re,pathlib,collections,glob
import os
F=os.environ.get('SHOPS','shops.json') # 상가 자료: [번호, 상호, 지점, 구분, 업종, 위도, 경도, 도로명주소, 층] 목록
AREA={'seoul-seongdong':('서울','성동구'),'seoul-jongno':('서울','종로구'),'seoul-mapo':('서울','마포구'),'seoul-yongsan':('서울','용산구'),'seoul-jung':('서울','중구'),'seoul-gangnam':('서울','강남구'),'seoul-seodaemun':('서울','서대문구'),'seoul-songpa':('서울','송파구'),'seoul-gwangjin':('서울','광진구'),'seoul-yeongdeungpo':('서울','영등포구'),'busan-haeundae':('부산','해운대구'),'busan-seomyeon':('부산','부산진구'),'jeju':('제주',''),'jeonju':('전북','전주시'),'gangneung':('강원','강릉시'),'incheon-songdo':('인천','연수구'),'yeosu':('전남','여수시')}
LOC='성수동|성수|서울숲|뚝섬|종로|광화문|익선|북촌|삼청|안국|인사동|홍대|합정|망원|연남|상수|마포|용산|이태원|한남|을지로|명동|충무로|강남역|강남|역삼|신사|압구정|청담|신촌|이대|연희|잠실|송파|송리단길|석촌|건대입구|건대|영등포|여의도|문래|타임스퀘어|해운대|센텀|서면|전포|부산|제주시|제주|애월|서귀포|전주|한옥마을|강릉|경포|안목|송도|여수|서울'
nz=lambda s:re.sub(r"[()\[\]\s·.\-&'’,_/]",'',s).lower()
def keys(s):
    out=set()
    for p in {s,re.sub(r'\(.*?\)','',s),*re.findall(r'\((.*?)\)',s)}:
        k=nz(p); k2=re.sub(r'(본점|직영점|지점|점)$','',k) if len(k)>3 else k
        k3=re.sub(rf'({LOC})$','',k2); k4=re.sub(rf'^({LOC})','',k3)
        out|={k,k2,k3,k4}
    return {k for k in out if len(k)>=2 and not re.fullmatch(rf'({LOC})(본점|점)?|본점|카페|cafe',k)}
ROAD=re.compile(r'([가-힣]+\d*(?:대로|로|길)(?:\d+[가-힣]?길|\d+번길)?|[가-힣]+\d+[가-힣]?(?:길|로))\s?(\d+(?:-\d+)?)(?![\d,]*\s?(?:원|분|시|층|호|가|번|길|m|km|%|~|∼))(?!\d)')
road=lambda a:{(m[0],m[1]) for m in ROAD.findall(re.sub(r'(로|길)\s+(\d+(?:번길|가길|길))',r'\1\2',re.sub(r'(\d+)\s+(번길|길)',r'\1\2',a)))}
def said_addr(d,e):
    got=collections.Counter()
    for r in d['responses']:
        t=r['response_text'] or ''; ns=[x['name'] for x in r['entities']]
        if e['id'] not in [x['id'] for x in r['entities']]: continue
        core=lambda n:re.sub(r'\s*\(.*?\)','',n); my=core(e['name'])
        ps=[m.start() for m in re.finditer(re.escape(my),t)] or [m.start() for m in re.finditer(re.escape(my.split()[0]),t)] if my else []
        stop=sorted(m.start() for n in ns if core(n) and core(n)!=my for m in re.finditer(re.escape(core(n)),t))
        for p in ps:
            q=min([x for x in stop if x>p+1]+[p+450]); got.update(road(t[p:min(q,p+450)]))
    return got
WEEKS=sorted(glob.glob('raw/20*')) # 오래된 주부터
def main():
    by=collections.defaultdict(list)
    A=collections.defaultdict(list)
    for k,(s,g) in AREA.items(): A[(s,g)].append(k)
    for r in json.load(open(F)):
        a=r[7]
        for (s,g),ks in A.items():
            if a.startswith(s) and (not g or f' {g}' in ' '+a[:22]):
                for k in ks: by[k].append(r)
    out=[];S=collections.Counter()
    for reg in AREA:
        ix=collections.defaultdict(dict)
        for r in by[reg]:
            for k in keys(r[1])|(keys(r[1]+r[2]) if r[2] else set()): ix[k][r[0]]=r
        for cat in('places-cafes','places-dining-korean'):
            d=json.load(open(f'{WEEKS[-1]}/{cat}--{reg}.json')); C=d['cells_4w']['cells']
            said=collections.Counter();n={}
            for c in C: said[c['entity_id']]+=c['mentions']; n[c['model_id']]=c['trials']
            of=sum(n.values()); rows=[]
            for e in sorted(d['entities'],key=lambda e:-said[e['id']]):
                if said[e['id']]<1: continue
                hit={}
                for k in sorted(keys(e['name']),key=len,reverse=True):
                    if ix.get(k): hit=ix[k]; break
                addrs={r[7]:r for r in hit.values()}; ai=said_addr(d,e)
                agree={a:r for a,r in addrs.items() if road(a)&set(ai)}
                if len(agree)==1: st='두번확인'; r=list(agree.values())[0]
                elif len(addrs)==1 and not ai: st='한번확인'; r=list(addrs.values())[0]
                else: st='어긋남' if addrs and ai else '여러곳' if len(addrs)>1 else '없음'; r=None
                S[cat[7:13],st]+=1
                rows.append(dict(id=e['id'],slug=e['slug'],name=e['name'],said=said[e['id']],st=st,db=r and [r[1],r[2],r[4]],addr=r and r[7],floor=r and str(r[8] or ''),lat=r and r[5],lng=r and r[6],ai=[' '.join(x) for x in ai][:3],cand=list(addrs)[:3]))
            out.append(dict(region=reg,cat=cat,of=of,week=d['week_start'],q=d['question']['text'],rows=rows))
            c=collections.Counter(x['st'] for x in rows); print(reg,cat[7:13],len(by[reg]),dict(c))
    json.dump(out,open('joined.json','w'),ensure_ascii=False,indent=1); print(S)
if __name__=='__main__': main()
