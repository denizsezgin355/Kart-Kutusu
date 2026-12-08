// B2 · Ünite 4 · Ekonomi
export default {
  id: 'b2-4', level: 'B2', n: 4, v: 1,
  title: 'Ekonomi',
  can: 'Ekonomik gelişmeleri neden-sonuç ilişkileriyle anlatır; folglich, dennoch, indem, sodass gibi bağlayıcıları doğru dizilimle kullanır.',
  topics: ['konnektoren'],

  words: [
    { de: 'die Wirtschaft', tr: 'ekonomi', pos: 'isim' },
    { de: 'das Unternehmen', pl: 'die Unternehmen', tr: 'şirket, işletme', pos: 'isim' },
    { de: 'der Umsatz', pl: 'die Umsätze', tr: 'ciro', pos: 'isim' },
    { de: 'der Gewinn', pl: 'die Gewinne', tr: 'kâr', pos: 'isim' },
    { de: 'der Verlust', pl: 'die Verluste', tr: 'zarar', pos: 'isim' },
    { de: 'die Inflation', tr: 'enflasyon', pos: 'isim' },
    { de: 'die Arbeitslosigkeit', tr: 'işsizlik', pos: 'isim' },
    { de: 'der Kredit', pl: 'die Kredite', tr: 'kredi', pos: 'isim' },
    { de: 'die Zinsen', tr: 'faiz (yalnız çoğul kullanımda)', pos: 'isim' },
    { de: 'die Nachfrage', tr: 'talep', pos: 'isim' },
    { de: 'der Wettbewerb', tr: 'rekabet', pos: 'isim' },
    { de: 'der Verbraucher', pl: 'die Verbraucher', tr: 'tüketici', pos: 'isim' },
    { de: 'die Ausgaben', tr: 'harcamalar (yalnız çoğul)', pos: 'isim' },
    { de: 'die Krise', pl: 'die Krisen', tr: 'kriz', pos: 'isim' },
    { de: 'der Export', pl: 'die Exporte', tr: 'ihracat', pos: 'isim' },
    { de: 'investieren', tr: 'yatırım yapmak', pos: 'fiil' },
    { de: 'steigen', tr: 'yükselmek', pos: 'fiil' },
    { de: 'sinken', tr: 'düşmek', pos: 'fiil' },
    { de: 'sich lohnen', tr: 'değmek, kârlı olmak', pos: 'fiil' },
    { de: 'folglich', tr: 'dolayısıyla', pos: 'bağlaç' },
    { de: 'dennoch', tr: 'buna rağmen', pos: 'bağlaç' },
    { de: 'indem', tr: '-erek (yöntem)', pos: 'bağlaç' },
    { de: 'sodass', tr: 'öyle ki, bu yüzden', pos: 'bağlaç' },
    { de: 'zumal', tr: 'üstelik … olduğundan', pos: 'bağlaç' },
    { de: 'wohingegen', tr: 'oysa, buna karşın', pos: 'bağlaç' },
  ],

  grammar: [
    {
      topic: 'konnektoren', title: 'Bağlayıcı zarflar: fiil hemen arkada',
      text: [
        'Bu kelimeler ana cümleleri bağlar ve **1. sırayı** kaplar; fiil hemen arkadan (2. sıra) gelir:',
        '**deshalb / daher / folglich** (sonuç), **trotzdem / dennoch** (karşıtlık), **außerdem** (ek), **sonst** (aksi hâlde), **stattdessen** (onun yerine).',
        '*Die Zinsen sind gestiegen. **Folglich nehmen** weniger Menschen einen Kredit auf.*',
      ],
      table: { head: ['Anlam', 'Bağlayıcı', 'Örnek'], rows: [
        ['sonuç', 'folglich, daher', 'Der Umsatz sank. Folglich musste die Firma sparen.'],
        ['karşıtlık', 'dennoch, trotzdem', 'Die Preise steigen. Dennoch kaufen die Leute ein.'],
        ['alternatif', 'stattdessen', 'Er kaufte kein Auto. Stattdessen nahm er den Zug.'],
      ] },
      mistake: '*Folglich die Firma musste sparen.* ✗ → *Folglich musste die Firma sparen.* ✓',
    },
    {
      topic: 'konnektoren', title: 'Yan cümle bağlaçları: fiil sonda',
      text: [
        '**indem** = yöntem (-erek): *Die Firma spart Geld, **indem** sie Energie **spart**.*',
        '**sodass / so …, dass** = sonuç: *Die Nachfrage stieg stark, **sodass** die Preise **stiegen**.*',
        '**wohingegen / während** = karşılaştırma: *Der Export wuchs, **wohingegen** der Import **sank**.*',
        '**zumal** = ek gerekçe: *Ich spare jetzt, **zumal** die Zinsen hoch **sind**.*',
      ],
      table: { head: ['Soru', 'Bağlaç', 'Örnek'], rows: [
        ['Nasıl?', 'indem', 'Man spart, indem man weniger ausgibt.'],
        ['Sonuç ne?', 'sodass', 'Es regnete, sodass das Fest ausfiel.'],
        ['Fark ne?', 'wohingegen', 'Er spart, wohingegen sie viel ausgibt.'],
      ] },
      mistake: '*Man spart, indem man gibt weniger aus.* ✗ → *indem man weniger ausgibt* ✓',
    },
  ],

  exercises: [
    { type: 'mc', topic: 'konnektoren', q: 'Die Kosten sind gestiegen. ___ erhöht die Firma die Preise.', a: ['Folglich', 'Indem', 'Sodass', 'Obwohl'], tr: 'Maliyetler arttı. Dolayısıyla şirket fiyatları yükseltiyor.' },
    { type: 'mc', topic: 'konnektoren', q: 'Die Wirtschaft wächst. ___ ist die Arbeitslosigkeit hoch.', a: ['Dennoch', 'Folglich', 'Indem', 'Deshalb'], tr: 'Ekonomi büyüyor. Buna rağmen işsizlik yüksek.' },
    { type: 'mc', topic: 'konnektoren', q: 'Wir sparen Geld, ___ wir mit dem Fahrrad fahren.', a: ['indem', 'sodass', 'dennoch', 'folglich'], tr: 'Bisikletle giderek para biriktiriyoruz.' },
    { type: 'mc', topic: 'konnektoren', q: 'Die Nachfrage war riesig, ___ die Ware schnell ausverkauft war.', a: ['sodass', 'indem', 'dennoch', 'trotzdem'], tr: 'Talep çok büyüktü, bu yüzden mal hızla tükendi.' },
    { type: 'mc', topic: 'konnektoren', q: 'Der Export ist gestiegen, ___ der Import gesunken ist.', a: ['wohingegen', 'indem', 'folglich', 'zumal'], tr: 'İhracat arttı, oysa ithalat düştü.' },
    { type: 'mc', topic: 'konnektoren', q: 'Dennoch ___ viele Leute nicht.', a: ['sparen', 'sie sparen', 'sparen sie', 'gespart'], tr: 'Buna rağmen birçok insan tasarruf etmiyor.' },
    { type: 'mc', topic: 'konnektoren', q: 'Der Umsatz stieg, ___ die Firma neue Leute einstellen konnte.', a: ['sodass', 'folglich', 'dennoch', 'indem'], tr: 'Ciro arttı, bu sayede şirket yeni insanlar alabildi.' },
    { type: 'gap', topic: 'konnektoren', q: 'Man kann Steuern sparen, ___ man die Belege sammelt.', a: ['indem'], tr: 'Fişleri toplayarak vergiden tasarruf edilebilir.' },
    { type: 'gap', topic: 'konnektoren', q: 'Er hat wenig Geld. ___ fliegt er jedes Jahr in Urlaub. (buna rağmen)', a: ['Dennoch', 'Trotzdem'], tr: 'Az parası var. Buna rağmen her yıl tatile uçuyor.' },
    { type: 'gap', topic: 'konnektoren', q: 'Ich kaufe jetzt keine Wohnung, ___ die Zinsen so hoch sind. (üstelik … olduğundan)', a: ['zumal'], tr: 'Şimdi daire almıyorum, üstelik faizler bu kadar yüksekken.' },
    { type: 'order', topic: 'konnektoren', q: 'Ciro düştü. Dolayısıyla şirketin tasarruf etmesi gerekiyor.', a: ['Der', 'Umsatz', 'sank.', 'Folglich', 'muss', 'die', 'Firma', 'sparen.'] },
    { type: 'order', topic: 'konnektoren', q: 'Daha az harcayarak tasarruf ediyoruz.', a: ['Wir', 'sparen,', 'indem', 'wir', 'weniger', 'ausgeben.'] },
    { type: 'mc', topic: 'wortschatz', q: '„der Gewinn" kelimesinin zıt anlamlısı:', a: ['der Verlust', 'der Umsatz', 'die Steuer', 'der Kredit'] },
    { type: 'mc', topic: 'wortschatz', q: '„Die Preise sinken." ne demek?', a: ['Fiyatlar düşüyor.', 'Fiyatlar yükseliyor.', 'Fiyatlar sabit.', 'Fiyatlar açıklandı.'] },
    { type: 'mc', topic: 'wortschatz', q: '„nachhaltig" ne demek?', a: ['sürdürülebilir', 'kârlı', 'pahalı', 'rekabetçi'] },
  ],

  reading: {
    title: 'Ein kleines Café trotzt der Krise',
    text: ['Als die Energiepreise stark stiegen, mussten viele kleine Cafés schließen.', 'Das Café „Kaffeeklatsch" in Hamburg hat dennoch überlebt.', 'Die Besitzerin senkte die Kosten, indem sie neue, sparsame Geräte kaufte und das Angebot verkleinerte.', 'Außerdem verkauft sie jetzt Kuchen an Firmen in der Nachbarschaft, sodass sie auch am Vormittag Umsatz macht.', 'Andere Cafés erhöhten einfach die Preise, wohingegen sie die Preise fast gleich ließ.', 'Folglich kamen viele Stammgäste weiterhin – und brachten neue Kunden mit.'],
    gloss: { 'trotzt': 'direnir', 'überlebt': 'ayakta kaldı', 'Besitzerin': 'sahibi (kadın)', 'sparsame': 'tasarruflu', 'verkleinerte': 'küçülttü', 'Stammgäste': 'müdavimler' },
    questions: [
      { type: 'mc', q: 'Wie senkte die Besitzerin die Kosten?', a: ['mit sparsamen Geräten und kleinerem Angebot', 'mit höheren Preisen', 'mit weniger Personal', 'mit einem Kredit'] },
      { type: 'tf', q: 'Sie verkauft jetzt auch Kuchen an Firmen.', a: true },
      { type: 'tf', q: 'Sie hat die Preise stark erhöht.', a: false },
      { type: 'mc', q: 'Was war die Folge?', a: ['Die Stammgäste kamen weiter.', 'Das Café schloss.', 'Die Gäste blieben weg.', 'Sie zog um.'] },
    ],
  },

  listening: {
    title: 'Ein eigenes Geschäft?', scene: 'home', cast: { A: 'aylin', B: 'mehmet' },
    lines: [
      ['A', 'Papa, ich will einen Online-Shop für Keramik gründen.', 'Baba, seramik için bir online mağaza kurmak istiyorum.'],
      ['B', 'Das ist mutig. Die Zinsen sind hoch, folglich ist ein Kredit teuer.', 'Bu cesurca. Faizler yüksek, dolayısıyla kredi pahalı.'],
      ['A', 'Ich brauche keinen Kredit. Ich fange klein an, indem ich nur über soziale Medien verkaufe.', 'Krediye ihtiyacım yok. Sadece sosyal medya üzerinden satarak küçük başlayacağım.'],
      ['B', 'Gut. Und wenn die Nachfrage steigt?', 'İyi. Peki talep artarsa?'],
      ['A', 'Dann investiere ich in eine eigene Webseite. Dennoch behalte ich erst mal meinen Job.', 'O zaman kendi web sitesine yatırım yaparım. Yine de şimdilik işimi bırakmıyorum.'],
    ],
    questions: [
      { type: 'mc', q: 'Was möchte Aylin gründen?', a: ['einen Online-Shop', 'ein Café', 'eine Bank', 'eine Schule'] },
      { type: 'tf', q: 'Aylin braucht einen Kredit.', a: false },
      { type: 'tf', q: 'Aylin kündigt sofort ihren Job.', a: false },
    ],
  },
};
