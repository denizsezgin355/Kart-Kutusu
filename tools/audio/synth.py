import re
# Piper ile ses dosyalarını üretir (yalnız eksik olanları).
# Kullanım: python3 tools/audio/synth.py items.json <model klasörü>
# Çıktı: public/audio/<ses>/<hash>.mp3 ve public/audio/manifest.json
import io, json, os, subprocess, sys, wave
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.path.join(ROOT, 'public/audio')
VOICES = json.load(open(os.path.join(os.path.dirname(__file__), 'voices.json')))

def cyrb53(s, seed=0):
    # src/tts.js içindeki cyrb53 ile birebir aynı (UTF-16 kod birimleri)
    M = 0xFFFFFFFF
    h1, h2 = 0xDEADBEEF ^ seed, 0x41C6CE57 ^ seed
    data = s.encode('utf-16-le')
    for i in range(0, len(data), 2):
        ch = data[i] | (data[i + 1] << 8)
        h1 = ((h1 ^ ch) * 2654435761) & M
        h2 = ((h2 ^ ch) * 1597334677) & M
    h1 = ((h1 ^ (h1 >> 16)) * 2246822507) & M
    h1 ^= ((h2 ^ (h2 >> 13)) * 3266489909) & M
    h2 = ((h2 ^ (h2 >> 16)) * 2246822507) & M
    h2 ^= ((h1 ^ (h1 >> 13)) * 3266489909) & M
    n = 4294967296 * (2097151 & h2) + h1
    digits = '0123456789abcdefghijklmnopqrstuvwxyz'; r = ''
    while True:
        n, d = divmod(n, 36); r = digits[d] + r
        if not n: return r

U=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn']
T=['','','zwanzig','dreißig','vierzig','fünfzig']
def de_num(n):
    if n < 20: return U[n]
    e = n % 10; return (('ein' if e == 1 else U[e]) + 'und' if e else '') + T[n // 10]

def clean(t):
    t = re.sub(r'\b(\d{1,2}):(\d{2})\b', lambda m: de_num(int(m[1])) + ' Uhr' + ('' if m[2] == '00' else ' ' + de_num(int(m[2]))), t)
    t = t.replace('ı', 'i').replace('ş', 'sch').replace('ğ', '').replace('İ', 'I')
    return t.replace('–', ',').replace('—', ',').replace('…', ', ')

def main():
    items = json.load(open(sys.argv[1])); mdir = sys.argv[2]
    shard, nsh = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
    loaded, man, made = {}, {}, 0
    for idx, it in enumerate(items):
        v = it['v'] if it['v'] in VOICES else 'n'
        cfg = VOICES[v]; h = cyrb53(v + '|' + it['t'])
        man.setdefault(v, []).append(h)
        dst = os.path.join(OUT, v, h + '.mp3')
        if (os.path.exists(dst) and not os.environ.get('FORCE')) or idx % nsh != shard: continue
        if cfg['model'] not in loaded:
            loaded[cfg['model']] = PiperVoice.load(os.path.join(mdir, cfg['model'] + '.onnx'))
        voice = loaded[cfg['model']]
        buf = io.BytesIO()
        with wave.open(buf, 'wb') as w:
            voice.synthesize_wav(clean(it['t']), w, syn_config=SynthesisConfig(
                speaker_id=cfg.get('speaker'), length_scale=cfg.get('speed', 1.0),
                noise_scale=cfg.get('noise', 0.4), noise_w_scale=cfg.get('noise', 0.4)))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        af = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
        if cfg.get('pitch'):  # yarım ton; formant korunur (doğal tını)
            af = f"rubberband=pitch={2 ** (cfg['pitch'] / 12):.4f}:formant=preserved," + af
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '-', '-af', af,
                        '-ac', '1', '-ar', '22050', '-b:a', '32k', dst], input=buf.getvalue(), check=True)
        made += 1
        if made % 200 == 0: print('üretildi', made, flush=True)
    for v in man: man[v] = sorted(set(man[v]))
    json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), separators=(',', ':'))
    print('yeni', made, 'toplam', sum(len(x) for x in man.values()))

main()
