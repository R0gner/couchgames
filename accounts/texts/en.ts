import type { text as german } from './de';

export const text: typeof german = {
  signIn: 'Sign in',
  mine: 'My account',
  privacy: 'Privacy',

  title: 'Your Couchgames account',
  why: 'Sign in and we will remember your name, your figure and what you have played. On a new phone as well.',
  google: 'Sign in with Google',
  nobodyNeedsIt: 'You can play without it.',
  aboutData: 'What is stored?',
  back: 'Back',
  goOn: 'Next',
  done: 'Done',
  moment: 'One moment …',

  youAreIn: 'You are signed in',
  changeName: 'Change name',
  changeLook: 'Change figure',
  save: 'Save',
  later: 'Later',
  signOut: 'Sign out',
  remove: 'Delete account',
  sure: 'Really delete your account?',
  sureMeans: 'Then you are signed out on all devices, and we forget everything we have remembered for you.',
  yesRemove: 'Yes, delete',
  no: 'No',
  removed: 'Your account is deleted',
  removedMeans: 'Only your devices still remember by themselves who you are and what you have played.',

  cancelled: 'You are not signed in. That is fine, just go on playing.',
  failed: 'Signing in did not work just now. Just go on playing, and try again later.',
  notNow: 'That did not work just now. Please try again in a moment.',

  otherLanguage: 'Deutsch',
  toStart: 'To the start page',
  page: (n, of) => `${n} of ${of}`,
  data: (contact) => [
    { title: 'What is stored', lines: [
      'The name and the figure that you choose here. Which questions you have had, and on which day. When you were last here.',
      'And a mark that we work out from the number of your Google account, not the number itself.',
      'No name and no email address from Google, and no internet address either.',
    ] },
    { title: 'What for', lines: [
      'So that you have your name and your figure on every device, and new questions come when you play.',
      'There are no ads and no statistics, and we sell nothing.',
      'It is only stored if you sign in and so agree to it (Article 6(1)(a) GDPR).',
    ] },
    { title: 'What Google learns', lines: [
      'That you sign in here, and when.',
      'Google does not learn from us what you play.',
      'Google does not get what we store.',
    ] },
    { title: 'Where it is', lines: [
      'On our server in Germany, at a company called Netcup.',
      'Every night we make a backup copy. We keep it, and so does Microsoft.',
      'At Microsoft it is encrypted, and nobody can read it there.',
    ] },
    { title: 'For how long', lines: [
      'Until you tap “Delete account” in your account. Then it is gone at once.',
      'If you have not been here for two years, we delete it ourselves.',
      'It is gone from the backup copies after three months at the latest.',
    ] },
    { title: 'On your device', lines: [
      'A cookie that keeps you signed in, and for a short time a second one while you sign in. No others.',
      'Even without signing in it remembers your name, your figure and which questions there were.',
      'Our server only knows it until 45 minutes after the game.',
    ] },
    { title: 'Your rights', lines: [
      'You can take back your consent at any time: tap “Delete account”.',
      'You can ask what is stored about you, get a copy of it, and have mistakes corrected.',
      'You can complain to a data protection authority.',
    ] },
    { title: 'Who is responsible', lines: [
      contact,
      'Get in touch there if you want to know or change anything about your data.',
    ] },
  ],
};
