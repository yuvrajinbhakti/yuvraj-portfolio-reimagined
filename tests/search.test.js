import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchTerm, scoreFields, highlight } from '../src/utils/search.js';

test('an empty term matches anything for nothing, and nothing matches empty text', () => {
  assert.deepEqual(matchTerm('', 'Contact'), { score: 0, ranges: [] });
  assert.equal(matchTerm('con', ''), null);
});

test('a term that does not appear is no match', () => {
  assert.equal(matchTerm('zzz', 'Real-time code editor'), null);
});

test('matching is case-insensitive and reports where it landed', () => {
  assert.deepEqual(matchTerm('CODE', 'Real-time code editor').ranges, [[10, 14]]);
});

test('start of text beats start of a word beats the middle of one', () => {
  const atStart = matchTerm('time', 'time zones').score;
  const atWord = matchTerm('time', 'real-time').score;
  const inside = matchTerm('time', 'sometimes').score;
  assert.ok(atStart > atWord, 'start of text over start of word');
  assert.ok(atWord > inside, 'start of word over mid-word');
});

test('every word typed has to land somewhere on the item', () => {
  const fields = [
    { text: 'Real-time code editor', weight: 3, primary: true },
    { text: 'Operational transforms over WebSockets', weight: 1 },
  ];
  assert.ok(scoreFields('code websockets', fields));
  assert.equal(scoreFields('code kubernetes', fields), null);
});

test('only the title contributes highlight ranges', () => {
  const fields = [
    { text: 'ot-core', weight: 3, primary: true },
    { text: 'A convergence proof', weight: 1 },
  ];
  assert.deepEqual(scoreFields('proof', fields).ranges, []);
  assert.deepEqual(scoreFields('core', fields).ranges, [[3, 7]]);
});

test('a title hit outranks the same hit in a lower-weight field', () => {
  const inTitle = scoreFields('editor', [{ text: 'Editor', weight: 3, primary: true }]);
  const inBody = scoreFields('editor', [{ text: 'Editor', weight: 1 }]);
  assert.ok(inTitle.score > inBody.score);
});

test('highlight splits text into matched and unmatched runs, losing nothing', () => {
  const text = 'Real-time code editor';
  const parts = highlight(text, [[10, 14]]);
  assert.deepEqual(parts, [
    { text: 'Real-time ', match: false },
    { text: 'code', match: true },
    { text: ' editor', match: false },
  ]);
  assert.equal(parts.map((part) => part.text).join(''), text);
  assert.deepEqual(highlight(text, []), [{ text, match: false }]);
});
