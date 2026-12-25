"""GenRank API 를 천천히 읽어 파일로 보관한다. 키는 환경변수 GENRANK_API_KEY 에서만 읽는다."""
import json,os,sys,time,urllib.request,urllib.error,pathlib
B='https://www.genrank.com/api/v2/'; H=pathlib.Path(__file__).parent/'raw'; H.mkdir(exist_ok=True)
K=os.environ['GENRANK_API_KEY']
def get(path,name,fresh=False):
    f=H/name
    if f.exists() and not fresh: return json.loads(f.read_text())
    for t in range(3):
        try:
            r=urllib.request.urlopen(urllib.request.Request(B+path,headers={'Authorization':'Bearer '+K,'User-Agent':'find-the-door/0.1'}),timeout=30)
            d=json.load(r); f.write_text(json.dumps(d,ensure_ascii=False)); time.sleep(2.2); return d
        except urllib.error.HTTPError as e:
            if e.code in(429,503): time.sleep(min(int(e.headers.get('Retry-After') or 30),60)); continue
            print(e.code,path,e.read()[:160]); return None
if __name__=='__main__':
    R=get('regions?language=ko','regions.json')['regions']; have={(l['key'],r['slug']):l for r in R for l in r['leaves']}
    want=sys.argv[1].split(',')
    for s in want:
        for c in('places-cafes','places-dining-korean'):
            l=have.get((c,s))
            if not l: print('없음',c,s); continue
            d=get(f'questions/{c}--{s}/results?language=ko',f'{c}--{s}.json')
            if d: print(s,c,'공개' if l['published'] else '공개전',d['week_start'],d['question']['text'],len(d['entities']),'곳',sum(x['status']=='ok' for x in d['responses']),'답')
