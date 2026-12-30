/** Where a question was read, as the last field of a row says it: a whole URL, or the title of a page of the German Wikipedia. */
export const sourceOf = (page: string): string => (/^https?:\/\//.test(page) ? page : `https://de.wikipedia.org/wiki/${encodeURI(page)}`);
