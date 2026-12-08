// B2 · Ünite 3 · Medya ve görüş
export default {
  id: 'b2-3', level: 'B2', n: 3, v: 1,
  title: 'Medya ve görüş',
  can: 'Haberlerde başkalarının sözlerini Konjunktiv I ile aktarır; medya hakkında görüş bildirir ve kaynağı değerlendirir.',
  topics: ['konjunktiv1'],

  words: [
    { de: 'die Schlagzeile', pl: 'die Schlagzeilen', tr: 'manşet', pos: 'isim' },
    { de: 'der Bericht', pl: 'die Berichte', tr: 'haber, rapor', pos: 'isim' },
    { de: 'der Kommentar', pl: 'die Kommentare', tr: 'yorum (köşe yazısı)', pos: 'isim' },
    { de: 'die Quelle', pl: 'die Quellen', tr: 'kaynak', pos: 'isim' },
    { de: 'die Pressekonferenz', pl: 'die Pressekonferenzen', tr: 'basın toplantısı', pos: 'isim' },
    { de: 'die Aussage', pl: 'die Aussagen', tr: 'ifade, beyan', pos: 'isim' },
    { de: 'die Meinungsfreiheit', tr: 'ifade özgürlüğü', pos: 'isim' },
    { de: 'die Falschmeldung', pl: 'die Falschmeldungen', tr: 'yalan haber', pos: 'isim' },
    { de: 'der Sprecher', pl: 'die Sprecher', tr: 'sözcü', pos: 'isim' },
    { de: 'das Publikum', tr: 'izleyici, kamuoyu', pos: 'isim' },
    { de: 'die Umfrage', pl: 'die Umfragen', tr: 'anket', pos: 'isim' },
    { de: 'der Einfluss', pl: 'die Einflüsse', tr: 'etki', pos: 'isim' },
    { de: 'die Glaubwürdigkeit', tr: 'güvenilirlik', pos: 'isim' },
    { de: 'berichten', tr: 'haber vermek, bildirmek', pos: 'fiil' },
    { de: 'behaupten', tr: 'iddia etmek', pos: 'fiil' },
    { de: 'betonen', tr: 'vurgulamak', pos: 'fiil' },
    { de: 'erklären', tr: 'açıklamak', pos: 'fiil' },
    { de: 'bestätigen', tr: 'doğrulamak', pos: 'fiil' },
    { de: 'dementieren', tr: 'yalanlamak', pos: 'fiil' },
    { de: 'verbreiten', tr: 'yaymak', pos: 'fiil' },
    { de: 'überprüfen', tr: 'kontrol etmek, doğrulamak', pos: 'fiil' },
    { de: 'kritisieren', tr: 'eleştirmek', pos: 'fiil' },
    { de: 'angeblich', tr: 'iddiaya göre, güya', pos: 'zarf' },
    { de: 'objektiv', tr: 'tarafsız, nesnel', pos: 'sıfat' },
    { de: 'einseitig', tr: 'tek taraflı', pos: 'sıfat' },
    { de: 'seriös', tr: 'ciddi, güvenilir', pos: 'sıfat' },
  ],

  grammar: [
    {
      topic: 'konjunktiv1', title: 'Konjunktiv I: dolaylı anlatım',
      text: [
        'Haberlerde gazeteci bir sözü **kendi sorumluluğunu almadan** aktarır: *Der Minister sagt, er **sei** zufrieden.*',
        'Yapım: fiil kökü + **-e**; en çok 3. tekil şahısta kullanılır: *er hab**e**, er komm**e**, er könn**e**, er wiss**e**, er werd**e***. **sein** düzensizdir: *ich sei, er sei, wir seien, sie seien*.',
        'Konjunktiv I, Präsens ile aynıysa (*sie haben → sie haben*) **Konjunktiv II** kullanılır: *Sie sagen, sie **hätten** keine Zeit.*',
      ],
      table: { head: ['Şahıs', 'sein', 'haben', 'können', 'kommen'], rows: [
        ['ich', 'sei', '(hätte)', 'könne', '(käme)'], ['du', 'sei(e)st', 'habest', 'könnest', 'kommest'], ['er/sie/es', 'sei', 'habe', 'könne', 'komme'], ['wir', 'seien', '(hätten)', '(könnten)', '(kämen)'], ['sie/Sie', 'seien', '(hätten)', '(könnten)', '(kämen)'],
      ] },
      mistake: '*Er sagt, er ist krank.* (günlük dil, haberde değil) → *Er sagt, er sei krank.* ✓',
    },
    {
      topic: 'konjunktiv1', title: 'Geçmiş ve gelecek Konjunktiv I',
      text: [
        'Geçmiş: **habe/sei + Partizip II** → *Er sagte, er **habe** das Geld nicht **gesehen**.* / *Sie erklärte, sie **sei** früher **gegangen**.*',
        'Gelecek: **werde + Infinitiv** → *Die Firma teilte mit, sie **werde** 200 Stellen **streichen**.*',
        'Soru → *ob* / soru kelimesi; emir → *sollen/mögen*: *Er fragte, ob ich Zeit **habe**.* / *Sie sagte, ich **solle** warten.*',
      ],
      table: { head: ['Doğrudan', 'Dolaylı (Konj. I)'], rows: [
        ['„Ich habe nichts gewusst."', 'Er sagt, er habe nichts gewusst.'],
        ['„Wir sind nicht schuld."', 'Sie betonen, sie seien nicht schuld.'],
        ['„Ich werde zurücktreten."', 'Sie erklärte, sie werde zurücktreten.'],
        ['„Kommen Sie morgen!"', 'Er sagte, ich solle morgen kommen.'],
      ] },
      mistake: '*Er sagte, er hat gegangen.* ✗ → *er sei gegangen* ✓',
    },
  ],

  exercises: [
    { type: 'mc', topic: 'konjunktiv1', q: 'Der Minister sagt, er ___ mit dem Ergebnis zufrieden.', a: ['sei', 'ist', 'wäre gewesen', 'seien'], tr: 'Bakan sonuçtan memnun olduğunu söylüyor.' },
    { type: 'mc', topic: 'konjunktiv1', q: 'Die Sprecherin erklärte, die Firma ___ keine Probleme.', a: ['habe', 'hat', 'haben', 'hätten'], tr: 'Sözcü, şirketin hiçbir sorunu olmadığını açıkladı.' },
    { type: 'mc', topic: 'konjunktiv1', q: 'Die Politiker behaupten, sie ___ nichts davon gewusst.', a: ['hätten', 'haben', 'habe', 'seien'], why: 'sie haben = Präsens → Konj. II', tr: 'Politikacılar bundan haberleri olmadığını iddia ediyor.' },
    { type: 'mc', topic: 'konjunktiv1', q: 'Laut Polizei ___ der Täter nach Berlin gefahren.', a: ['sei', 'habe', 'ist', 'wäre'], tr: 'Polise göre fail Berlin\'e gitmiş.' },
    { type: 'mc', topic: 'konjunktiv1', q: 'Er sagte, er ___ morgen eine Erklärung abgeben.', a: ['werde', 'wird', 'würde werden', 'werden'], tr: 'Yarın bir açıklama yapacağını söyledi.' },
    { type: 'mc', topic: 'konjunktiv1', q: 'Der Arzt sagte, ich ___ mehr schlafen.', a: ['solle', 'soll', 'sollen', 'sollst'], tr: 'Doktor daha çok uyumam gerektiğini söyledi.' },
    { type: 'mc', topic: 'konjunktiv1', q: 'Sie fragte, ___ ich Zeit habe.', a: ['ob', 'dass', 'wenn', 'als'], tr: 'Vaktim olup olmadığını sordu.' },
    { type: 'gap', topic: 'konjunktiv1', q: 'Die Firma teilt mit, sie ___ 100 neue Mitarbeiter einstellen. (können)', a: ['könne'], tr: 'Şirket 100 yeni çalışan alabileceğini bildiriyor.' },
    { type: 'gap', topic: 'konjunktiv1', q: 'Der Zeuge sagt, er ___ den Unfall gesehen. (haben)', a: ['habe'], tr: 'Tanık kazayı gördüğünü söylüyor.' },
    { type: 'gap', topic: 'konjunktiv1', q: 'Die Bürgermeisterin betont, die Stadt ___ sicher. (sein)', a: ['sei'], tr: 'Belediye başkanı şehrin güvenli olduğunu vurguluyor.' },
    { type: 'gap', topic: 'konjunktiv1', q: '„Wir sind bereit." → Sie sagen, sie ___ bereit.', a: ['seien'], tr: 'Hazır olduklarını söylüyorlar.' },
    { type: 'order', topic: 'konjunktiv1', q: 'Sözcü, şirketin bilgisi olmadığını söyledi.', a: ['Der', 'Sprecher', 'sagte,', 'die', 'Firma', 'habe', 'nichts', 'gewusst.'] },
    { type: 'mc', topic: 'wortschatz', q: '„dementieren" ne demek?', a: ['yalanlamak', 'doğrulamak', 'yaymak', 'vurgulamak'] },
    { type: 'mc', topic: 'wortschatz', q: '„eine Falschmeldung verbreiten" ne demek?', a: ['yalan haber yaymak', 'haberi doğrulamak', 'manşet atmak', 'yorum yazmak'] },
    { type: 'mc', topic: 'wortschatz', q: '„angeblich" ne demek?', a: ['iddiaya göre', 'kesinlikle', 'maalesef', 'neyse ki'] },
  ],

  reading: {
    title: 'Wie erkennt man Falschmeldungen?',
    text: ['Im Internet verbreiten sich Falschmeldungen oft schneller als echte Nachrichten.', 'Eine Medienexpertin erklärte in einem Interview, man solle immer zuerst die Quelle überprüfen.', 'Seriöse Medien nennten ihre Quellen und trennten Bericht und Kommentar, sagte sie.', 'Besonders vorsichtig solle man bei sehr emotionalen Schlagzeilen sein.', 'Laut einer Umfrage hat fast die Hälfte der Jugendlichen schon einmal eine Falschmeldung geteilt.', 'Die Expertin betonte, Medienkompetenz müsse deshalb schon in der Schule unterrichtet werden.'],
    gloss: { 'verbreiten sich': 'yayılır', 'nennten': 'belirtirler (Konj. II)', 'trennten': 'ayırırlar (Konj. II)', 'emotional': 'duygusal', 'geteilt': 'paylaşmış', 'Medienkompetenz': 'medya okuryazarlığı' },
    questions: [
      { type: 'mc', q: 'Was soll man laut Expertin zuerst tun?', a: ['die Quelle überprüfen', 'die Nachricht teilen', 'einen Kommentar schreiben', 'die Zeitung kaufen'] },
      { type: 'tf', q: 'Seriöse Medien trennen Bericht und Kommentar.', a: true },
      { type: 'mc', q: 'Wie viele Jugendliche haben schon eine Falschmeldung geteilt?', a: ['fast die Hälfte', 'fast alle', 'sehr wenige', 'ein Viertel'] },
      { type: 'tf', q: 'Die Expertin meint, Medienkompetenz sei kein Thema für die Schule.', a: false },
    ],
  },

  listening: {
    title: 'Hast du das gelesen?', scene: 'cafe', cast: { A: 'anna', B: 'mehmet' },
    lines: [
      ['A', 'Hast du das gelesen? Angeblich soll die Stadt den Park verkaufen.', 'Bunu okudun mu? Güya belediye parkı satacakmış.'],
      ['B', 'Wo stand das denn? In der Zeitung?', 'Nerede yazıyordu? Gazetede mi?'],
      ['A', 'Nein, auf so einer Seite im Internet. Da steht, der Bürgermeister habe den Vertrag schon unterschrieben.', 'Hayır, internetteki bir sitede. Orada belediye başkanının sözleşmeyi çoktan imzaladığı yazıyor.'],
      ['B', 'Hm. Ich habe heute die Nachrichten gehört. Der Sprecher der Stadt sagte, das sei eine Falschmeldung.', 'Hmm. Bugün haberleri dinledim. Belediye sözcüsü bunun yalan haber olduğunu söyledi.'],
      ['A', 'Wirklich? Dann sollte ich das lieber nicht teilen.', 'Gerçekten mi? O zaman paylaşmasam iyi olur.'],
    ],
    questions: [
      { type: 'mc', q: 'Was soll die Stadt angeblich verkaufen?', a: ['den Park', 'das Rathaus', 'die Schule', 'den Bahnhof'] },
      { type: 'mc', q: 'Wo hat Anna die Meldung gelesen?', a: ['im Internet', 'in der Zeitung', 'im Rathaus', 'in einer Zeitschrift'] },
      { type: 'tf', q: 'Der Sprecher der Stadt hat die Meldung bestätigt.', a: false },
    ],
  },
};
