// C1 · Ünite 6 · Edebiyat
export default {
  id: 'c1-6', level: 'C1', n: 6, v: 1,
  title: 'Edebiyat',
  can: 'Edebî metinlerde anlatı zamanlarını (Präteritum, Plusquamperfekt) ve deyimleri anlar; bir eseri yorumlar ve özetler.',
  topics: ['praeteritum', 'plusquamperfekt'],

  words: [
    { de: 'der Roman', pl: 'die Romane', tr: 'roman', pos: 'isim' },
    { de: 'die Erzählung', pl: 'die Erzählungen', tr: 'öykü, anlatı', pos: 'isim' },
    { de: 'das Gedicht', pl: 'die Gedichte', tr: 'şiir', pos: 'isim' },
    { de: 'der Erzähler', pl: 'die Erzähler', tr: 'anlatıcı', pos: 'isim' },
    { de: 'die Hauptfigur', pl: 'die Hauptfiguren', tr: 'ana karakter', pos: 'isim' },
    { de: 'die Handlung', pl: 'die Handlungen', tr: 'olay örgüsü', pos: 'isim' },
    { de: 'der Schauplatz', pl: 'die Schauplätze', tr: 'olayın geçtiği yer', pos: 'isim' },
    { de: 'die Rückblende', pl: 'die Rückblenden', tr: 'geriye dönüş (flashback)', pos: 'isim' },
    { de: 'das Motiv', pl: 'die Motive', tr: 'motif', pos: 'isim' },
    { de: 'die Metapher', pl: 'die Metaphern', tr: 'metafor', pos: 'isim' },
    { de: 'die Redewendung', pl: 'die Redewendungen', tr: 'deyim', pos: 'isim' },
    { de: 'das Schicksal', pl: 'die Schicksale', tr: 'kader', pos: 'isim' },
    { de: 'die Spannung', tr: 'gerilim, merak', pos: 'isim' },
    { de: 'schildern', tr: 'betimlemek', pos: 'fiil' },
    { de: 'sich abspielen', tr: '(olay) geçmek', pos: 'fiil' },
    { de: 'deuten', tr: 'yorumlamak', pos: 'fiil' },
    { de: 'verkörpern', tr: 'temsil etmek, cisimleştirmek', pos: 'fiil' },
    { de: 'zögern', tr: 'tereddüt etmek', pos: 'fiil' },
    { de: 'erblicken', tr: 'görmek, gözüne ilişmek (edebî)', pos: 'fiil' },
    { de: 'melancholisch', tr: 'hüzünlü', pos: 'sıfat' },
    { de: 'rätselhaft', tr: 'gizemli', pos: 'sıfat' },
    { de: 'auf der Hand liegen', tr: 'apaçık olmak', pos: 'deyim' },
    { de: 'ins Gras beißen', tr: 'nalları dikmek (ölmek)', pos: 'deyim' },
    { de: 'jemandem einen Bären aufbinden', tr: 'birine masal anlatmak (kandırmak)', pos: 'deyim' },
    { de: 'den Faden verlieren', tr: 'konuyu kaybetmek', pos: 'deyim' },
    { de: 'aus allen Wolken fallen', tr: 'çok şaşırmak, beyninden vurulmuşa dönmek', pos: 'deyim' },
    { de: 'Schwein haben', tr: 'şansı yaver gitmek', pos: 'deyim' },
    { de: 'etwas auf dem Herzen haben', tr: 'içinde bir dert olmak', pos: 'deyim' },
    { de: 'zwischen den Zeilen lesen', tr: 'satır aralarını okumak', pos: 'deyim' },
  ],

  grammar: [
    {
      topic: 'praeteritum', title: 'Anlatı zamanı: Präteritum',
      text: [
        'Edebiyatta ve yazılı anlatıda temel zaman **Präteritum**dur; konuşmada yaygın olan Perfekt pek kullanılmaz.',
        'Güçlü fiillerin kök değişimi öğrenilmelidir: *gehen → ging, sehen → sah, stehen → stand, ziehen → zog, schweigen → schwieg, greifen → griff*.',
        'Edebî metinde sık geçen düzensiz biçimler: *erschrak* (irkildi), *verschwand* (kayboldu), *schrie* (bağırdı), *lag* (yatıyordu), *trat* (adım attı).',
      ],
      table: { head: ['Mastar', 'Präteritum', 'Türkçe'], rows: [
        ['erschrecken', 'erschrak', 'irkildi'], ['verschwinden', 'verschwand', 'kayboldu'], ['schweigen', 'schwieg', 'sustu'], ['greifen', 'griff', 'tuttu, uzandı'], ['treten', 'trat', 'adım attı'], ['ziehen', 'zog', 'çekti / taşındı'],
      ] },
      mistake: '*Er schweigte.* ✗ → *Er schwieg.* ✓',
    },
    {
      topic: 'plusquamperfekt', title: 'Geriye dönüş: Plusquamperfekt',
      text: [
        'Präteritum ile anlatılan bir hikâyede **daha önce** olmuş olaylar **Plusquamperfekt** ile verilir: *hatte/war + Partizip II*.',
        '*Als sie das Haus betrat, **war** er schon **gegangen**. Er **hatte** einen Brief **hinterlassen**.*',
        'Uzun geriye dönüşlerde yazar önce Plusquamperfekt ile girer, sonra Präteritum\'a geçer.',
      ],
      table: { head: ['Anlatı (Präteritum)', 'Önceki olay (Plusquamperfekt)'], rows: [
        ['Sie öffnete den Brief.', 'Jemand hatte ihn schon geöffnet.'],
        ['Er kam in sein Dorf zurück.', 'Er war zwanzig Jahre weg gewesen.'],
      ] },
      mistake: '*Nachdem er gegessen hat, ging er.* ✗ → *Nachdem er gegessen hatte, ging er.* ✓',
    },
  ],

  exercises: [
    { type: 'mc', topic: 'praeteritum', q: 'Plötzlich ___ sie ein Geräusch. (hören)', a: ['hörte', 'hört', 'hat gehört', 'hörtet'], tr: 'Birden bir ses duydu.' },
    { type: 'mc', topic: 'praeteritum', q: 'Er ___ lange und sagte nichts. (schweigen)', a: ['schwieg', 'schweigte', 'schwag', 'schwiegt'], tr: 'Uzun süre sustu ve hiçbir şey söylemedi.' },
    { type: 'mc', topic: 'praeteritum', q: 'Als sie das Bild sah, ___ sie. (erschrecken)', a: ['erschrak', 'erschreckte', 'erschrock', 'erschreckt'], tr: 'Resmi görünce irkildi.' },
    { type: 'mc', topic: 'praeteritum', q: 'Der Fremde ___ im Nebel. (verschwinden)', a: ['verschwand', 'verschwindete', 'verschwund', 'verschwinde'], tr: 'Yabancı siste kayboldu.' },
    { type: 'gap', topic: 'praeteritum', q: 'Sie ___ nach dem Brief auf dem Tisch. (greifen)', a: ['griff'], tr: 'Masadaki mektuba uzandı.' },
    { type: 'gap', topic: 'praeteritum', q: 'Er ___ ans Fenster und sah hinaus. (treten)', a: ['trat'], tr: 'Pencereye yaklaştı ve dışarı baktı.' },
    { type: 'mc', topic: 'plusquamperfekt', q: 'Als ich ankam, ___ der Zug schon abgefahren.', a: ['war', 'hatte', 'ist', 'wurde'], tr: 'Vardığımda tren çoktan kalkmıştı.' },
    { type: 'mc', topic: 'plusquamperfekt', q: 'Sie fand den Schlüssel, den sie verloren ___.', a: ['hatte', 'war', 'hat', 'wurde'], tr: 'Kaybettiği anahtarı buldu.' },
    { type: 'gap', topic: 'plusquamperfekt', q: 'Nachdem er den Brief gelesen ___, weinte er.', a: ['hatte'], tr: 'Mektubu okuduktan sonra ağladı.' },
    { type: 'mc', topic: 'wortschatz', q: '„aus allen Wolken fallen" ne demek?', a: ['çok şaşırmak', 'uçaktan inmek', 'hayal kurmak', 'şanslı olmak'] },
    { type: 'mc', topic: 'wortschatz', q: '„Da hast du aber Schwein gehabt!" ne demek?', a: ['Şansın yaver gitmiş!', 'Domuz gibi yemişsin!', 'Çok kaba davrandın!', 'Hata yaptın!'] },
    { type: 'mc', topic: 'wortschatz', q: 'Birini kandırmak:', a: ['jemandem einen Bären aufbinden', 'ins Gras beißen', 'den Faden verlieren', 'Schwein haben'] },
    { type: 'mc', topic: 'wortschatz', q: '„Die Lösung liegt auf der Hand." ne demek?', a: ['Çözüm apaçık.', 'Çözüm elimizde değil.', 'Çözüm zor.', 'Çözüm gizli.'] },
    { type: 'mc', topic: 'wortschatz', q: '„die Rückblende" ne demek?', a: ['geriye dönüş', 'son', 'giriş', 'diyalog'] },
    { type: 'order', topic: 'plusquamperfekt', q: 'Eve vardığında o çoktan gitmişti.', a: ['Als', 'sie', 'heimkam,', 'war', 'er', 'schon', 'gegangen.'] },
  ],

  reading: {
    title: 'Der Brief (Kurzgeschichte)',
    text: ['Es regnete, als Hanna nach zwanzig Jahren das Haus ihrer Großmutter betrat.', 'Niemand hatte seit deren Tod hier gewohnt; die Möbel lagen unter weißen Tüchern.', 'Auf dem Küchentisch erblickte sie einen Umschlag, auf dem in zittriger Schrift ihr Name stand.', 'Sie zögerte. Dann öffnete sie ihn und fiel aus allen Wolken: Die Großmutter hatte ihr nie erzählt, dass sie als junge Frau aus Istanbul gekommen war.', 'Zwischen den Zeilen las Hanna eine tiefe Sehnsucht nach einer Heimat, über die in der Familie stets geschwiegen worden war.', 'Lange saß sie am Fenster und sah dem Regen zu.'],
    gloss: { 'betrat': 'içeri girdi', 'Tücher': 'örtüler', 'Umschlag': 'zarf', 'zittrig': 'titrek', 'stets': 'hep, daima', 'zusehen': 'seyretmek' },
    questions: [
      { type: 'mc', q: 'Wie lange war Hanna nicht im Haus gewesen?', a: ['zwanzig Jahre', 'zwei Jahre', 'zehn Jahre', 'ein Jahr'] },
      { type: 'mc', q: 'Was erfuhr Hanna aus dem Brief?', a: ['Die Großmutter kam aus Istanbul.', 'Das Haus war verkauft.', 'Sie hatte eine Schwester.', 'Die Großmutter lebte noch.'] },
      { type: 'tf', q: 'In der Familie wurde oft über die Heimat der Großmutter gesprochen.', a: false },
      { type: 'tf', q: 'Die Geschichte wird hauptsächlich im Präteritum erzählt.', a: true },
    ],
  },

  listening: {
    title: 'Im Lesekreis', scene: 'home', cast: { A: 'lena', B: 'elif', C: 'wolf' },
    lines: [
      ['A', 'Wie habt ihr die Hauptfigur gedeutet?', 'Ana karakteri nasıl yorumladınız?'],
      ['B', 'Für mich verkörpert sie die Sehnsucht nach einer verlorenen Heimat. Das liegt doch auf der Hand.', 'Bana göre kaybolmuş bir vatana duyulan özlemi temsil ediyor. Bu apaçık ortada.'],
      ['C', 'Ich habe ehrlich gesagt in der Mitte den Faden verloren. Die vielen Rückblenden waren verwirrend.', 'Açıkçası ortalarda konuyu kaybettim. Çok sayıdaki geriye dönüş kafa karıştırıcıydı.'],
      ['A', 'Das stimmt, aber gerade dadurch entsteht die Spannung.', 'Doğru, ama gerilim tam da bu sayede oluşuyor.'],
      ['B', 'Und der Regen am Ende ist eine schöne Metapher für Trauer.', 'Ve sondaki yağmur, yas için güzel bir metafor.'],
    ],
    questions: [
      { type: 'mc', q: 'Was verkörpert die Hauptfigur für Elif?', a: ['Sehnsucht nach der Heimat', 'Mut', 'Reichtum', 'Humor'] },
      { type: 'mc', q: 'Was fand Herr Wolf verwirrend?', a: ['die vielen Rückblenden', 'das Ende', 'die Sprache', 'die Länge'] },
      { type: 'tf', q: 'Elif sieht den Regen als Metapher für Freude.', a: false },
    ],
  },
};
