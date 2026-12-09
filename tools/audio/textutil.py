# synth.py ve synth_pocket.py için ortak yardımcılar
import re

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
