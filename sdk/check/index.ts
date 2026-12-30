/**
 * couchgames-sdk/check: finds what looks wrong without drawing it, and where two versions of a game go apart. For tests and tools, never
 * for the page of a game. On trial: this may change with every beta until a second game uses it. docs/check.md
 */
export { CHANCE } from './chance';
export { check, RATES, type Finding, type Options, type Report } from './check';
export { Broken, type Exception, type Happened, type Limits, type Moment, type Play, type Recording, type Rule, type Start, type Subject, type Thing } from './game';
export { compare, ofRules, read, record, write, type Change, type Difference, type Recorder, type Said } from './play';
export { textOf, textOfDifference, trace } from './text';
