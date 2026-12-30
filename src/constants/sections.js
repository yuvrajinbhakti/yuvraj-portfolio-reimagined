/*
 * The sections of the home page, in the order the page tells them.
 *
 * Work first, then the person.
 *
 * It was About, Projects, Playground, Contact. About is the longest section on
 * the page — an intro, three cards and an eleven-row timeline — so the first
 * project landed 4,300px down, past the halfway mark. A reader who came to see
 * what he has built had to read about him first, and most of them stop before
 * they get there.
 *
 * The hero already says who he is and where he works, which is what About was
 * doing first. The projects are the evidence for it, and About reads better as
 * the thing that explains work you have already seen.
 *
 * The order is load-bearing: the nav's active marker takes the last section
 * whose top has crossed the bar, J and K step through this list, and each
 * handoff names the entry after it. Home.jsx renders the sections in this
 * order; change one and change the other.
 */
export const SECTIONS = [
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'playground', label: 'Playground' },
  { id: 'contact', label: 'Contact' },
];
