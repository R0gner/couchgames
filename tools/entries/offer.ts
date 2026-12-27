/**
 * Offers what look.ts has found (#40): node tools/entries/offer.ts <folder>. For every game that has changed there is a branch
 * entries/<id> with nothing but its files, and one issue with the link that opens the pull request. A person decides and presses.
 *
 * This is the part that may write, so it runs without any package, runs nothing that was fetched, and no name or text of a game
 * gets into a command, a path or the text of an issue, except the problems as a block of code.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Found } from './look';

/** Asks GitHub, with a path below the repository. null: that does not exist. */
export type Ask = (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: object) => Promise<any>;
interface Issue { number: number; state: 'open' | 'closed'; body: string | null }

const LIST = resolve(import.meta.dirname, '../../lobby/others'), KINDS = ['json', 'svg', 'png'], ID = /^[a-z][a-z0-9-]{0,39}$/;
const DONE = 'done', WRONG = 'wrong';
/** Stands in the issue where nobody sees it: which game it is about, and what was said last. The same is not said again, also if somebody has closed it. */
const mark = (id: string, about: string): string => `<!-- entry:${id}:${about} -->`;
/** Only at the very end: anything further up may come from a game */
const markIn = (body: string | null, id: string): string | undefined => new RegExp(`<!-- entry:${id}:(\\w+) -->\\s*$`).exec(body ?? '')?.[1];
const branchOf = (id: string): string => `entries/${id}`;

const FOOT = '\n\nWritten by `.github/workflows/entries.yml`, which looks once an hour and can be started by hand under Actions.';
const changedText = (repo: string, id: string): string => `What \`${id}\` says about itself in its \`couchgame.json\` is not what stands in the list of the lobby any more. The new one passes the check.

**[Open the pull request](https://github.com/${repo}/compare/main...${branchOf(id)}?expand=1)**

The branch \`${branchOf(id)}\` has only the files of this game in \`lobby/others/\`. It belongs to the job, which writes it anew if the game changes again. After the merge this issue closes by itself. Whoever does not want the change closes it, then nothing more is said until the game changes again.`;
/** Four spaces make it code, whatever is in it: no link, no picture, and nobody is called by an @ */
const wrongText = (id: string, problems: string[]): string => `What \`${id}\` says about itself in its \`couchgame.json\` cannot get into the list of the lobby. The list stays as it is, and the game can be played as before.

${problems.slice(0, 10).map((p) => `    ${p.replace(/[^\x20-\x7e\u00a0-\u024f]/g, ' ').slice(0, 300)}`).join('\n')}

\`npx couchgames-lobby --check <address>\` says the same. This is only said once, and the issue closes by itself when it is right again.`;
const doneText = 'Done: the list of the lobby says the same as the game.';

/** Puts the files of one game on its branch, on top of main as it is now */
async function push(ask: Ask, id: string, from: string, list: string): Promise<void> {
  const main = (await ask('GET', 'git/ref/heads/main')).object.sha as string, tree: object[] = [];
  for (const kind of KINDS) {
    const name = `${id}.${kind}`, path = `lobby/others/${name}`, now = join(from, name);
    if (existsSync(now)) tree.push({ path, mode: '100644', type: 'blob', sha: (await ask('POST', 'git/blobs', { content: readFileSync(now).toString('base64'), encoding: 'base64' })).sha });
    // The icon was an SVG and is a PNG now
    else if (existsSync(join(list, name))) tree.push({ path, mode: '100644', type: 'blob', sha: null });
  }
  const base = (await ask('GET', `git/commits/${main}`)).tree.sha as string, made = await ask('POST', 'git/trees', { base_tree: base, tree });
  const { sha } = await ask('POST', 'git/commits', { message: `The entry of ${id} says what the game says now (#40)`, tree: made.sha, parents: [main] });
  if (await ask('GET', `git/ref/heads/${branchOf(id)}`)) await ask('PATCH', `git/refs/heads/${branchOf(id)}`, { sha, force: true });
  else await ask('POST', 'git/refs', { ref: `refs/heads/${branchOf(id)}`, sha });
}

const printOf = (id: string, from: string): string => {
  const hash = createHash('sha256');
  for (const kind of KINDS) { const file = join(from, `${id}.${kind}`); if (existsSync(file)) hash.update(kind).update(readFileSync(file)); }
  return hash.digest('hex').slice(0, 16);
};

export async function offer(ask: Ask, repo: string, from: string, list = LIST): Promise<string[]> {
  const found = JSON.parse(readFileSync(join(from, 'found.json'), 'utf8')) as Found[], done: string[] = [];
  // Only what the job has written itself: anybody may open an issue here
  const issues = (await ask('GET', 'issues?creator=github-actions%5Bbot%5D&state=all&sort=created&direction=desc&per_page=100')) as Issue[];
  for (const { id, state, problems } of found) {
    if (!ID.test(id) || !existsSync(join(list, `${id}.json`))) throw new Error('a game that is not in the list');
    const issue = issues.find((i) => markIn(i.body, id)), said = issue && markIn(issue.body, id);
    const say = async (about: string, title: string, text: string): Promise<void> => {
      const body = `${text}${FOOT}\n${mark(id, about)}`;
      if (issue?.state === 'open') await ask('PATCH', `issues/${issue.number}`, { title, body });
      else await ask('POST', 'issues', { title, body });
      done.push(`${id}: ${title}`);
    };
    switch (state) {
      case 'same':
        if (!issue || said === DONE) break;
        await ask('PATCH', `issues/${issue.number}`, { body: `${doneText}${FOOT}\n${mark(id, DONE)}`, state: 'closed', state_reason: 'completed' });
        if (await ask('GET', `git/ref/heads/${branchOf(id)}`)) await ask('DELETE', `git/refs/heads/${branchOf(id)}`);
        done.push(`${id}: done`);
        break;
      case 'changed': {
        const print = printOf(id, from);
        if (said === print) break;
        await push(ask, id, from, list);
        await say(print, `${id}: a new description for the list of the lobby`, changedText(repo, id));
        break;
      }
      case 'wrong':
        if (said !== WRONG) await say(WRONG, `${id}: the description of the game is not right`, wrongText(id, problems));
        break;
    }
  }
  return done;
}

if (import.meta.main) {
  const repo = process.env.GITHUB_REPOSITORY!, headers = { authorization: `Bearer ${process.env.GH_TOKEN}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' };
  const ask: Ask = async (method, path, body) => {
    const answer = await fetch(`https://api.github.com/repos/${repo}/${path}`, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(30_000) });
    if (answer.status === 404 && method === 'GET') return null;
    if (!answer.ok) throw new Error(`GitHub answers ${method} ${path} with ${answer.status}`);
    return answer.status === 204 ? null : answer.json();
  };
  for (const line of await offer(ask, repo, resolve(process.argv[2]!))) console.log(line);
}
