import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { atRest } from '../utils/pairView';
import { OPENING, perform } from '../utils/pairScript';

// Milliseconds a message spends between one side and the server. Long enough
// to watch, and about what a bad phone connection really costs.
const DELAY = 500;

// How much of the demo has to be on screen before it starts on its own.
const IN_VIEW = 0.6;

/*
 * The live demo in the hero: a session of ot-core (see pairSession), and a
 * performance in it (pairScript) that plays once, when it is first seen, and
 * gives way the moment somebody touches it.
 *
 * ot-core is fetched after the page is up. Until it has arrived the demo is a
 * picture of its own opening line, which is also all the prerendered hero has.
 *
 * Nothing plays by itself for a reader who has asked for less motion; the
 * button does it for them.
 *
 * @param {number} leadIn  seconds from now before it may start, so that it
 *   follows the rest of the hero in and does not compete with it
 */
const usePairDemo = (leadIn) => {
  const reduce = useReducedMotion();
  const stage = useRef(null);
  const library = useRef(null);
  const session = useRef(null);
  const script = useRef(null);
  const touched = useRef(false);
  const [notBefore] = useState(() => Date.now() + leadIn * 1000);

  const [view, setView] = useState(() => atRest(OPENING));
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  const begin = useCallback(() => {
    session.current?.close();
    session.current = library.current.openPair({ document: OPENING, delay: DELAY, onChange: setView });
    setView(session.current.look());
  }, []);

  // A performance is its timers: with those cleared, the next line of it never
  // comes.
  const halt = useCallback(() => {
    script.current?.forEach(clearTimeout);
    script.current = null;
    setPlaying(false);
  }, []);

  const play = useCallback(async () => {
    halt();
    begin();
    const timers = new Set();
    const wait = (ms) =>
      new Promise((resolve) => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          resolve();
        }, ms);
        timers.add(timer);
      });
    script.current = timers;
    setPlaying(true);
    await wait(Math.max(0, notBefore - Date.now()));
    await perform(session.current, wait);
    halt();
  }, [begin, halt, notBefore]);

  // Somebody else's turn. They get a working wire whatever the script was
  // doing with it.
  const takeOver = useCallback(() => {
    touched.current = true;
    if (!script.current) return;
    halt();
    if (session.current.look().cut) session.current.join();
  }, [halt]);

  const toggleWire = useCallback(() => {
    const { cut } = session.current.look();
    takeOver();
    // takeOver has already joined a wire the script had cut.
    if (cut) {
      if (session.current.look().cut) session.current.join();
    } else {
      session.current.cut();
    }
  }, [takeOver]);

  useEffect(() => {
    let gone = false;
    import('../utils/pairSession').then(
      (loaded) => {
        if (gone) return;
        library.current = loaded;
        begin();
        setReady(true);
      },
      // Without it the opening line stays a picture. Nothing else needs it.
      () => {},
    );
    return () => {
      gone = true;
      halt();
      session.current?.close();
    };
  }, [begin, halt]);

  useEffect(() => {
    if (!ready || reduce) return undefined;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!touched.current) play();
      },
      { threshold: IN_VIEW },
    );
    seen.observe(stage.current);
    return () => seen.disconnect();
  }, [ready, reduce, play]);

  return { stage, session, view, ready, playing, play, takeOver, toggleWire };
};

export default usePairDemo;
