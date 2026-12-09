# Kyutai Pocket TTS (Almanca, CC-BY 4.0) ile "engine": "pocket" seslerini üretir (yalnız eksikleri).
# Kurulum: ayrı bir sanal ortam + pip install "pocket-tts[audio]"
# Kullanım: <venv>/bin/python tools/audio/synth_pocket.py items.json
# Ardından: python3 tools/audio/synth.py items.json <piper klasörü>  (manifest'i yeniden yazar)
import io, json, os, subprocess, sys
import scipy.io.wavfile as wf
from pocket_tts import TTSModel
from textutil import cyrb53, clean

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.path.join(ROOT, 'public/audio')
VOICES = json.load(open(os.path.join(os.path.dirname(__file__), 'voices.json')))


def main():
    items = json.load(open(sys.argv[1]))
    todo = []
    for it in items:
        cfg = VOICES.get(it['v'])
        if not cfg or cfg.get('engine') != 'pocket': continue
        dst = os.path.join(OUT, it['v'], cyrb53(it['v'] + '|' + it['t']) + '.mp3')
        if not os.path.exists(dst) or os.environ.get('FORCE'): todo.append((it, cfg, dst))
    print('üretilecek', len(todo), flush=True)
    if not todo: return
    model = TTSModel.load_model(language='german')
    states = {}
    af = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-18:TP=-1.5'
    for n, (it, cfg, dst) in enumerate(todo, 1):
        if cfg['voice'] not in states: states[cfg['voice']] = model.get_state_for_audio_prompt(cfg['voice'])
        audio = model.generate_audio(states[cfg['voice']], clean(it['t']))
        buf = io.BytesIO(); wf.write(buf, model.sample_rate, audio.numpy())
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '-', '-af', af, '-ac', '1', '-ar', '22050', '-b:a', '32k', dst],
                       input=buf.getvalue(), check=True)
        if n % 50 == 0: print('üretildi', n, flush=True)
    print('bitti', len(todo))


main()
