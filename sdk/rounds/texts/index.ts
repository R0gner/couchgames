import { onLanguage } from '../../../frame/texts/language';
import * as de from './de';
import * as en from './en';

const textsIn = { de, en };
export let { text } = de;
onLanguage((language) => { ({ text } = textsIn[language]); });
