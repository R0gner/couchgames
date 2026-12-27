/** The texts in the language of this page. They change with speak(), so nothing may copy them once and for all. */
import type { Language } from '../../../../frame/content';
import { onLanguage } from '../../../../frame/texts/language';
import * as de from './de';
import * as en from './en';

/** All of them, for what a server says in the language of a group */
export const textsIn: Readonly<Record<Language, typeof de>> = { de, en };
export let { zoomIn, zoomOut, noGuess, kilometres, right, neighbour, tipped, SHORT } = de;
onLanguage((language) => { ({ zoomIn, zoomOut, noGuess, kilometres, right, neighbour, tipped, SHORT } = textsIn[language]); });
