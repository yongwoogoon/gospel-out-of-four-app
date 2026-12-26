"""GitHub Pages에 올릴 폴더를 만든다: docs
실행: python tools/build_pages.py

앱 파일을 그대로 복사하고, 홈 화면 앱에 필요한 것(pages/의 아이콘과 manifest)을 더한다.
docs는 만들 때마다 새로 쓰므로 직접 고치지 않는다."""
import hashlib, re, shutil
from pathlib import Path

APP = Path(__file__).resolve().parents[1]
OUT = APP / 'docs'
DESC = '마태·마가·누가·요한복음을 한 편의 글로 엮은 사복음서 조화본. 쉬운말과 전통 본문, 영어, 한영 대조로 읽습니다.'
HEAD = f'''<meta name="description" content="{DESC}">
<meta property="og:type" content="website">
<meta property="og:title" content="넷이 전한 복음서">
<meta property="og:description" content="{DESC}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/favicon-48.png" sizes="48x48">
<link rel="icon" href="icons/icon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="넷이 전한 복음서">
'''

if OUT.exists():
    assert (OUT / '.nojekyll').exists(), f'{OUT}은 이 프로그램이 만든 폴더가 아닌 것 같아 멈춥니다.'
    shutil.rmtree(OUT)
OUT.mkdir()
for d in ('css', 'js', 'data'):
    shutil.copytree(APP / d, OUT / d)
shutil.copytree(APP / 'pages', OUT, dirs_exist_ok=True)

html = (APP / 'index.html').read_text('utf-8')
html, n = re.subn(r'<meta name="claude:search"[^>]*>\n', lambda _: HEAD, html)   # 테스트 페이지용 설명을 바꿔 넣는다
assert n == 1, 'index.html에서 claude:search 줄을 찾지 못함'
# 고친 파일과 브라우저에 남아 있는 옛 파일이 섞이지 않도록, 내용이 바뀌면 주소도 바뀌게 한다
code = [OUT / 'css/style.css', OUT / 'js/app.js', OUT / 'js/find.js']
v = '?v=' + hashlib.sha256(b''.join(p.read_bytes() for p in code)).hexdigest()[:8]
def stamp(s, name):
    assert s.count(f'{name}"') + s.count(f"{name}'") == 1, f'{name}을 부르는 곳을 찾지 못함'
    return s.replace(f'{name}"', f'{name}{v}"').replace(f"{name}'", f"{name}{v}'")
html = stamp(stamp(html, 'css/style.css'), 'js/app.js')
app = OUT / 'js/app.js'
app.write_text(stamp(app.read_text('utf-8'), './find.js'), 'utf-8', newline='\n')
(OUT / 'index.html').write_text(html, 'utf-8', newline='\n')
(OUT / '.nojekyll').write_text('', 'utf-8')      # GitHub가 파일을 가공하지 않고 그대로 내보내게 한다

files = [p for p in OUT.rglob('*') if p.is_file()]
print(f'{OUT}\n파일 {len(files)}개, {sum(p.stat().st_size for p in files) / 1e6:.1f}MB')
