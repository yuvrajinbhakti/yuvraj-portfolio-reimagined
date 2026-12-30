import { useEffect } from 'react';
import { isTypingTarget } from '../utils/keyboard';
import { scrollBehavior } from '../utils/motion';

// Where a section's top rests after a jump: its scroll-margin (scroll-mt-20).
const LANDS_AT = 80;
// How far from there still counts as being at the start of it.
const SLACK = 40;

/**
 * J and K move between the page's sections, the way they move between items
 * in most things a developer reads all day.
 *
 * The page is long and told in order, and a keyboard reader's only other ways
 * through it are holding Space or tabbing to the nav. The handoff between two
 * sections says the key exists; this makes it true.
 *
 * "Next" is the first section starting below where one lands, and "previous"
 * the last one starting above it — worked out from where the page is rather
 * than remembered, so it stays right however the reader got here. Part-way
 * down a section, K goes to the top of that section first.
 *
 * @param {string[]} ids  Section ids, in document order. Keep the array's
 *   identity stable; it is the effect's only dependency.
 */
const useChapterKeys = (ids) => {
  useEffect(() => {
    const onKeyDown = (event) => {
      // Some autofill keydowns arrive with no key at all.
      const key = event.key?.toLowerCase();
      if (key !== 'j' && key !== 'k') return;
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      // An open dialog owns the keyboard, whatever inside it has focus.
      if (isTypingTarget(event.target) || event.target.closest?.('[role="dialog"]')) return;

      const sections = ids
        .map((id) => document.getElementById(id))
        .filter(Boolean)
        .map((node) => ({ node, top: node.getBoundingClientRect().top }));
      const target =
        key === 'j'
          ? sections.find(({ top }) => top > LANDS_AT + SLACK)
          : sections.filter(({ top }) => top < LANDS_AT - SLACK).pop();
      if (!target) return;

      event.preventDefault();
      target.node.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ids]);
};

export default useChapterKeys;
