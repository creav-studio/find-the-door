"""GenRank.com API 를 천천히 읽어 raw/<측정 주>/ 에 보관한다. 이미 받은 주는 다시 부르지 않는다.
키는 환경변수 GENRANK_API_KEY 에서만 읽는다. 오류가 나면 앞서 받은 파일은 그대로 두고 1로 끝난다."""
import json,os,sys,time,datetime,urllib.request,urllib.error,pathlib
B='https://www.genrank.com/api/v2/';H=pathlib.Path(__file__).parent/'raw'
WAIT=6.5 if datetime.date.today().weekday()==6 else 2.2 # 분당 30회, 일요일은 10회 제한
CATS=('places-cafes','places-dining-korean')
def get(path):
    for t in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(B+path,headers={'Authorization':'Bearer '+os.environ['GENRANK_API_KEY'],'User-Agent':'find-the-door/0.2'}),timeout=30)
            d=json.load(r);time.sleep(WAIT);return d
        except urllib.error.HTTPError as e:
            if e.code==404: time.sleep(WAIT);return None # 그 주에는 묻지 않은 질문
            if e.code in(429,500,502,503): time.sleep(min(int(e.headers.get('Retry-After') or 20),60));continue
            sys.exit(f'GenRank API {e.code} {path}')
        except (urllib.error.URLError,TimeoutError): time.sleep(5)
    sys.exit(f'GenRank API 응답 없음 {path}')
def main(regions,weeks=4):
    """새 주가 있으면 그 주를, 없으면 비어 있는 지난 주만 받는다. 가장 최근 주를 돌려준다."""
    last=next(r['week_start'] for r in get('runs?language=ko')['runs'] if r['status']=='completed')
    for i in range(weeks):
        w=(datetime.date.fromisoformat(last)-datetime.timedelta(7*i)).isoformat();D=H/w;D.mkdir(parents=True,exist_ok=True)
        for reg in regions:
            for c in CATS:
                f=D/f'{c}--{reg}.json'
                if f.exists(): continue
                d=get(f'questions/{c}--{reg}/results?language=ko&week={w}')
                if d is None and i==0: sys.exit(f'{f.name}: {w} 답이 아직 없음') # 새 회차를 빈 자료로 채우지 않는다
                if d is None: d={'week_start':w,'responses':[]}
                if d['week_start']!=w: sys.exit(f'{f.name}: {w} 대신 {d["week_start"]}')
                t=f.with_suffix('.tmp');t.write_text(json.dumps(d,ensure_ascii=False));t.replace(f)
        print(w,len(list(D.glob('*.json'))),'개',flush=True)
    return last
if __name__=='__main__':
    from join import AREA
    print('최근 측정 주',main(AREA))
