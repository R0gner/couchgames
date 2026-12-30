import { formatNumber } from '../../frame/texts/de';

export const text = {
  /** The small way in */
  signIn: 'Anmelden',
  signedIn: 'Angemeldet',

  title: 'Keine Frage doppelt',
  why: 'Melde dich an, dann merken wir uns, welche Fragen du schon hattest. Auch auf einem neuen Handy.',
  /** One of the words that Google allows on its button: https://developers.google.com/identity/branding-guidelines?hl=de */
  google: 'Über Google anmelden',
  nobodyNeedsIt: 'Spielen kannst du auch ohne.',
  aboutData: 'Was wird gespeichert?',
  back: 'Zurück',
  goOn: 'Weiter',
  done: 'Fertig',
  moment: 'Einen Moment …',

  youAreIn: 'Du bist angemeldet',
  remembered: (n: number) => (n === 1 ? '1 Frage ist gemerkt.' : `${formatNumber(n)} Fragen sind gemerkt.`),
  newOnesFirst: 'Beim Spielen kommen zuerst die, die du noch nicht hattest.',
  signOut: 'Abmelden',
  remove: 'Alles löschen',
  sure: 'Wirklich alles löschen?',
  sureMeans: 'Dann vergessen wir auf allen Geräten, dass du angemeldet warst, und welche Fragen du hattest.',
  yesRemove: 'Ja, löschen',
  no: 'Nein',
  removed: 'Alles ist gelöscht',
  removedMeans: 'Nur dieses Gerät merkt sich noch selbst, welche Fragen dran waren.',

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
      'Welche Fragen du hattest und an welchem Tag. Wann du zuletzt da warst.',
      'Und ein Kennzeichen, das wir aus der Nummer deines Google-Kontos berechnen. Die Nummer selbst speichern wir nicht.',
      'Kein Name, keine E-Mail-Adresse.',
    ] },
    { title: 'Wofür', lines: [
      'Nur dafür, dass beim Spielen neue Fragen kommen.',
      'Es gibt keine Werbung und keine Statistik, und wir geben nichts weiter.',
      'Gespeichert wird nur, wenn du dich anmeldest. Das entscheidest du.',
    ] },
    { title: 'Was Google erfährt', lines: [
      'Dass du dich hier anmeldest, und wann.',
      'Was du spielst, erfährt Google von uns nicht.',
      'Deine Liste liegt nicht bei Google, sondern auf unserem Server bei der Firma Netcup.',
    ] },
    { title: 'Wie lange', lines: [
      'Bis du unter „Angemeldet“ auf „Alles löschen“ tippst. Dann ist es sofort weg.',
      'Warst du zwei Jahre nicht da, löschen wir es von selbst.',
      'Aus den Sicherungskopien verschwindet es etwas später.',
    ] },
    { title: 'Auf deinem Gerät', lines: [
      'Ein Cookie, damit du angemeldet bleibst, und beim Anmelden kurz ein zweites. Andere Cookies gibt es nicht.',
      'Ohne Anmeldung bleibt alles auf deinem Gerät: dein Name, deine Figur und welche Fragen dran waren.',
    ] },
    { title: 'Wer verantwortlich ist', lines: [
      contact,
      'Dort kannst du fragen, was über dich gespeichert ist. Beschweren kannst du dich auch bei einer Behörde für Datenschutz.',
    ] },
  ],
};
