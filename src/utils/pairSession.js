import { compose, insert, transformPosition } from 'ot-core';
import { Client } from 'ot-core/client';
import { Server } from 'ot-core/server';
import { piecesOf } from './pairView.js';

/*
 * Two people editing one text through a server, inside one page.
 *
 * The two clients and the server are ot-core's own, unchanged. What is
 * pretended is the distance: a message between them waits `delay` milliseconds
 * before it is handed over, and a cut wire loses whatever it was carrying,
 * which is what a dropped socket does.
 *
 * Positions are in characters (code points), as they are throughout ot-core. A
 * textarea counts in UTF-16 units, so they are converted where the two meet.
 */

const PEER = { you: 'them', them: 'you' };

const toCharacters = (text, units) => Array.from(text.slice(0, units)).length;
const toUnits = (text, characters) => Array.from(text).slice(0, characters).join('').length;

// What a message says on its way past: the words added, or how many went.
const say = (op) => (op.type === 'insert' ? `+${op.content}` : `−${op.length}`);

/*
 * Offline typing as one edit. The client treats the first letter typed after a
 * pause as sent and everything after it as waiting, connected or not, so a
 * word typed offline goes out in two parts, and when both people typed in the
 * same place the other's first letter lands between them: "hwelloorld". Until
 * a letter has really been on the wire (`inFlight`), the next can join it.
 */
const gather = (client) => {
  if (client.connected || client.inFlight !== null) return;
  while (client.buffer.length > 0) {
    const joined = compose(client.outstanding, client.buffer[0]);
    if (joined === null) return;
    client.outstanding = joined;
    client.buffer.shift();
  }
};

/**
 * @param {object} options
 * @param {string} options.document  what both sides start from
 * @param {number} options.delay  milliseconds a message spends between a side and the server
 * @param {(view: object) => void} options.onChange  given look() whenever it would differ
 * @param {(run: () => void, ms: number) => void} [options.later]  replaced in tests
 */
export const openPair = ({ document, delay, onChange, later = (run, ms) => setTimeout(run, ms) }) => {
  const server = new Server({ document });
  const sides = {};
  // Everything on the wire belongs to the connection it was sent over. Cutting
  // the wire ends that connection, and what it was carrying never arrives.
  let connection = 0;
  let cut = false;
  let packets = [];
  let sent = 0;

  const look = () => {
    const view = ({ client, authors, peerCaret }, id) => {
      const text = client.document;
      const { selection } = client;
      return {
        text,
        pieces: piecesOf(text, authors, { [id]: selection?.head, [PEER[id]]: peerCaret }),
        selection: selection && { anchor: toUnits(text, selection.anchor), head: toUnits(text, selection.head) },
      };
    };
    const { you, them } = sides;
    return {
      you: view(you, 'you'),
      them: view(them, 'them'),
      packets,
      cut,
      settled:
        !cut &&
        packets.length === 0 &&
        you.client.document === them.client.document &&
        [you, them].every(({ client }) => client.state === 'synchronized'),
    };
  };
  const changed = () => onChange(look());

  const carry = (packet, arrive) => {
    const over = connection;
    const carried = { id: sent, ...packet };
    sent += 1;
    packets = [...packets, carried];
    later(() => {
      if (over !== connection) return;
      packets = packets.filter((other) => other !== carried);
      arrive();
      changed();
    }, delay);
  };

  const receive = (id, message) => {
    const side = sides[id];
    if (side.held) side.held.push(message);
    else side.client.receive(message);
  };

  const serve = (from, message) => {
    const { ack, broadcast } = server.receive(from, message);
    carry({ author: from, leg: 'ack' }, () => receive(from, ack));
    if (broadcast) {
      carry({ author: from, leg: 'out', label: say(broadcast.op) }, () => receive(PEER[from], broadcast));
    }
  };

  for (const id of Object.keys(PEER)) {
    const side = { authors: Array.from(document, () => null), peerCaret: null, held: null };
    const sign = (op, author) => {
      if (op.type === 'insert') side.authors.splice(op.position, 0, ...Array(op.length).fill(author));
      else side.authors.splice(op.position, op.length);
    };
    side.client = new Client({
      id,
      document,
      send: (message) => carry({ author: id, leg: 'in', label: say(message.op) }, () => serve(id, message)),
      onLocal: (op) => {
        sign(op, id);
        if (side.peerCaret !== null) side.peerCaret = transformPosition(side.peerCaret, op);
      },
      onRemote: (op) => {
        sign(op, PEER[id]);
        side.peerCaret = op.type === 'insert' ? op.position + op.length : op.position;
      },
    });
    sides[id] = side;
  }

  return {
    look,

    /** A whole new value from a textarea, with its selection in the textarea's units. */
    write(id, text, anchor, head) {
      const { client } = sides[id];
      client.editText(text);
      gather(client);
      client.selection = { anchor: toCharacters(text, anchor), head: toCharacters(text, head) };
      changed();
    },

    /** The caret moved and nothing was typed. ot-core keeps it in place from here. */
    select(id, anchor, head) {
      const { client } = sides[id];
      client.selection = {
        anchor: toCharacters(client.document, anchor),
        head: toCharacters(client.document, head),
      };
    },

    /** Put a side's caret after this many characters, or at the end. */
    place(id, position) {
      const { client } = sides[id];
      const at = Math.min(position, Array.from(client.document).length);
      client.selection = { anchor: at, head: at };
      changed();
    },

    /** Type at a side's caret. */
    press(id, text) {
      const { client } = sides[id];
      const op = insert(client.selection.head, text);
      client.edit(op);
      gather(client);
      const after = op.position + op.length;
      client.selection = { anchor: after, head: after };
      changed();
    },

    /*
     * While a word is being composed (an accent, a phone keyboard's
     * suggestion) the textarea is the input method's, and writing to it throws
     * the word away. What arrives meanwhile waits for it.
     */
    hold(id) {
      sides[id].held ??= [];
    },
    release(id) {
      const side = sides[id];
      const waiting = side.held ?? [];
      side.held = null;
      waiting.forEach((message) => side.client.receive(message));
      if (waiting.length > 0) changed();
    },

    /** Lose the connection. Both sides go on editing what they have. */
    cut() {
      connection += 1;
      cut = true;
      packets = [];
      Object.values(sides).forEach(({ client }) => client.disconnect());
      changed();
    },

    /** Find it again: each side catches up on what it missed, then sends what it has. */
    join() {
      cut = false;
      const over = connection;
      later(() => {
        if (over !== connection) return;
        Object.values(sides).forEach(({ client }) => client.reconnect(server.since(client.revision)));
        changed();
      }, delay);
      changed();
    },

    /** Nothing still on its way is heard from again. */
    close() {
      connection += 1;
    },
  };
};
