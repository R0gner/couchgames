/** The texts in the language of this page. They change with speak(), so nothing may copy them once and for all. */
import type { Language } from '../content';
import { onLanguage } from './language';
import * as de from './de';
import * as en from './en';

/** All of them, for what a server says in the language of a group */
export const textsIn: Readonly<Record<Language, typeof de>> = { de, en };
export let { text, names, formatNumber, formatPoints } = de;
onLanguage((language) => { ({ text, names, formatNumber, formatPoints } = textsIn[language]); });
