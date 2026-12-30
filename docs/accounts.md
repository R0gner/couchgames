# Accounts: the same person on every device

Every device remembers in its browser what somebody is called, their figure (`frame/client/myself.ts`) and what they have played (`frame/client/known.ts`). A browser forgets: Safari after seven days without a visit, a TV when it is switched off, a new phone knows nothing. So whoever likes can sign in with Google, and it is kept on the server. **Nobody needs it.**

**An account belongs to Couchgames and not to a game.** It is somebody's name and figure, and whatever the games want to remember for them. So its page only shows who they are, and the ways to change that, to sign out and to delete it. What a game remembers is seen in that game, if anywhere. So far that is only which questions somebody has had, step 1 of #53: no statistics, no records.

## How it works

```
browser                         /account/* (this process, no network)          Google
  | POST /account/start           cookie with a secret for this browser
  |  <- address of Google, with nonce and state made from the secret
  | the whole page goes there ------------------------------------------------>  who are you?
  | /signin.html#id_token=...  <-----------------------------------------------  signed by Google
  | POST /account/in              checks the token, cookie of the session
  | back to /#ABCD, the same seat
  | POST /account/list            the same name and figure, and both lists become one
```

- **No network, so no secret with Google:** the token comes through the browser (`response_type=id_token`, `scope=openid`). Google lists it in its [discovery document](https://accounts.google.com/.well-known/openid-configuration) under `response_types_supported`, and describes this flow in its [reference](https://developers.google.com/identity/openid-connect/reference). Google rather recommends its own script or a code, which this site can have neither of.
- **The token** (`accounts/server/token.ts`): only RS256, whatever it says itself; the key with its `kid`; `iss`, `aud`, `azp`, at most ten minutes old, a minute of tolerance. The nonce is a hash of a secret in an `HttpOnly` cookie, so only the browser that has started can use it, once. `signin.html` takes the token out of the address before it does anything else. Chrome writes that address into the history of the device all the same, and no page can prevent it: the token is worth nothing without the cookie and after ten minutes, but it contains Google's number for the person.
- **The session** is a random secret in `__Host-couch`, for 400 days and renewed once a day by use. The server only has its hash. `__Host-` and not `__Secure-` with `Path=/account`: other subdomains belong to other games, count as the same site and could set a `__Secure-` cookie for all of them, so that somebody would write into the account of somebody else. For that it goes along with every request to this address, see "Outside" below.
- **Whatever changes something** is a POST with JSON and with the `Origin` of this site. `SameSite` alone does not stop other subdomains.
- **Name and figure** (`frame/who.ts`): there is one of each, wherever it is changed, on the page of the account or in the lobby. What was changed last counts. The browser remembers that it has something to say until the server has heard it, so a change without network is not lost. Whoever signs in gets what is in the account, also if this browser called them something else. An account without anybody in it takes what the browser knows, and otherwise they are asked. They come into a round with their name and their figure and are asked for neither. If somebody else there has it already they take another one, and that counts for this round only.
- **Signing in later, from a round:** nobody has to know at the start that they want an account. "Sign in" is in "About me" on a phone, and after Google they are in the same seat, called what their account says, with everything in it that this browser remembered before.
- **On a screen it is whoever has its keyboard** (`ownerOf` in `lobby/client/state.ts`), because the account belongs to the browser and only one person can type there. As long as the keyboard belongs to nobody it does what the host does, so then it is the host, if they sit there without a phone. For them it is in "About me" at the screen, and in the settings if they are the host. Everybody else signs in on their phone.
  - A new account takes name and figure from their seat, and not what somebody else has said at this screen before. Who has not said a name yet is asked.
  - The next time they sit down at the keyboard the page says their name and figure with it (`sit` in `frame/protocol.ts`), only for a new seat, and only if they are not there already with something else.
  - What is changed at the screen counts for this round and never reaches the account: it may be a friend who has the keyboard just now. The page of the account is where the account is changed.
  - A phone that takes over a seat calls it what its own account says.
  - On the page of the account only their own controller counts, and "No" comes first where something is deleted.
- **The list** (`accounts/list.ts`, the same rules in the page and on the server): the later day counts, the oldest is first, and within a day the order stays. Only the server looks at whether a day can be right: the clock of a phone may be days behind, and what was played today would be thrown away. The browser says a mark of its whole list and only sends what is new, the server only answers with a list if that mark is another one than its own. Usually that is one small request when the page starts and one after a question.
- **Only the page of the lobby** talks to it (`accounts/client/`). A game in its frame writes into the same storage and the browser tells the page around it. The server of the lobby and the games get a name and a figure as from everybody, and never learn who is signed in.
- If anything fails, nothing happens and it is tried again later.

## What is kept

One file for each account, called by a hash of Google's number for that person:

```json
{ "used": 20821, "name": "Ada", "look": "owl", "days": { "k3x9…": 20821 }, "sessions": { "9f2c…": 20821 } }
```

The last day somebody was here, the name and the figure they have chosen here, the hashes of questions with their day, and a hash for each browser that is signed in with its last day. Google is not asked for a name or a mail address. No address and no device, and nothing of it in the log. The hash hides Google's number from whoever reads the file, but whoever knows the number of a person can find out whether there is a file for it: so nobody else may see the folder.

"Konto löschen" deletes the file, and every device is signed out with it. A file that nobody has used for two years is deleted by itself. One that cannot be read is never written over and never deleted: the log says how many there are, and that account answers 503 until somebody has put it back from a backup.

Limits: 2000 accounts, 20,000 questions and 20 browsers each (the oldest go), 600 KB for a message, 300 requests at once from one address and then 2 per second, 30 for signing in and then 3 per minute, 20 messages from one address on their way at the same time.

What is said about it to everybody is in `accounts/texts/`, in the page behind "Was wird gespeichert?" and at `/privacy.html`. **Whoever changes what is kept changes that as well.**

## The environment

It is the same `server.mjs`. With `ACCOUNTS` it is only this server and nothing of the games, without it it knows nothing about accounts.

| | |
|---|---|
| `ACCOUNTS` | Folder for the files. It is made and closed for others (0700) if need be. |
| `SOCKET`, or `HOST` and `PORT` (127.0.0.1, 8092) | Where it listens |
| `ORIGINS` | `https://couchgames.maxkroner.de`. Without it only the address that was asked itself. |
| `GOOGLE_CLIENT` | The client id, public |
| `GOOGLE_KEYS` | File with Google's public keys |
| `CONTACT` | Who is responsible for the site and how to reach them, lines divided by a vertical bar: `Name \| Street, Town \| mail`. It is shown to everybody. |
| `GOOGLE_PAGE` | Only for tests: another address instead of Google's |

**Without `GOOGLE_CLIENT`, `CONTACT` or a usable `GOOGLE_KEYS` nothing about signing in is shown**, and whoever is signed in stays so. `CONTACT` is not in the texts because this repository is public.

`/healthz` says `offer` (somebody could sign in now), `keys` and how many `accounts` there are. `playing` is always 0: it can be restarted at any time.

## Outside

- **Route:** `/account/*` goes to this process, everything else stays as it is. `X-Forwarded-For` has to be the real address and not what a browser says, as for the lobby. Nobody but this process needs the cookie, so take it away from the rest:
  ```
  handle /account/* { reverse_proxy unix//…/accounts.sock }
  handle /ws { reverse_proxy unix//…/server.sock { header_up -Cookie } }
  ```
- **Container:** as that of the lobby (no network, read-only, no rights), with a socket and a writable folder of its own. Restart it with every new version: the page and this server come from the same build.
- **Keys:** something with a network fetches https://www.googleapis.com/oauth2/v3/certs every hour into a new file and renames it. Mount the folder and not the file, otherwise the container goes on seeing the old one. If fetching fails keep the file that is there.
- **Backup** of the folder. Whatever is deleted here is still in there, so keep only a few weeks: the page about the data says "three months at the latest", and that there is a copy at Microsoft, encrypted. If that changes, so does the page. A backup that is put back also brings back accounts that were deleted since.
- **At Google** (Cloud Console, Google Auth Platform): a client of the type "Web application" with the redirect address `https://couchgames.maxkroner.de/signin.html`, exactly like this, and no JavaScript origin. Only the scope `openid`. Home page `https://couchgames.maxkroner.de/`, privacy policy `https://couchgames.maxkroner.de/privacy.html`. As long as the app is in "Testing" only the test users listed there can sign in.

## Trying it at home

`npx playwright test accounts.spec` does all of it with a pretended Google (`tests/e2e/serve.mjs`). By hand with the real one, at Chrome or Firefox, which allow such cookies without https on this machine: a client with `http://localhost:5173/signin.html` as another redirect address, then

```sh
curl -s https://www.googleapis.com/oauth2/v3/certs > /tmp/certs.json
npm run build:server
ACCOUNTS=/tmp/accounts GOOGLE_CLIENT=… GOOGLE_KEYS=/tmp/certs.json CONTACT=me ORIGINS=http://localhost:5173 node dist-server/server.mjs
npm run dev    # and npm run dev:server next to it
```
