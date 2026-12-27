/** All texts of the trial, English and German. The language of the device decides. */
export type Device = 'android' | 'iphone' | 'laptop';
export type StepId = 'sound' | 'change' | 'touch' | 'smooth' | 'back' | 'pads' | 'sleep' | 'awake' | 'keys' | 'padsAgain' | 'escape';

const en = {
  title: 'Trial run',
  intro: 'Does a game inside of our page feel the same as on its own? Eight things to try, ten minutes. Nothing is sent, at the end there is a text to copy.',
  device: 'What are you holding?',
  devices: { android: 'Android phone', iphone: 'iPhone', laptop: 'Laptop at the TV' },
  begin: 'Start', other: 'Deutsch', goOn: 'Go on', anew: 'From the beginning',
  of: (n: number, all: number) => `${n} of ${all}`,
  open: { rotbox: 'Open Rotbox', probe: 'Open the test game' },
  alone: 'Rotbox without a frame',
  works: 'Works', fails: 'Does not work', remark: 'Remark, if you like', next: 'Next', skip: 'Cannot try this',
  back: 'Back', change: 'Change', opening: 'One moment',
  measuring: 'Eight seconds more, the page is measuring. Please do not touch anything.',
  done: 'Done, thank you!', copyThis: 'Copy this text and send it in the chat:', copy: 'Copy', copied: 'Copied',
  app: 'If you have time: add this page to the home screen, open it there and do it again. As an app some things are different.',
  steps: {
    sound: { title: 'Sound', text: 'Turn the sound up and open the test game. Do you hear a tune right away, without touching anything again?' },
    change: { title: 'Changing the game', text: 'Open Rotbox. Tap "Change" at the top four times. Does the picture keep filling the screen, and does the tune come right away every time?' },
    touch: { title: 'Several fingers', text: 'Start a round in Rotbox. Walk with one thumb, aim with the other and tap the abilities. Does all of it work at the same time, and nothing zooms or slides?' },
    smooth: { title: 'Smoothness', text: 'Play a minute of Rotbox here. Then open it without a frame and play again. Does it feel the same?' },
    back: { title: 'Going back', text: 'Open Rotbox, go into a menu and swipe back. It should go back one step in the game first. Swipe on until the game is gone. Are you here again?' },
    pads: { title: 'Controllers', text: 'Connect all controllers and open the test game. Press a button on each of them. Does every one of them show up?' },
    sleep: { title: 'Locking the phone', text: 'Start a round in Rotbox, lock the phone, wait ten seconds and unlock it. Is the game still there, with sound, and does it fill the screen?' },
    awake: { title: 'Staying awake', text: 'Open the test game, put the device down and do not touch it until the clock says 3:00. Has the screen stayed on and bright?' },
    keys: { title: 'Keyboard', text: 'Open Rotbox and do not touch the mouse. Do the arrow keys and Enter work in its menu at once?' },
    padsAgain: { title: 'Controllers after a change', text: 'Open Rotbox and choose something with a controller. Then "Change" twice. Does the controller still work in Rotbox, at the latest with the second press?' },
    escape: { title: 'Escape', text: 'Start a round in Rotbox and press Escape briefly. Does the menu of the game open, and the picture still fills the screen?' },
  },
  /** Said differently on one device */
  special: {
    iphone: {
      sound: 'Turn off silent mode, turn the sound up and open the test game. Do you hear a tune right away, without touching anything again?',
      change: 'Open Rotbox. Tap "Change" at the top four times. Does the tune come right away every time, or do you have to touch the test game first?',
      back: 'Open Rotbox, go into a menu and swipe from the left edge. It should go back one step in the game first. Swipe on until the game is gone. Are you here again?',
      sleep: 'Start a round in Rotbox, lock the phone, wait ten seconds and unlock it. Is the game still there, with sound?',
    },
    android: {}, laptop: {},
  } as Record<Device, Partial<Record<StepId, string>>>,
  probe: {
    title: 'Test game', sound: 'Sound', touch: 'Most fingers at once', keys: 'Last key', pads: 'Controllers', rest: 'Untouched for', none: 'nothing yet',
    soundAuto: 'plays by itself', soundTouched: 'plays since you touched it', soundTap: 'touch the screen once',
  },
  report: {
    title: 'Couchgames trial', app: 'installed as an app', tab: 'in the browser', answers: 'Answers', measured: 'Measured', events: 'What happened',
    skipped: 'not tried', yes: 'yes', no: 'no',
    sound: 'Sound in the frame', auto: 'without a touch', touched: 'only after a touch', ms: 'ms from the tap to the sound',
    full: 'Full screen', wake: 'Wake lock', pads: 'Controllers in the frame', padsTop: 'Controllers in the page', smooth: 'Pictures per second, page and frame', line: 'Connection to the server',
    fingers: 'Most fingers at once', keys: 'Keys without a click', vibrate: 'Vibration in the frame', here: 'Allowed in the frame',
  },
};
export type Texts = typeof en;

