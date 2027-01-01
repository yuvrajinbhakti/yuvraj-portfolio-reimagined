import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openPair } from '../src/utils/pairSession.js';
import { piecesOf } from '../src/utils/pairView.js';
import { ENDING, OPENING, perform } from '../src/utils/pairScript.js';

// A clock that only moves when it is told to, and runs what falls due in the
// order a browser would: by time, then by when it was asked for.
const clock = () => {
  let now = 0;
  let queue = [];
  const later = (run, ms) => {
    queue.push({ at: now + ms, run });
  };
  const next = () => {
    if (queue.length === 0) return false;
    const due = Math.min(...queue.map((task) => task.at));
    const task = queue.find(({ at }) => at === due);
    queue = queue.filter((other) => other !== task);
    now = due;
    task.run();
    return true;
  };
  const drain = () => {
    while (next());
  };
  return { later, next, drain };
};

const open = (document) => {
  const time = clock();
  const session = openPair({ document, delay: 500, onChange: () => {}, later: time.later });
  return { session, ...time };
};

const written = ({ pieces }) => pieces.filter((piece) => piece.text !== undefined).map(({ text, author }) => [text, author]);

test('two people typing at once end on the same text, each letter with its author', () => {
  const { session, drain } = open('ab');
  session.place('you', 0);
  session.place('them', 2);
  session.press('you', 'x');
  session.press('them', 'y');
  assert.equal(session.look().you.text, 'xab');
  assert.equal(session.look().them.text, 'aby');
  assert.equal(session.look().settled, false);

  drain();
  const { you, them, settled } = session.look();
  assert.equal(you.text, 'xaby');
  assert.equal(them.text, 'xaby');
  assert.equal(settled, true);
  assert.deepEqual(written(you), [['x', 'you'], ['ab', null], ['y', 'them']]);
  assert.deepEqual(written(them), written(you));
});

test('a cut wire loses what it was carrying and nothing that was typed', () => {
  const { session, drain } = open('');
  session.place('you', 0);
  session.place('them', 0);
  session.press('you', 'sent ');
  session.cut();
  session.press('you', 'then offline ');
  session.press('them', 'alone ');
  drain();
  assert.equal(session.look().you.text, 'sent then offline ');
  assert.equal(session.look().them.text, 'alone ');

  session.join();
  drain();
  const { you, them, settled } = session.look();
  assert.equal(settled, true);
  assert.equal(you.text, them.text);
  for (const words of ['sent ', 'then offline ', 'alone ']) assert.ok(you.text.includes(words), words);
});

test('words typed in the same place offline come back whole', () => {
  const { session, drain } = open('');
  session.cut();
  session.place('you', 0);
  session.place('them', 0);
  for (const letter of 'hello ') session.press('you', letter);
  for (const letter of 'world ') session.press('them', letter);
  session.join();
  drain();
  assert.equal(session.look().you.text, 'hello world ');
  assert.equal(session.look().them.text, 'hello world ');
});

test('cut after the server had it but before the sender heard, an edit still lands once', () => {
  const { session, next, drain } = open('');
  session.place('you', 0);
  session.press('you', 'once');
  next();
  session.cut();
  session.join();
  drain();
  assert.equal(session.look().you.text, 'once');
  assert.equal(session.look().them.text, 'once');
});

test('text and selection come from a textarea in its units, emoji and all', () => {
  const { session, drain } = open('👋 hi');
  session.write('you', '👋👋 hi', 4, 4);
  session.select('them', 5, 5);
  drain();
  const { you, them } = session.look();
  assert.equal(them.text, '👋👋 hi');
  assert.deepEqual(you.selection, { anchor: 4, head: 4 });
  assert.deepEqual(them.selection, { anchor: 7, head: 7 });
});

test('what arrives while a word is being composed waits for it', () => {
  const { session, drain } = open('a');
  session.hold('them');
  session.place('you', 1);
  session.press('you', 'b');
  drain();
  assert.equal(session.look().them.text, 'a');
  session.release('them');
  drain();
  assert.equal(session.look().them.text, 'ab');
  assert.equal(session.look().settled, true);
});

test('pieces break at a change of author and at a caret, and lose no text', () => {
  const pieces = piecesOf('abcd', ['you', 'you', 'them', null], { you: 1, them: 4 });
  assert.deepEqual(pieces, [
    { text: 'a', author: 'you' },
    { caret: 'you' },
    { text: 'b', author: 'you' },
    { text: 'c', author: 'them' },
    { text: 'd', author: null },
    { caret: 'them' },
  ]);
});

test('the demo ends on the line it was written to end on, on both sides', async () => {
  const { session, later, next } = open(OPENING);
  const performed = perform(session, (ms) => new Promise((resolve) => later(resolve, ms)));
  let over = false;
  performed.then(() => { over = true; });
  // The script picks up between two ticks of the clock, so it needs the turn.
  while (!over) {
    next();
    await new Promise((resolve) => setImmediate(resolve));
  }
  assert.equal(session.look().you.text, ENDING);
  assert.equal(session.look().them.text, ENDING);
});
