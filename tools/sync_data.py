"""공개용 데이터(../gospel-out-of-four/data)를 앱의 data 폴더로 가져온다.  실행: python tools/sync_data.py
원고를 고쳐 공개용 파일을 다시 만든 뒤에 실행한다. 줄바꿈과 들여쓰기를 없애 크기만 줄이고 내용은 바꾸지 않는다."""
import json
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
SRC = APP.parent / 'gospel-out-of-four' / 'data'
(APP / 'data').mkdir(exist_ok=True)
for lang in ('ko', 'ko-easy', 'en'):
    d = json.loads((SRC / f'{lang}.json').read_text('utf-8'))
    n = sum('«' in v['text'] for p in d['parts'] for s in p['sections'] for v in s['verses'])
    assert n, f'{lang}.json에 예수님 말씀 표시(« »)가 없습니다. 만들기.py로 다시 만드십시오.'
    out = APP / 'data' / f'{lang}.json'
    out.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), 'utf-8', newline='\n')
    print(f'{out.name}: {out.stat().st_size:,}바이트, v{d["version"]}, 붉은 글자 {n}절')
    ids = {v['id'] for p in d['parts'] for s in p['sections'] for v in s['verses']}

# 장절 대조표(찾기에 쓴다)
r = json.loads((SRC / 'references.json').read_text('utf-8'))
assert all(set(x) <= ids for b in r['books'].values() for k in ('verses', 'merged', 'noted') for x in b[k].values()), 'references.json이 없는 절을 가리킵니다. 만들기.py로 다시 만드십시오.'
out = APP / 'data' / 'references.json'
out.write_text(json.dumps(r, ensure_ascii=False, separators=(',', ':')), 'utf-8', newline='\n')
print(f'{out.name}: {out.stat().st_size:,}바이트')
