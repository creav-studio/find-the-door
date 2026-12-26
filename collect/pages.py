"""joined.json → ../src/pages.json. 간판 글자로 줄인 이름, 층, 비슷하게 생긴 이웃 이름, 이번 주에 처음 나온 가게를 적는다."""
import json,re,collections,pathlib
from join import F,AREA,LOC,WEEKS
EN={'seoul-seongdong':('seongsu','Seongsu','Seoul','성수'),'seoul-jongno':('jongno','Jongno','Seoul','종로'),'seoul-mapo':('mapo-hongdae','Mapo and Hongdae','Seoul','마포'),'seoul-yongsan':('yongsan-itaewon','Yongsan and Itaewon','Seoul','용산'),'seoul-jung':('euljiro','Euljiro and Myeongdong','Seoul','을지로'),'seoul-gangnam':('gangnam','Gangnam','Seoul','강남'),'seoul-seodaemun':('sinchon','Sinchon','Seoul','신촌'),'seoul-songpa':('songpa-jamsil','Songpa and Jamsil','Seoul','송파'),'seoul-gwangjin':('konkuk','Konkuk Univ. area','Seoul','건대'),'seoul-yeongdeungpo':('yeongdeungpo','Yeongdeungpo','Seoul','영등포'),'busan-haeundae':('haeundae','Haeundae','Busan','해운대'),'busan-seomyeon':('seomyeon','Seomyeon','Busan','서면'),'jeju':('jeju','Jeju','Beyond','제주'),'jeonju':('jeonju','Jeonju','Beyond','전주'),'gangneung':('gangneung','Gangneung','Beyond','강릉'),'incheon-songdo':('songdo','Songdo','Beyond','송도'),'yeosu':('yeosu','Yeosu','Beyond','여수')}
core=lambda n:re.sub(r'\s*[\(\[].*?[\)\]]','',n).strip()
def sign(n):
    n=core(n);m=re.sub(r'\s*(본점|직영점|지점)$','',n);m=re.sub(rf'\s+\S*({LOC})\S*점$','',m);m=re.sub(rf'({LOC})점$','',m).strip()
    return re.sub(rf'\s+({LOC})(본점|점)?$','',m).strip() or n
def floor(v):
    """상가 정보의 층. 1층과 모르는 층은 비운다. 지·B 는 지하."""
    v=str(v or '').strip()
    if re.match('지|B|b|-',v): return 'B'
    return v if re.fullmatch(r'\d{1,2}',v) and v not in('0','1') else ''
def seen():
    """질문마다 앞선 주에 나온 가게 id, 그리고 이름마다 AI 가 추천한 도시."""
    old=collections.defaultdict(set);city=collections.defaultdict(set);now=collections.defaultdict(set)
    for w in WEEKS:
        for f in pathlib.Path(w).glob('*.json'):
            cat,reg=f.stem.split('--')
            for r in json.loads(f.read_text())['responses']:
                for e in r['entities']:
                    (now if w==WEEKS[-1] else old)[cat,reg].add(e['id']);city[core(e['name'])].add(AREA[reg][0])
    return old,now,city
def main():
    old,now,city=seen();pages=[];dropped=[]
    for x in json.load(open('joined.json')):
        P=[];N=[];qk=(x['cat'],x['region'])
        for r in x['rows']:
            if r['st'] not in('두번확인','한번확인'): continue
            # 같은 이름을 여러 도시에 추천했고 답변에 적힌 주소로 확인되지 않으면, 이름만 같은 동네 가게일 수 있다
            if len(city[core(r['name'])])>1 and r['st']!='두번확인': dropped.append((x['region'],r['name']));continue
            s=sign(r['name']);fresh=r['id'] in now[qk] and r['id'] not in old[qk]
            if not re.fullmatch(r'[가-힣0-9 ]{2,10}',s) or len(re.findall('[가-힣]',s))<2 or any(q['sign']==s for q in P+N): continue
            q=dict(ko=core(r['name']),gr=r['slug'],sign=s,addr=re.sub(r'^(서울특별시|부산광역시|인천광역시)',lambda m:m[0][:2],r['addr']),said=r['said'],two=r['st']=='두번확인',floor=floor(r['floor']),known=bool(str(r['floor'] or '').strip()),lat=round(float(r['lat']),5),lng=round(float(r['lng']),5))
            if fresh: q['new']=True
            if r['said']>1 and len(P)<10: P.append(q)
            elif fresh and len(N)<3: N.append(q)
        e=EN[x['region']]
        pages.append(dict(region=x['region'],slug=e[0],en=e[1],group=e[2],ko=e[3],kind='cafes' if 'cafes' in x['cat'] else 'korean-food',cat=x['cat'],of=x['of'],week=x['week'],q=x['q'],places=P+N))
    rows=json.load(open(F))
    for p in pages:
        s,gu=AREA[p['region']]
        names={re.sub(r'\s','',r[1]) for r in rows if r[7].startswith(s) and (not gu or f' {gu}' in ' '+r[7][:22])}
        names=sorted(n for n in names if re.fullmatch('[가-힣]{2,9}',n))
        for q in p['places']:
            a=re.sub(r'\s','',q['sign'])
            sc=lambda n:-9 if n==a or n in a or a in n else sum(c==d for c,d in zip(a,n))*2+len(set(a)&set(n))-abs(len(a)-len(n))*2
            q['decoy']=sorted(names,key=sc,reverse=True)[:2]
    json.dump(pages,open('../src/pages.json','w'),ensure_ascii=False,indent=1)
    A=[q for p in pages for q in p['places']]
    print(len(pages),'쪽',len(A),'곳, 이번 주 처음',sum('new' in q for q in A),', 층 아는 곳',sum(q['known'] for q in A),', 1층 아닌 곳',sum(bool(q['floor']) for q in A),', 도시가 엇갈려 뺀 이름',len(dropped),dropped)
if __name__=='__main__': main()
