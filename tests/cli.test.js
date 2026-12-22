// The command line as a person or Claude Code would run it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../src/cli.js', import.meta.url));
let folder = '';
before(() => {
   folder = mkdtempSync(join(tmpdir(), 'lowkey-'));
});
after(() => rmSync(folder, { recursive: true }));

/** Run the command with something piped in. */
function lowkey(args, input = '') {
   const { status, stdout, stderr } = spawnSync(process.execPath,
      [CLI, ...args], { input, encoding: 'utf8' });
   return { status, stdout, stderr };
}

test('hides what is piped in and changes nothing else', () => {
   const { status, stdout } = lowkey([], 'हिंदी\r\nthe wifi password is mango-44\n');
   assert.equal(stdout, 'हिंदी\r\nthe wifi password is [secret removed]\n');
   assert.equal(status, 0);
});

test('reads files, and only points at the lines with --check', () => {
   const file = join(folder, 'notes.md');
   writeFileSync(file, 'one\npassword: mango-44\ntwo\napi key: q8w7e6r5\n');
   assert.match(lowkey([file]).stdout,
      /^one\npassword: \[secret removed\]\ntwo/);
   const { status, stdout } = lowkey(['--check', file]);
   assert.equal(stdout.trim(), `${file}: lines 2 and 4`);
   assert.equal(status, 1);
   assert.equal(lowkey(['--check'], 'nothing here').status, 0);
});

test('stops a prompt that holds a password, without repeating it', () => {
   const send = (prompt) => lowkey(['--hook'], JSON.stringify({ prompt }));
   const { status, stderr, stdout } = send('Fix this\npassword: mango-44');
   assert.equal(status, 2);
   assert.match(stderr, /line 2/);
   assert.doesNotMatch(stderr + stdout, /mango/);
   assert.equal(send('Fix the password field').status, 0);
   assert.equal(send('Send anyway: password: mango-44').status, 0);
   assert.equal(lowkey(['--hook'], 'not json').status, 1);
});

test('a wrong flag or a missing file is an error', () => {
   assert.equal(lowkey(['--chek'], 'x').status, 2);
   assert.equal(lowkey([join(folder, 'nothing.md')]).status, 2);
});
