from pathlib import Path
import base64, re, zipfile
root = Path(__file__).resolve().parent
dist = root / 'dist'
def embed(match):
    asset = dist / match[1]
    return 'data:image/' + asset.suffix[1:] + ';base64,' + base64.b64encode(asset.read_bytes()).decode()
html = (dist/'index.html').read_text()
css = (dist/'style.css').read_text()
js = '\n'.join((dist/name).read_text() for name in ('features.js','app.js'))
html = html.replace('<script defer src="features.js"></script>', '')
html = html.replace('href="LICENSE.txt"', 'download="LICENSE.txt" href="data:text/plain;base64,' + base64.b64encode((dist/'LICENSE.txt').read_bytes()).decode() + '"')
html = html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html = html.replace('<script defer src="app.js"></script>', '').replace('</body>', '<script>'+js+'</script></body>')
html = re.sub(r'(?<=url\()([\w-]+\.(?:png|webp))(?=\))|(?<=src=")(logo\.png)',lambda m: embed(m) if m[1] else 'data:image/png;base64,'+base64.b64encode((dist/m[2]).read_bytes()).decode(),html)
assert html.count('data:image/webp;') == 2 and 'src="app.js"' not in html
(root/'Mochi-Demo.html').write_text(html)
with zipfile.ZipFile(root/'Mochi-Web.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for path in [*sorted(dist.iterdir()), root/'export.py',root/'test.cjs',root/'browser.cjs',root/'README.md']:
        if path.is_file() and not path.name.startswith('.'):
            archive.write(path,path.relative_to(root))
