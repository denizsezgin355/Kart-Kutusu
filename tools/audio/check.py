# Üretilen sesleri Whisper ile yazıya çevirip asıl metinle karşılaştırır.
# Kullanım: python3 tools/audio/check.py items.json [ses kimlikleri...]
# Çıktı: benzerliği düşük olanlar (bozuk / anlaşılmaz ses adayları).
import json, os, re, sys, difflib
from faster_whisper import WhisperModel

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
src = open(os.path.join(os.path.dirname(__file__), 'synth.py')).read()
exec(src[src.index('def cyrb53'):src.index('def clean')])

norm = lambda t: re.sub(r'[^a-zäöüß0-9 ]', '', re.sub(r'\s+', ' ', t.lower().replace('…', ' '))).strip()
items = json.load(open(sys.argv[1])); only = set(sys.argv[2:])
model = WhisperModel(os.environ.get('WMODEL', 'small'), device='cpu', compute_type='int8')
bad, scores = [], []
for it in items:
    if only and it['v'] not in only: continue
    f = os.path.join(ROOT, 'public/audio', it['v'], cyrb53(it['v'] + '|' + it['t']) + '.mp3')
    if not os.path.exists(f): continue
    segs, _ = model.transcribe(f, language='de', beam_size=1, vad_filter=False)
    heard = ' '.join(s.text for s in segs)
    r = difflib.SequenceMatcher(None, norm(it['t']), norm(heard)).ratio()
    scores.append(r)
    if r < 0.8: bad.append((round(r, 2), it['v'], it['t'], heard.strip()))
bad.sort()
for b in bad: print(*b, sep=' | ')
print('kontrol', len(scores), 'ortalama', round(sum(scores) / max(1, len(scores)), 3), 'şüpheli', len(bad))
