/** The texts in the language of this page. They change with speak(), so nothing may copy them once and for all. */
import type { Language } from '../../frame/content';
import { onLanguage } from '../../frame/texts/language';
import * as de from './de';
import * as en from './en';

const textsIn: Readonly<Record<Language, typeof de>> = { de, en };
export let { gameTexts, timeLimit, bluffLength, bluffShow, guessLength, painterRounds, painterLimit, guessKinds, recallRounds, recallLimit, recallKinds } = de;
onLanguage((language) => { ({ gameTexts, timeLimit, bluffLength, bluffShow, guessLength, painterRounds, painterLimit, guessKinds, recallRounds, recallLimit, recallKinds } = textsIn[language]); });
