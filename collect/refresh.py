"""새 측정 주가 나왔으면 받아서 화면까지 다시 만든다. 새 주가 없으면 아무것도 바꾸지 않는다.
중간에 실패하면 화면 자료(pages.json, fact.json, around.json)를 앞의 것으로 되돌려 지난 회차가 그대로 남는다.
쓰기: GENRANK_API_KEY=... SHOPS=... BASE=https://... python3 refresh.py [--again]"""
import datetime,json,os,pathlib,subprocess,sys
H=pathlib.Path(__file__).resolve().parent;R=H.parent;KEEP=[R/'src/pages.json',R/'src/fact.json',R/'src/around.json']
STATUS=R/'src/status.json'
def run(*a,cwd=H):
    print('$',*a[:3],flush=True);subprocess.run(a,cwd=cwd,check=True,timeout=900)
def main():
    bad=STATUS.exists() and json.loads(STATUS.read_text()).get('ok') is False
    old={f:f.read_text() for f in KEEP};have=json.loads(old[KEEP[0]])[0]['week']
    try: run(sys.executable,'fetch.py')
    except subprocess.SubprocessError:
        # GenRank API 가 끝내 답하지 않으면 그 날짜를 적는다. build.mjs 가 week.json 에 옮기고 화면이 알린다(src/home.js 의 held)
        STATUS.write_text(json.dumps(dict(tried=datetime.date.today().isoformat(),ok=False)))
        run('node','build.mjs',cwd=R);sys.exit(f'GenRank API 가 답하지 않음. {have} 회차를 두고 화면에 알림')
    STATUS.write_text(json.dumps(dict(tried=datetime.date.today().isoformat(),ok=True)))
    new=max(p.name for p in (H/'raw').glob('20*') if len(list(p.glob('*.json')))==34)
    if new<=have and '--again' not in sys.argv: 
        if bad: run('node','build.mjs',cwd=R) # 지난번의 실패 안내를 지운다
        print(f'새 회차 없음. 지금 화면은 {have}');return
    try:
        for f in('join.py','pages.py','facts.py','around.py'): run(sys.executable,f)
        got=json.loads(KEEP[0].read_text())
        if len(got)!=34 or got[0]['week']!=new or min(len(p['places']) for p in got)<3: raise RuntimeError('가게 목록이 모자람')
        run('node','build.mjs',cwd=R);run('node','src/test.mjs',cwd=R)
    except Exception as e:
        for f,t in old.items(): f.write_text(t)
        run('node','build.mjs',cwd=R);sys.exit(f'실패해서 {have} 회차로 되돌림: {e}')
    print(f'{have} → {new}')
if __name__=='__main__': main()
