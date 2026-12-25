"""joined.json → 작품/src/pages.json. 이름을 간판 글자로 줄이고, 비슷하게 생긴 이웃 가게 이름을 고른다."""
import json,re,sys
o=json.load(open('joined.json'))
EN={'seoul-seongdong':('seongsu','Seongsu','Seoul','성수'),'seoul-jongno':('jongno','Jongno','Seoul','종로'),'seoul-mapo':('mapo-hongdae','Mapo and Hongdae','Seoul','마포'),'seoul-yongsan':('yongsan-itaewon','Yongsan and Itaewon','Seoul','용산'),'seoul-jung':('euljiro','Euljiro and Myeongdong','Seoul','을지로'),'seoul-gangnam':('gangnam','Gangnam','Seoul','강남'),'seoul-seodaemun':('sinchon','Sinchon','Seoul','신촌'),'seoul-songpa':('songpa-jamsil','Songpa and Jamsil','Seoul','송파'),'seoul-gwangjin':('konkuk','Konkuk Univ. area','Seoul','건대'),'seoul-yeongdeungpo':('yeongdeungpo','Yeongdeungpo','Seoul','영등포'),'busan-haeundae':('haeundae','Haeundae','Busan','해운대'),'busan-seomyeon':('seomyeon','Seomyeon','Busan','서면'),'jeju':('jeju','Jeju','Beyond','제주'),'jeonju':('jeonju','Jeonju','Beyond','전주'),'gangneung':('gangneung','Gangneung','Beyond','강릉'),'incheon-songdo':('songdo','Songdo','Beyond','송도'),'yeosu':('yeosu','Yeosu','Beyond','여수')}
LOC='|'.join(re.search(r"LOC='(.*?)'",open('join.py').read())[1].split('|'))
def sign(n):
    n=re.sub(r'\s*[\(\[].*?[\)\]]','',n).strip()
    m=re.sub(r'\s*(본점|직영점|지점)$','',n); m=re.sub(rf'\s+\S*({LOC})\S*점$','',m); m=re.sub(rf'({LOC})점$','',m).strip()
    m=re.sub(rf'\s+({LOC})(본점|점)?$','',m).strip(); return m or n
pages=[]
for x in o:
    P=[]
    for r in x['rows']:
        if r['st'] not in('두번확인','한번확인') or r['said']<2: continue
        s=sign(r['name'])
        if not re.fullmatch(r'[가-힣0-9 ]{2,10}',s) or len(re.findall('[가-힣]',s))<2: continue
        if any(q['sign']==s for q in P): continue
        P.append(dict(ko=re.sub(r'\s*\(.*?\)','',r['name']),sign=s,addr=re.sub(r'^(서울특별시|부산광역시|인천광역시)',lambda m:m[0][:2],r['addr']),said=r['said'],two=r['st']=='두번확인'))
        if len(P)==10: break
    pages.append(dict(region=x['region'],slug=EN[x['region']][0],en=EN[x['region']][1],group=EN[x['region']][2],ko=EN[x['region']][3],kind='cafes' if 'cafes' in x['cat'] else 'korean-food',cat=x['cat'],of=x['of'],week=x['week'],q=x['q'],places=P))
    pool=[]
# 비슷하게 생긴 실제 이웃 이름
src=open('join.py').read().replace('\nmain()','\n'); g={}; exec(src,g)
rows=json.load(open(g['F']))
for p in pages:
    s,gu=g['AREA'][p['region']]
    names={re.sub(r'\s','',r[1]) for r in rows if r[7].startswith(s) and (not gu or f' {gu}' in ' '+r[7][:22])}
    names={n for n in names if re.fullmatch('[가-힣]{2,9}',n)}
    for q in p['places']:
        a=re.sub(r'\s','',q['sign'])
        def sc(n):
            if n==a or n in a or a in n: return -9
            return sum(c==d for c,d in zip(a,n))*2+len(set(a)&set(n))-abs(len(a)-len(n))*2
        q['decoy']=sorted(sorted(names),key=sc,reverse=True)[:2]
json.dump(pages,open(sys.argv[1] if len(sys.argv)>1 else '../src/pages.json','w'),ensure_ascii=False,indent=1)
print(len(pages),[len(p['places']) for p in pages],sum(q['two'] for p in pages for q in p['places']))
for p in pages[:6]: print(p['slug'],p['kind'],[(q['ko'],q['sign'],q['said'],q['decoy']) for q in p['places']])
