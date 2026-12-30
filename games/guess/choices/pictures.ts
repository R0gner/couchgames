/** The groups the host can switch on and off, each with its picture. The files are called like the values in games/texts. */
const files = import.meta.glob<string>('./*.svg', { eager: true, query: '?url', import: 'default' });
export const pictureOf = (value: string): string => files[`./${value}.svg`]!;
