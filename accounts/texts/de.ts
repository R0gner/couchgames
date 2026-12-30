export const text = {
  /** The small way in */
  signIn: 'Anmelden',
  /** The same way in for somebody who is signed in */
  mine: 'Mein Konto',
  privacy: 'Datenschutz',

  title: 'Dein Konto bei Couchgames',
  why: 'Melde dich an, dann merken wir uns deinen Namen, deine Figur und was du gespielt hast. Auch auf einem neuen Handy.',
  /** One of the words that Google allows on its button: https://developers.google.com/identity/branding-guidelines?hl=de */
  google: 'Über Google anmelden',
  nobodyNeedsIt: 'Spielen kannst du auch ohne.',
  aboutData: 'Was wird gespeichert?',
  back: 'Zurück',
  goOn: 'Weiter',
  done: 'Fertig',
  moment: 'Einen Moment …',

  youAreIn: 'Du bist angemeldet',
  changeName: 'Name ändern',
  changeLook: 'Figur ändern',
  save: 'Speichern',
  later: 'Später',
  signOut: 'Abmelden',
  remove: 'Konto löschen',
  sure: 'Konto wirklich löschen?',
  sureMeans: 'Dann bist du auf allen Geräten abgemeldet, und wir vergessen alles, was wir uns für dich gemerkt haben.',
  yesRemove: 'Ja, löschen',
  no: 'Nein',
  removed: 'Dein Konto ist gelöscht',
  removedMeans: 'Nur deine Geräte merken sich noch selbst, wer du bist und was du gespielt hast.',

  /** One sentence for whoever comes back from Google without being signed in */
  cancelled: 'Du bist nicht angemeldet. Das macht nichts, du kannst einfach weiterspielen.',
  failed: 'Das Anmelden hat gerade nicht geklappt. Du kannst einfach weiterspielen und es später noch einmal versuchen.',
  notNow: 'Das hat gerade nicht geklappt. Versuch es gleich noch einmal.',

  otherLanguage: 'English',
  toStart: 'Zur Startseite',
  page: (n: number, of: number) => `${n} von ${of}`,
  /** The page about the data, one thing on each page */
  data: (contact: string): readonly { title: string; lines: readonly string[] }[] => [
    { title: 'Was gespeichert wird', lines: [
      'Der Name und die Figur, die du hier wählst. Welche Fragen du hattest und an welchem Tag. Wann du zuletzt da warst.',
      'Und ein Kennzeichen, das wir aus der Nummer deines Google-Kontos berechnen, nicht die Nummer selbst.',
      'Von Google keinen Namen und keine E-Mail-Adresse, und auch keine Internet-Adresse.',
    ] },
    { title: 'Wofür', lines: [
      'Damit du auf jedem Gerät deinen Namen und deine Figur hast und beim Spielen neue Fragen kommen.',
      'Es gibt keine Werbung und keine Statistik, und wir verkaufen nichts.',
      'Gespeichert wird nur, wenn du dich anmeldest und damit einwilligst (Artikel 6 Absatz 1a DSGVO).',
    ] },
    { title: 'Was Google erfährt', lines: [
      'Dass du dich hier anmeldest, und wann.',
      'Was du spielst, erfährt Google von uns nicht.',
      'Was wir speichern, bekommt Google nicht.',
    ] },
    { title: 'Wo es liegt', lines: [
      'Auf unserem Server in Deutschland, bei der Firma Netcup.',
      'Jede Nacht machen wir eine Sicherungskopie. Sie liegt bei uns und bei Microsoft.',
      'Bei Microsoft ist sie verschlüsselt, dort kann sie niemand lesen.',
    ] },
    { title: 'Wie lange', lines: [
      'Bis du in deinem Konto auf „Konto löschen“ tippst. Dann ist es sofort weg.',
      'Warst du zwei Jahre nicht da, löschen wir es von selbst.',
      'Aus den Sicherungskopien ist es spätestens nach drei Monaten weg.',
    ] },
    { title: 'Auf deinem Gerät', lines: [
      'Ein Cookie, damit du angemeldet bleibst, und beim Anmelden kurz ein zweites. Sonst keine.',
      'Auch ohne Anmeldung merkt es sich deinen Namen, deine Figur und welche Fragen dran waren.',
      'Unser Server weiß es nur bis 45 Minuten nach dem Spielen.',
    ] },
    { title: 'Deine Rechte', lines: [
      'Deine Einwilligung kannst du jederzeit zurücknehmen: Tippe auf „Konto löschen“.',
      'Du kannst fragen, was über dich gespeichert ist, eine Kopie bekommen und Falsches ändern lassen.',
      'Beschweren kannst du dich bei einer Behörde für Datenschutz.',
    ] },
    { title: 'Wer verantwortlich ist', lines: [
      contact,
      'Melde dich dort, wenn du etwas zu deinen Daten wissen oder ändern möchtest.',
    ] },
  ],
};
