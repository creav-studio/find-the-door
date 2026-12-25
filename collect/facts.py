"""AI 답변이 가게 이름을 알려 줄 때 읽는 법(영문)과 도로명 주소를 함께 주는지 센다. 이번 주 답변 전문(responses)만 쓴다."""
import json,glob,re,random,sys
import importlib.util as u
s=open('join.py').read().replace('\nmain()\n','\n');J={};exec(compile(s,'잇기','exec'),J)
T=N=L=A=0;ans_l=ans_a=0;ex=[];no=0;sm=[];cat={};one={}
for f in sorted(glob.glob('raw/places-*.json')):
    d=json.load(open(f));k='cafes' if 'cafes' in f else 'food'
    for r in d['responses']:
        t=r['response_text'] or ''
        if not t: continue
        T+=1;al=aa=0;es=r['entities'];core=lambda n:re.sub(r'\s*\(.*?\)','',n).strip()
        pos={}
        for e in es:
            c=core(e['name']);q=[c,*re.findall(r'\((.*?)\)',e['name'])]
            m=next((m for x in q if x and re.search('[가-힣]',x) for m in [re.search(re.escape(x),t)] if m),None)
            if m: pos[e['id']]=(m.start(),m.end(),e['name'])
            else: no+=1
        P=sorted(pos.values())
        for i,(a,b,n) in enumerate(P):
            end=min(P[i+1][0] if i+1<len(P) else len(t),b+450)
            N+=1
            # 이름 바로 앞뒤 괄호·병기로 라틴 글자 3자 이상
            near=t[max(0,a-40):a].split('\n')[-1]+'§'+t[b:b+45].split('\n')[0]
            la=bool(re.search(r'§[^가-힣A-Za-z]{0,4}\(?[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ&\'. ]{2,}',near) or re.search(r'[A-Za-zÀ-ÿ]{3,}[A-Za-z .&\']*\s?\($|[A-Za-z]{3,}\s?\(§',near.split('§')[0]))
            ad=bool(J['road'](t[b:end]))
            L+=la;A+=ad;al|=la;aa|=ad;sm.append((la,ad,n,t[max(0,a-25):b+60].replace('\n','⏎')))
        ans_l+=al;ans_a+=aa
    C=d['cells_4w']['cells'];by={}
    for c in C:
        if c['mentions']: by.setdefault(c['entity_id'],set()).add(c['model_id'])
    for v in by.values(): one[len(v)]=one.get(len(v),0)+1
print('답변',T,'이름 언급',N,'본문에서 못 찾은 이름',no)
print('영문 병기',L,f'{L/N:.1%}','한 번이라도 있는 답변',ans_l,f'{ans_l/T:.1%}')
print('도로명 주소',A,f'{A/N:.1%}','한 번이라도 있는 답변',ans_a,f'{ans_a/T:.1%}')
tot=sum(one.values());print('4주 동안 이름을 낸 AI 서비스 수별 가게',dict(sorted(one.items())),tot,f'한 곳만 {one[1]/tot:.1%}')
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
for want in((1,None),(0,None),(None,1),(None,0)):
    x=[s for s in sm if (want[0] is None or s[0]==want[0]) and (want[1] is None or s[1]==want[1])];print('\n==',want,len(x))
    for s in random.sample(x,min(14,len(x))): print(' ',s[2],'|',s[3])
