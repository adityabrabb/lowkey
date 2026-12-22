// The examples in the README have to be true.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { hush } from '../src/lowkey.js';

test('the README tells the truth', () => {
   const text = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
   const rows = [...text.matchAll(/^\| `(.+)` \| `(.+)` \|$/gm)];
   assert.ok(rows.length > 5);
   for (const [, wrote, leaves] of rows) assert.equal(hush(wrote), leaves);
});
