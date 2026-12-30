/**
 * The one file of the server, for two processes that know nothing about each other: the site with the lobby and the games, or with
 * ACCOUNTS=<folder> only the accounts (docs/accounts.md). What the other one is made of is in the file as well, but it never begins.
 */
void (process.env.ACCOUNTS ? import('../accounts/server/main') : import('./site'));
