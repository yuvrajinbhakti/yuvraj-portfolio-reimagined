/*
 * Scroll to where an element will be, not to where it is.
 *
 * A block that has not been revealed yet sits lower than its place: ScrollReveal
 * holds it 50px down and the page transition holds the whole route 16px down.
 * scrollIntoView aims at the box as it is drawn, so a link to #experience
 * landed on the shifted block, the reveal then slid it up, and the heading
 * finished 50px under the navbar. Taking the pending shift of every ancestor
 * out of the aim lands on the resting place.
 */
const pendingShift = (element) => {
  let shift = 0;
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    const { transform } = getComputedStyle(node);
    if (transform && transform !== 'none') shift += new DOMMatrixReadOnly(transform).m42;
  }
  return shift;
};

export const scrollToResting = (element, behavior = 'auto') => {
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const top = element.getBoundingClientRect().top + window.scrollY - pendingShift(element) - margin;
  window.scrollTo({ top, behavior });
};
