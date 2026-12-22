# Chup चुप

**Hides passwords and keys in any text, before you give it to an AI.**

*Chup* (the *u* as in *put*) is Hindi for "hush".

```console
$ echo "the wifi password is mango-44, ask Rohan" | npx github:adityabrabb/chup
the wifi password is [secret removed], ask Rohan
```

Most tools like this know what an API key looks like. Chup also knows how
people write: in a chat, in a table, in a shell command, in an address.

| You wrote | Chup leaves |
|---|---|
| `my password is Marigold` | `my password is [secret removed]` |
| `DB_PASS=sunflower` | `DB_PASS=[secret removed]` |
| `postgres://mira:s3cr3t@db/app` | `postgres://mira:[secret removed]@db/app` |
| `mysql -u root -pmango44 shop` | `mysql -u root -p[secret removed] shop` |
| `otp 482913` | `otp [secret removed]` |
| `The password field is empty.` | `The password field is empty.` |
| `password: process.env.DB_PASSWORD` | `password: process.env.DB_PASSWORD` |

It also finds the keys of about twenty services, private keys, login tokens,
seed phrases, and every cell below a table heading such as *Password*.

## Use it

You need [Node](https://nodejs.org) 20 or newer.

```sh
npm install --global github:adityabrabb/chup

chup notes.md > clean.md         # a file
chup --check notes.md            # only say which lines, and exit with 1
pbpaste | chup | pbcopy          # what you just copied, on a Mac
```

On Windows:

```powershell
Get-Clipboard -Raw | chup | Set-Clipboard
```

## Guard Claude Code

This stops a prompt with a password in it before it is sent. Install Chup as
above and add this to `~/.claude/settings.json`:

```json
{
  "hooks": {
    "UserPromptSubmit": [
      { "hooks": [{ "type": "command", "command": "chup --hook" }] }
    ]
  }
}
```

You then see *Not sent: there is a password or a key in line 2.* If it is not
one, start the prompt with `send anyway`. The guard reads what you type, not
the files your agent opens, and a stopped prompt still stays in Claude Code's
history on your own computer.

## In your code

```js
import { find, hush } from 'chup';

hush('api key: q8w7e6r5t4');            // 'api key: [secret removed]'
find('hello\npassword: mango-44');      // [2]
```

No dependencies, no network. A megabyte takes a fraction of a second.

## What it misses

It works by pattern. A password alone on a line, with nothing to say what it
is, gets through. So does one described in a way nobody thought of yet: if you
find one, please open an issue with a made-up value. It would rather hide an
ordinary word now and then than let a password pass.

Made for [Dimaag](https://github.com/adityabrabb/dimaag), a second brain that
reads your chats and must not remember your passwords.

MIT licence.
