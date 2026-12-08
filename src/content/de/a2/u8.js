// A2 · Ünite 8 · Komşular ve gelecek
export default {
  id: 'a2-8', level: 'A2', n: 8, v: 1,
  title: 'Komşular ve gelecek',
  can: 'Gelecek planlarını anlatır, tahminde bulunur, yazılı anlatımlarda geçmişi okur, komşuya kısa e-posta yazar.',
  topics: ['futur', 'praeteritum'],

  words: [
    { de: 'der Nachbar', pl: 'die Nachbarn', tr: 'komşu (erkek)', pos: 'isim' },
    { de: 'die Nachbarin', pl: 'die Nachbarinnen', tr: 'komşu (kadın)', pos: 'isim' },
    { de: 'die Hausordnung', pl: 'die Hausordnungen', tr: 'bina kuralları', pos: 'isim' },
    { de: 'der Müll', tr: 'çöp', pos: 'isim' },
    { de: 'der Lärm', tr: 'gürültü', pos: 'isim' },
    { de: 'die Ruhe', tr: 'sessizlik, huzur', pos: 'isim' },
    { de: 'der Hausmeister', pl: 'die Hausmeister', tr: 'kapıcı, yönetici', pos: 'isim' },
    { de: 'der Schlüssel', pl: 'die Schlüssel', tr: 'anahtar', pos: 'isim' },
    { de: 'das Paket', pl: 'die Pakete', tr: 'paket, koli', pos: 'isim', ex: ['Können Sie mein Paket annehmen?', 'Paketimi teslim alabilir misiniz?', 'kk'] },
    { de: 'die Zukunft', tr: 'gelecek', pos: 'isim' },
    { de: 'der Plan', pl: 'die Pläne', tr: 'plan', pos: 'isim' },
    { de: 'der Traum', pl: 'die Träume', tr: 'rüya, hayal', pos: 'isim' },
    { de: 'das Ziel', pl: 'die Ziele', tr: 'hedef', pos: 'isim' },
    { de: 'die Möglichkeit', pl: 'die Möglichkeiten', tr: 'imkân, olasılık', pos: 'isim' },
    { de: 'werden', tr: 'olmak; (gelecek zaman yardımcı fiili)', pos: 'fiil', ex: ['Morgen wird es regnen.', 'Yarın yağmur yağacak.', 'kk'] },
    { de: 'planen', tr: 'planlamak', pos: 'fiil' },
    { de: 'hoffen', tr: 'ummak', pos: 'fiil' },
    { de: 'stören', tr: 'rahatsız etmek', pos: 'fiil' },
    { de: 'sich beschweren', tr: 'şikâyet etmek', pos: 'fiil' },
    { de: 'annehmen', tr: 'teslim almak, kabul etmek', pos: 'fiil' },
    { de: 'gießen', tr: '(çiçek) sulamak', pos: 'fiil' },
    { de: 'trennen', tr: 'ayırmak (Müll trennen: çöpü ayrıştırmak)', pos: 'fiil' },
    { de: 'leihen', tr: 'ödünç vermek/almak', pos: 'fiil' },
    { de: 'wahrscheinlich', tr: 'muhtemelen', pos: 'zarf' },
    { de: 'bestimmt', tr: 'kesinlikle, mutlaka', pos: 'zarf' },
    { de: 'vielleicht', tr: 'belki', pos: 'zarf' },
    { de: 'bald', tr: 'yakında', pos: 'zarf' },
    { de: 'nächstes Jahr', tr: 'gelecek yıl', pos: 'ifade' },
    { de: 'in Zukunft', tr: 'gelecekte', pos: 'ifade' },
    { de: 'hilfsbereit', tr: 'yardımsever', pos: 'sıfat' },
    { de: 'freundlich', tr: 'güler yüzlü, kibar', pos: 'sıfat' },
    { de: 'unfreundlich', tr: 'kaba, soğuk', pos: 'sıfat' },
  ],

  grammar: [
    {
      topic: 'futur', title: 'Gelecek zaman: werden + mastar',
      text: [
        'Almancada gelecek çoğunlukla **şimdiki zaman + zaman ifadesi** ile söylenir: *Morgen fahre ich nach Berlin.*',
        '**Futur I** (*werden* + mastar sonda) daha çok **tahmin**, **söz** ya da **güçlü niyet** için kullanılır: *Es **wird** morgen **regnen**.* — *Ich **werde** dir **helfen**.*',
        '*werden* düzensizdir: *ich werde, du wirst, er wird, wir werden, ihr werdet, sie werden*. Tek başına "olmak" anlamı da vardır: *Er wird Arzt.*',
      ],
      table: { head: ['Zamir', 'werden', 'Örnek'], rows: [
        ['ich', 'werde', 'Ich werde mehr lernen.'], ['du', 'wirst', 'Du wirst es schaffen!'], ['er / sie / es', 'wird', 'Es wird kalt werden.'],
        ['wir', 'werden', 'Wir werden umziehen.'], ['ihr', 'werdet', 'Ihr werdet sehen.'], ['sie / Sie', 'werden', 'Sie werden bald kommen.'],
      ] },
      mistake: '*Ich werde morgen gehe.* ✗ → *Ich werde morgen gehen.* ✓ · *du werdest* ✗ → *du wirst* ✓',
    },
    {
      topic: 'praeteritum', title: 'Präteritum: düzenli fiiller',
      text: [
        'Yazı dilinde (hikâye, haber, e-posta) geçmiş çoğunlukla **Präteritum** ile anlatılır.',
        'Düzenli fiiller: kök + **-te**: *machen → machte, wohnen → wohnte, arbeiten → arbeitete* (kök -t/-d ile bitiyorsa -ete).',
        'Ekler: *ich -te, du -test, er -te, wir -ten, ihr -tet, sie -ten*. *ich* ve *er* yine aynı.',
      ],
      table: { head: ['Zamir', 'wohnen', 'arbeiten'], rows: [
        ['ich', 'wohnte', 'arbeitete'], ['du', 'wohntest', 'arbeitetest'], ['er / sie / es', 'wohnte', 'arbeitete'], ['wir', 'wohnten', 'arbeiteten'], ['ihr', 'wohntet', 'arbeitetet'], ['sie / Sie', 'wohnten', 'arbeiteten'],
      ] },
      mistake: '*er wohnt* (şimdiki) ↔ *er wohnte* (geçmiş): okurken -te ekine dikkat!',
    },
    {
      topic: 'praeteritum', title: 'Präteritum: sık düzensiz fiiller',
      text: [
        'Düzensiz fiillerde kök değişir, *ich/er* biçiminde ek yoktur: *gehen → ging, kommen → kam, sehen → sah, geben → gab, finden → fand, sprechen → sprach, bleiben → blieb, schreiben → schrieb*.',
        'Karma fiiller hem kök değiştirir hem *-te* alır: *denken → dachte, bringen → brachte, wissen → wusste, kennen → kannte*.',
        'A2\'de bunları **okurken tanıman** yeterli; konuşurken Perfekt kullanabilirsin.',
      ],
      table: { head: ['Mastar', 'Präteritum', 'Perfekt'], rows: [
        ['gehen', 'ging', 'ist gegangen'], ['kommen', 'kam', 'ist gekommen'], ['sehen', 'sah', 'hat gesehen'], ['finden', 'fand', 'hat gefunden'], ['denken', 'dachte', 'hat gedacht'], ['wissen', 'wusste', 'hat gewusst'],
      ] },
    },
  ],

  exercises: [
    { type: 'mc', topic: 'futur', q: 'Morgen ___ es bestimmt regnen.', a: ['wird', 'werdet', 'wirst', 'werde'], why: 'es → wird', tr: 'Yarın kesin yağmur yağacak.' },
    { type: 'mc', topic: 'futur', q: 'Ich ___ dir beim Umzug helfen.', a: ['werde', 'wird', 'werden', 'wirst'], tr: 'Taşınmada sana yardım edeceğim.' },
    { type: 'mc', topic: 'futur', q: 'Du wirst die Prüfung ___.', a: ['bestehen', 'bestehst', 'bestanden', 'bestehe'], why: 'werden + mastar sonda', tr: 'Sınavı geçeceksin.' },
    { type: 'gap', topic: 'futur', q: 'Was ___ ihr nächstes Jahr machen? (werden)', a: ['werdet'], tr: 'Gelecek yıl ne yapacaksınız?' },
    { type: 'gap', topic: 'futur', q: 'Mein Bruder ___ Arzt. (werden, şimdiki zaman)', a: ['wird'], tr: 'Ağabeyim doktor oluyor.' },
    { type: 'mc', topic: 'praeteritum', q: 'Früher ___ wir in Bursa. (wohnen, Präteritum)', a: ['wohnten', 'wohnen', 'wohnte', 'gewohnt'], tr: 'Eskiden Bursa\'da oturuyorduk.' },
    { type: 'mc', topic: 'praeteritum', q: 'Sie ___ zehn Stunden. (arbeiten, Präteritum)', a: ['arbeitete', 'arbeitet', 'arbeitte', 'arbeiten'], why: 'Kök -t ile bitiyor → -ete', tr: 'On saat çalıştı.' },
    { type: 'mc', topic: 'praeteritum', q: '„Er ging nach Hause." Mastar hangisi?', a: ['gehen', 'gießen', 'geben', 'gelten'] },
    { type: 'mc', topic: 'praeteritum', q: '„Wir kamen spät an." Mastar hangisi?', a: ['ankommen', 'kaufen', 'kennen', 'können'] },
    { type: 'mc', topic: 'praeteritum', q: 'Ich ___ nicht, dass du hier wohnst. (wissen, Präteritum)', a: ['wusste', 'wisste', 'weißte', 'wussten'], tr: 'Burada oturduğunu bilmiyordum.' },
    { type: 'gap', topic: 'praeteritum', q: 'Er ___ einen Brief an den Hausmeister. (schreiben, Präteritum)', a: ['schrieb'], tr: 'Yöneticiye bir mektup yazdı.' },
    { type: 'order', topic: 'futur', q: 'Gelecek yıl büyük ihtimalle taşınacağız.', a: ['Nächstes', 'Jahr', 'werden', 'wir', 'wahrscheinlich', 'umziehen.'] },
    { type: 'mc', topic: 'wortschatz', q: '„hilfsbereit" ne demek?', a: ['yardımsever', 'yardıma muhtaç', 'kaba', 'meşgul'] },
    { type: 'mc', topic: 'wortschatz', q: 'Komşuna kibarca rica: Paketimi teslim alabilir misiniz?', a: ['Könnten Sie mein Paket annehmen?', 'Nehmen Sie mein Paket!', 'Ich nehme Ihr Paket.', 'Wo ist mein Paket?'] },
    { type: 'mc', topic: 'wortschatz', q: '„Ruhe" ne demek?', a: ['sessizlik, huzur', 'gürültü', 'kural', 'çöp'] },
  ],

  reading: {
    title: 'Ein Zettel im Treppenhaus',
    text: ['Liebe Nachbarn, ich heiße Elif Yılmaz und wohne seit Januar in der Wohnung 3b.', 'Am Samstag feiere ich meinen Geburtstag. Es wird vielleicht ein bisschen laut werden.', 'Ich hoffe, das stört Sie nicht zu sehr. Die Party wird um 23 Uhr zu Ende sein.', 'Wenn Sie möchten, kommen Sie gern vorbei! Es gibt türkisches Essen.', 'Letztes Jahr wohnte ich noch in İzmir, und dort feierten wir oft mit allen Nachbarn zusammen.', 'Viele Grüße, Elif (3. Stock)'],
    gloss: { 'Zettel': 'not kâğıdı', 'Treppenhaus': 'merdiven boşluğu', 'zu Ende': 'sona ermiş', 'vorbeikommen': 'uğramak', 'mit allen': 'herkesle' },
    questions: [
      { type: 'tf', q: 'Elif wohnt seit Januar im Haus.', a: true },
      { type: 'mc', q: 'Bis wann geht die Party?', a: ['bis 23 Uhr', 'bis Mitternacht', 'bis 22 Uhr', 'bis zum Morgen'] },
      { type: 'tf', q: 'Elif lädt die Nachbarn ein.', a: true },
      { type: 'mc', q: 'Was machten die Nachbarn in İzmir oft?', a: ['Sie feierten zusammen.', 'Sie beschwerten sich.', 'Sie zogen um.', 'Sie arbeiteten zusammen.'] },
    ],
  },

  listening: {
    title: 'Pläne für die Zukunft', scene: 'park', cast: { A: 'elif', B: 'jonas' },
    lines: [
      ['A', 'Jonas, was wirst du nach dem Studium machen?', 'Jonas, okuldan sonra ne yapacaksın?'],
      ['B', 'Ich werde wahrscheinlich nach Wien zurückgehen. Meine Familie wohnt dort.', 'Muhtemelen Viyana\'ya döneceğim. Ailem orada oturuyor.'],
      ['A', 'Oh, schade! Ich werde dich vermissen.', 'Aa, ne yazık! Seni özleyeceğim.'],
      ['B', 'Keine Sorge, das wird erst in zwei Jahren sein. Und du?', 'Merak etme, bu ancak iki yıl sonra olacak. Ya sen?'],
      ['A', 'Ich hoffe, dass ich hier eine Stelle als Lehrerin finde. Nächstes Jahr mache ich die B2-Prüfung.', 'Burada öğretmen olarak bir iş bulmayı umuyorum. Gelecek yıl B2 sınavına gireceğim.'],
      ['B', 'Du wirst sie bestimmt bestehen!', 'Kesinlikle geçeceksin!'],
    ],
    questions: [
      { type: 'mc', q: 'Wohin wird Jonas wahrscheinlich gehen?', a: ['nach Wien', 'nach İzmir', 'nach Berlin', 'in die Schweiz'] },
      { type: 'mc', q: 'Wann wird das sein?', a: ['in zwei Jahren', 'nächstes Jahr', 'bald', 'im Sommer'] },
      { type: 'mc', q: 'Was macht Elif nächstes Jahr?', a: ['die B2-Prüfung', 'ein Studium', 'eine Reise nach Wien', 'eine Ausbildung'] },
    ],
  },
};
