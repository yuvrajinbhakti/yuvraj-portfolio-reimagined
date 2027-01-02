import { useEffect, useState } from 'react';

// Further than a thumb resting on the glass moves the page.
const NUDGE = 48;

/**
 * Whether the page is still where it opened.
 *
 * For the two controls in the bottom corners of the first screen, which are
 * about the sky and leave with the first scroll: past it the page is about
 * the work, and on a phone they were sitting on it.
 *
 * @param {boolean} watching  false where the answer is not wanted, and then
 *   nothing listens
 */
const useAtPageTop = (watching = true) => {
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    if (!watching) return undefined;

    const read = () => setAtTop(window.scrollY < NUDGE);

    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, [watching]);

  return atTop;
};

export default useAtPageTop;
