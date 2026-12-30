import { formatNumber } from '../../frame/texts/en';
import type { text as german } from './de';

export const text: typeof german = {
  signIn: 'Sign in',
  signedIn: 'Signed in',
  privacy: 'Privacy',

  title: 'No question twice',
  why: 'Sign in and we will remember which questions you have had. On a new phone as well.',
  google: 'Sign in with Google',
  nobodyNeedsIt: 'You can play without it.',
  aboutData: 'What is stored?',
  back: 'Back',
  goOn: 'Next',
  done: 'Done',
  moment: 'One moment …',

  youAreIn: 'You are signed in',
  remembered: (n) => (n === 1 ? '1 question is remembered.' : `${formatNumber(n)} questions are remembered.`),
  newOnesFirst: 'When you play, the ones you have not had yet come first.',
  signOut: 'Sign out',
  remove: 'Delete everything',
  sure: 'Really delete everything?',
  sureMeans: 'Then you are signed out on all devices, and we forget which questions you have had.',
  yesRemove: 'Yes, delete',
  no: 'No',
  removed: 'Everything is deleted',
  removedMeans: 'Only your devices still remember by themselves which questions there were.',

  cancelled: 'You are not signed in. That is fine, just go on playing.',
  failed: 'Signing in did not work just now. Just go on playing, and try again later.',
  notNow: 'That did not work just now. Please try again in a moment.',

  otherLanguage: 'Deutsch',
  toStart: 'To the start page',
  page: (n, of) => `${n} of ${of}`,
  data: (contact) => [
    { title: 'What is stored', lines: [
      'Which questions you have had, and on which day. When you were last here.',
      'And a mark that we work out from the number of your Google account. We do not store the number itself.',
      'No name, no email address, no internet address.',
    ] },
    { title: 'What for', lines: [
      'Only so that new questions come when you play.',
      'There are no ads and no statistics, and we sell nothing.',
      'It is only stored if you sign in and so agree to it (Article 6(1)(a) GDPR).',
    ] },
    { title: 'What Google learns', lines: [
      'That you sign in here, and when.',
      'Google does not learn from us what you play.',
      'Google does not get your list.',
    ] },
    { title: 'Where it is', lines: [
      'On our server in Germany, at a company called Netcup.',
      'Every night we make a backup copy. We keep it, and so does Microsoft.',
      'At Microsoft it is encrypted, and nobody can read it there.',
    ] },
    { title: 'For how long', lines: [
      'Until you tap “Delete everything” under “Signed in”. Then it is gone at once.',
      'If you have not been here for two years, we delete it ourselves.',
      'It is gone from the backup copies after three months at the latest.',
    ] },
    { title: 'On your device', lines: [
      'A cookie that keeps you signed in, and for a short time a second one while you sign in. No others.',
      'Even without signing in it remembers your name, your figure and which questions there were.',
      'Our server only knows it until 45 minutes after the game.',
    ] },
    { title: 'Your rights', lines: [
      'You can take back your consent at any time: tap “Delete everything”.',
      'You can ask what is stored about you, get a copy of it, and have mistakes corrected.',
      'You can complain to a data protection authority.',
    ] },
    { title: 'Who is responsible', lines: [
      contact,
      'Get in touch there if you want to know or change anything about your data.',
    ] },
  ],
};
