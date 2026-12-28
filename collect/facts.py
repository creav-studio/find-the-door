"""보관한 모든 주의 답변에서 화면에 적을 사실을 센다 → ../src/fact.json
1) AI 가 가게 간판을 말한 횟수  2) 1층이 아닌 가게  3) 주소가 하나뿐인 가게를 다른 동네에 추천한 경우"""
import json,re,pathlib,collections
from join import F,AREA,WEEKS,nz
from pages import core
IDIOM=re.compile(r'(?:의|대표) 간판|간판 ?(?:메뉴|스타|요리)') # "K푸드의 간판"처럼 대표라는 뜻
NONE=re.compile(r'간판(?:이|은|도)? ?(?:거의 ?)?없')
# lit 은 간판을 말한 답변이 전체 답변에서 몇 번째인지다(오래된 주부터). 첫 화면 그림에 쓴다
# 화면에 보일 문장. 원문에 그대로 있을 때만 쓴다: 이름, 원문, 영어
SHOW=[('호텔수선화','간판이 거의 없는 오래된 건물의 4층','Fourth floor of an old building with hardly any sign'),('템플오브템포','간판 없이 문에 로고만 있는 독특한 곳','No sign, only a logo on the door'),('커피사','간판 없이 골목 안쪽 입구를 찾아 들어가야 해서','No sign, you have to find the way in down an alley')]
FLOOR=re.compile(r'(?:\d+|[일이삼사오육칠팔구]) ?층|지하|루프탑|\bB\d|\dF\b',re.I)
def floors(P):
    """1층이 아닌 가게를 말한 횟수와, 이름이 나온 줄부터 세 줄 안에 층이 한 번도 없는 횟수. 층이라는 말이 있으면 다른 뜻이어도 말한 것으로 쳐서 적게 센다"""
    up={(f"{p['cat']}--{p['region']}",q['sign']) for p in P for q in p['places'] if q['floor']};times=silent=0
    for w in WEEKS:
        for f in sorted(pathlib.Path(w).glob('*.json')):
            for r in json.loads(f.read_text())['responses']:
                L=(r['response_text'] or '').split('\n')
                for k,s in up:
                    I=[i for i,l in enumerate(L) if nz(s) in nz(l)] if k==f.stem else []
                    if I: times+=1;silent+=not any(FLOOR.search(l) for i in I for l in L[i:i+3])
    return dict(times=times,silent=silent)
def main():
    names=answers=0;sign=[];show={};where=collections.defaultdict(dict)
    for w in WEEKS:
        for f in sorted(pathlib.Path(w).glob('*.json')):
            for r in json.loads(f.read_text())['responses']:
                t=r['response_text'] or ''
                if not t: continue
                at=answers;answers+=1;names+=len(r['entities']);week=w[-10:]
                for e in r['entities']: where[core(e['name'])][f.stem]=week
                for line in t.split('\n'):
                    s=IDIOM.sub('',line)
                    if '간판' in s and any(nz(core(e['name'])) and nz(core(e['name'])) in nz(t) for e in r['entities']): sign.append((week,f.stem,line.strip(),at))
                for n,q,en in SHOW:
                    if q in t: show[n]=dict(name=n,quote=q,en=en,q=f.stem,week=week)
    # 동네 전체를 말한 문장("을지로 특성상 간판이 작거나")은 가게 간판이 아니다
    place=[x for x in sign if '특성상' not in x[2]];none=[x for x in place if NONE.search(x[2])]
    reg=collections.defaultdict(set)
    for r in json.load(open(F)): reg[nz(r[1])].add(r[7])
    away=[]
    for n,v in where.items():
        a=reg.get(nz(n),set())
        if len(a)!=1: continue
        a=next(iter(a));out=[k for k in v if not(a.startswith(AREA[k.split('--')[1]][0]) and f" {AREA[k.split('--')[1]][1]}" in ' '+a[:22])]
        home=[k for k in v if k not in out]
        if home and len(out)>1: away.append((len(out),n,a,home[0],sorted(out,key=lambda k:a.startswith(AREA[k.split('--')[1]][0]))))
    away.sort(reverse=True);_,n,a,home,out=away[0]
    PG=json.load(open('../src/pages.json'));P=[q for p in PG for q in p['places']];seen={(q['sign'],q['addr']):q for q in P}.values()
    d=dict(sign=dict(names=names,answers=answers,weeks=len(WEEKS),**{'from':WEEKS[0][-10:]},to=WEEKS[-1][-10:],n=len(place),none=len(none),lit=sorted({x[3] for x in place}),show=list(show.values())),
        up=dict(known=sum(q['known'] for q in seen),up=sum(bool(q['floor']) for q in seen),told=floors(PG)),
        away=dict(name=n,addr=a,home=home,places=[dict(q=k,week=where[n][k]) for k in out]))
    json.dump(d,open('../src/fact.json','w'),ensure_ascii=False,indent=1)
    print(json.dumps(d,ensure_ascii=False));print('간판 문장');[print(' ',*x) for x in sign];print('엇갈린 가게',away[:4])
if __name__=='__main__': main()
