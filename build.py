"""Build Contrail.html from its sources.

  template.html  markup + <style> + app <script>  (kept in sync by this script)
  style.css      stylesheet
  app.js         application script
  airports.json  airport catalogue + country names
  geo.json       coastlines and borders
"""
import base64, json, re, datetime

BUILD_STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
CACHE_STAMP = BUILD_STAMP.replace(' ', '-').replace(':', '')

tpl = open('template.html', encoding='utf-8').read()
css = open('style.css', encoding='utf-8').read().strip()
app = open('app.js', encoding='utf-8').read().strip()

# 1. stylesheet
i = tpl.index('<style>') + len('<style>')
j = tpl.index('</style>', i)
tpl = tpl[:i] + '\n' + css + '\n' + tpl[j:]

# 2. application script (the last <script> block holds the game)
start = tpl.rindex('<script>') + len('<script>')
end = tpl.index('</script>', start)
tpl = tpl[:start] + '\n' + app + '\n' + tpl[end:]

# 3. data placeholders
# aircraft artwork: transparent PNG side profiles, embedded so the game stays offline
art = {}
for key, m in json.load(open('art/art.json', encoding='utf-8')).items():
    raw = open('art/' + m['file'], 'rb').read()
    art[key] = {'src': 'data:image/webp;base64,' + base64.b64encode(raw).decode('ascii'),
                'w': m['w'], 'h': m['h']}

out = (tpl.replace('__AIRPORTS__', open('airports.json', encoding='utf-8').read())
          .replace('__GEO__', open('geo.json', encoding='utf-8').read())
          .replace('__ART__', json.dumps(art, separators=(',', ':')))
          .replace('__BUILD_STAMP__', BUILD_STAMP)
          .replace('__BUILD_STAMP__', BUILD_STAMP))
assert '__AIRPORTS__' not in out and '__GEO__' not in out and '__ART__' not in out

open('template.html', 'w', encoding='utf-8').write(tpl)
open('../Contrail.html', 'w', encoding='utf-8').write(out)
print('wrote Contrail.html', len(out), 'chars', 'build', BUILD_STAMP)

# 5. stamp the service worker cache name so each publish invalidates old caches
sw = open('sw.js', encoding='utf-8').read()
sw = sw.replace('__BUILD_STAMP__', CACHE_STAMP)
sw = re.sub(r"const CACHE = 'airline-empire-[^']*';", "const CACHE = 'airline-empire-" + CACHE_STAMP + "';", sw)
open('sw.js', 'w', encoding='utf-8').write(sw)
print('cache', CACHE_STAMP)

# 4. extract the app script so `node --check app_check.js` can validate it
m = re.findall(r'<script>(.*?)</script>', out, re.S)
open('app_check.js', 'w', encoding='utf-8').write(m[-1])
print('script chars', len(m[-1]))