const de: Texts = {
  title: 'Probefahrt',
  intro: 'Fühlt sich ein Spiel in unserer Seite genauso an wie allein? Acht Dinge zum Ausprobieren, zehn Minuten. Nichts wird verschickt, am Ende steht ein Text zum Kopieren.',
  device: 'Was hast du vor dir?',
  devices: { android: 'Android-Handy', iphone: 'iPhone', laptop: 'Laptop am Fernseher' },
  begin: 'Los geht’s', other: 'English', goOn: 'Weitermachen', anew: 'Von vorn',
  of: (n, all) => `${n} von ${all}`,
  open: { rotbox: 'Rotbox öffnen', probe: 'Testspiel öffnen' },
  alone: 'Rotbox ohne Rahmen',
  works: 'Geht', fails: 'Geht nicht', remark: 'Bemerkung, wenn du magst', next: 'Weiter', skip: 'Kann ich nicht testen',
  back: 'Zurück', change: 'Wechseln', opening: 'Einen Moment',
  measuring: 'Noch acht Sekunden, die Seite misst. Bitte nichts anfassen.',
  done: 'Fertig, danke!', copyThis: 'Diesen Text kopieren und im Chat schicken:', copy: 'Kopieren', copied: 'Kopiert',
  app: 'Wenn du noch Zeit hast: Lege die Seite auf den Startbildschirm, öffne sie dort und mach es noch einmal. Als App ist manches anders.',
  steps: {
    sound: { title: 'Ton', text: 'Dreh den Ton auf und öffne das Testspiel. Hörst du sofort eine Melodie, ohne noch einmal etwas anzufassen?' },
    change: { title: 'Spiel wechseln', text: 'Öffne Rotbox. Tippe oben viermal auf „Wechseln“. Füllt das Bild weiter den ganzen Bildschirm, und kommt die Melodie jedes Mal sofort?' },
    touch: { title: 'Mehrere Finger', text: 'Starte in Rotbox eine Runde. Lauf mit einem Daumen, ziele mit dem anderen und tippe auf die Fähigkeiten. Klappt alles gleichzeitig, und nichts zoomt oder rutscht?' },
    smooth: { title: 'Flüssig', text: 'Spiel hier eine Minute Rotbox. Öffne es dann ohne Rahmen und spiel noch einmal. Fühlt es sich gleich an?' },
    back: { title: 'Zurückwischen', text: 'Öffne Rotbox, geh in ein Menü und wische zurück. Es sollte erst im Spiel einen Schritt zurückgehen. Wische weiter, bis das Spiel weg ist. Bist du wieder hier?' },
    pads: { title: 'Controller', text: 'Verbinde alle Controller und öffne das Testspiel. Drück auf jedem einen Knopf. Taucht jeder auf?' },
    sleep: { title: 'Handy sperren', text: 'Starte in Rotbox eine Runde, sperr das Handy, warte zehn Sekunden und entsperr es. Ist das Spiel noch da, mit Ton, und füllt es den Bildschirm?' },
    awake: { title: 'Wach bleiben', text: 'Öffne das Testspiel, leg das Gerät hin und fass es nicht an, bis die Uhr 3:00 zeigt. Ist der Bildschirm an und hell geblieben?' },
    keys: { title: 'Tastatur', text: 'Öffne Rotbox und fass die Maus nicht mehr an. Gehen Pfeiltasten und Enter in seinem Menü sofort?' },
    padsAgain: { title: 'Controller nach dem Wechsel', text: 'Öffne Rotbox und wähle etwas mit einem Controller aus. Dann zweimal „Wechseln“. Geht der Controller in Rotbox noch, spätestens beim zweiten Drücken?' },
    escape: { title: 'Escape', text: 'Starte in Rotbox eine Runde und drück kurz Escape. Geht das Menü des Spiels auf, und das Bild füllt weiter den Bildschirm?' },
  },
  special: {
    iphone: {
      sound: 'Schalte „Stumm“ aus, dreh den Ton auf und öffne das Testspiel. Hörst du sofort eine Melodie, ohne noch einmal etwas anzufassen?',
      change: 'Öffne Rotbox. Tippe oben viermal auf „Wechseln“. Kommt die Melodie jedes Mal sofort, oder musst du das Testspiel erst berühren?',
      back: 'Öffne Rotbox, geh in ein Menü und wische vom linken Rand. Es sollte erst im Spiel einen Schritt zurückgehen. Wische weiter, bis das Spiel weg ist. Bist du wieder hier?',
      sleep: 'Starte in Rotbox eine Runde, sperr das Handy, warte zehn Sekunden und entsperr es. Ist das Spiel noch da, mit Ton?',
    },
    android: {}, laptop: {},
  },
  probe: {
    title: 'Testspiel', sound: 'Ton', touch: 'Meiste Finger zugleich', keys: 'Letzte Taste', pads: 'Controller', rest: 'Nicht angefasst seit', none: 'noch nichts',
    soundAuto: 'spielt von allein', soundTouched: 'spielt, seit du getippt hast', soundTap: 'tippe einmal auf den Bildschirm',
  },
  report: {
    title: 'Couchgames Probefahrt', app: 'als App installiert', tab: 'im Browser', answers: 'Antworten', measured: 'Gemessen', events: 'Was passiert ist',
    skipped: 'nicht getestet', yes: 'ja', no: 'nein',
    sound: 'Ton im Rahmen', auto: 'ohne Berührung', touched: 'erst nach einer Berührung', ms: 'ms vom Tippen bis zum Ton',
    full: 'Vollbild', wake: 'Bildschirm wach', pads: 'Controller im Rahmen', padsTop: 'Controller in der Seite', smooth: 'Bilder pro Sekunde, Seite und Rahmen', line: 'Verbindung zum Server',
    fingers: 'Meiste Finger zugleich', keys: 'Tasten ohne Klick', vibrate: 'Vibration im Rahmen', here: 'Im Rahmen erlaubt',
  },
};
export const texts = { en, de };
