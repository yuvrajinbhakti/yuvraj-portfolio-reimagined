/*
 * What the live demo does on its own before anybody touches it.
 *
 * Two collisions, the easy one and then the hard one: both people typing at
 * once in different places, and both typing in the same place with the wire
 * between them cut. The line they write is about what is happening to it, so
 * it can be read without knowing what operational transformation is.
 */

export const OPENING = 'Two people can edit this line.';

// What the two of them end up with. Only the test needs it: the page shows
// whatever the library produced.
export const ENDING = 'Two people far apart can edit this line at the same time. Even offline. Nothing is lost.';

/**
 * @param {ReturnType<typeof import('./pairSession').openPair>} session
 * @param {(ms: number) => Promise<void>} wait
 */
export const perform = async (session, wait) => {
  const type = async (side, words, every) => {
    for (const letter of words) {
      session.press(side, letter);
      await wait(every);
    }
  };
  const settle = async () => {
    while (!session.look().settled) await wait(100);
  };

  session.place('you', OPENING.length - 1);
  session.place('them', 'Two people'.length);
  await wait(500);
  await Promise.all([
    type('you', ' at the same time', 80),
    wait(300).then(() => type('them', ' far apart', 110)),
  ]);
  await settle();
  await wait(1400);

  session.cut();
  session.place('you', Infinity);
  session.place('them', Infinity);
  await wait(700);
  await Promise.all([
    type('you', ' Even offline.', 85),
    wait(200).then(() => type('them', ' Nothing is lost.', 75)),
  ]);
  // Long enough to see that the two sides no longer say the same thing.
  await wait(1300);
  session.join();
  await settle();
};
