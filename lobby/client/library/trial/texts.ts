/** Texts of the trial page only. The views have their own in ../texts. */
import type { Language } from '../../../../frame/content';
import { language } from '../../../../frame/texts/language';
import type { GroupId } from './groups';

export type ViewId = 'tv' | 'host' | 'guest' | 'laptop';
interface Texts {
  what: string; who: string; howMany: string; back: string; other: string; games(n: number): string; guest(n: number): string;
  views: Record<ViewId, string>; groups: Record<GroupId, string>;
  begins(game: string): string; home: string;
}
const texts: Record<Language, Texts> = {
  de: {
    what: 'Was willst du ausprobieren?', who: 'Wer ist da?', howMany: 'Wie viele Spiele?', back: 'Zum Anfang', other: 'English', games: (n) => `${n} Spiele`, guest: (n) => `Gast ${n}`,
    views: { tv: 'Fernseher oder Laptop', host: 'Handy, das aussucht', guest: 'Handy eines Gastes', laptop: 'Laptop von weit weg' },
    groups: { nobody: 'Noch niemand', couch: 'Vier, zwei ohne Handy', phones: 'Vier, alle mit Handy', mixed: 'Zwei hier, zwei weit weg', eight: 'Acht auf dem Sofa' },
    begins: (game) => `Hier würde jetzt „${game}“ beginnen.`, home: 'Zurück zu den Spielen',
  },
  en: {
    what: 'What would you like to try?', who: 'Who is there?', howMany: 'How many games?', back: 'To the beginning', other: 'Deutsch', games: (n) => `${n} games`, guest: (n) => `Guest ${n}`,
    views: { tv: 'TV or laptop', host: 'Phone that chooses', guest: 'Phone of a guest', laptop: 'Laptop far away' },
    groups: { nobody: 'Nobody yet', couch: 'Four, two without a phone', phones: 'Four, all with phones', mixed: 'Two here, two far away', eight: 'Eight on the sofa' },
    begins: (game) => `“${game}” would begin now.`, home: 'Back to the games',
  },
};
export const words = (): Texts => texts[language()];
