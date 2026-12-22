#!/usr/bin/env node
// The command line: hide secrets, only point at them, or guard a prompt.
import { readFileSync } from 'node:fs';
import { find, hush } from './lowkey.js';

const HELP = `lowkey: hides passwords and keys in any text

  lowkey [file ...]          print the text with the secrets hidden
  lowkey --check [file ...]  only say which lines, and exit with 1
  lowkey --hook              for Claude Code: stop a prompt that holds one

Without a file it reads what you pipe in. Nothing leaves your computer.`;

const FOUND = 1;
/** Claude Code reads 2 as "do not send this prompt". */
const STOP = 2;
const ANYWAY = 'send anyway';

/** Read what is piped in. */
function readPipe() {
   return readFileSync(process.stdin.fd, 'utf8');
}

/**
 * "line 3" or "lines 3, 4 and 9"
 * @param {number[]} lines
 */
function say(lines) {
   const last = lines.at(-1);
   return lines.length < 2 ? `line ${last}`
      : `lines ${lines.slice(0, -1).join(', ')} and ${last}`;
}

/** Look at a prompt before Claude Code sends it. */
function guard() {
   let prompt = '';
   try {
      prompt = String(JSON.parse(readPipe()).prompt ?? '');
   } catch {
      // ----- a broken guard must be heard, but must not stop the work
      console.error('lowkey could not read this prompt, '
         + 'so it did not check it.');
      return FOUND;
   }
   const lines = find(prompt);
   if (!lines.length || prompt.toLowerCase().startsWith(ANYWAY)) return 0;
   console.error(`Not sent: there is a password or a key in ${say(lines)}. `
      + `Take it out, or start with "${ANYWAY}" if it is not one.`);
   return STOP;
}

/**
 * Do what the command line asks. Returns the exit code.
 * @param {string[]} args
 */
function main(args) {
   if (args.includes('--help') || args.includes('-h')) {
      console.log(HELP);
      return 0;
   }
   const unknown = args.find((arg) => /^-/.test(arg)
      && !['--check', '--hook'].includes(arg));
   if (unknown) throw new Error(`There is no ${unknown}. Try --help.`);
   if (args.includes('--hook')) return guard();
   const files = args.filter((arg) => arg !== '--check');
   if (!files.length && process.stdin.isTTY) {
      console.log(HELP);
      return 0;
   }
   const texts = files.length
      ? files.map((file) => ({ file, text: readFileSync(file, 'utf8') }))
      : [{ file: 'the text', text: readPipe() }];
   if (!args.includes('--check')) {
      for (const { text } of texts) process.stdout.write(hush(text));
      return 0;
   }
   const found = texts.map(({ file, text }) => ({ file, lines: find(text) }))
      .filter(({ lines }) => lines.length);
   for (const { file, lines } of found) console.log(`${file}: ${say(lines)}`);
   return found.length ? FOUND : 0;
}

try {
   process.exitCode = main(process.argv.slice(2));
} catch (error) {
   console.error(`lowkey: ${/** @type {Error} */ (error).message}`);
   process.exitCode = STOP;
}
