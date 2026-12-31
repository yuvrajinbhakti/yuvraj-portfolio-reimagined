/*
 * Cumulative layout shift as it is defined: shifts are gathered into bursts
 * (under a second apart, five seconds at most) and the score is the worst
 * burst, not the sum of the visit. Summed, a long visit would be held to a
 * threshold that was set for one burst.
 *
 * Returns a function to feed each batch of `layout-shift` entries to; it
 * answers with the score so far.
 */
export const shiftScore = () => {
  let worst = 0;
  let burst = 0;
  let began = 0;
  let last = 0;
  return (entries) => {
    entries.forEach((entry) => {
      // A shift just after a press is the page doing what it was asked.
      if (entry.hadRecentInput) return;
      const sameBurst = burst > 0 && entry.startTime - last < 1000 && entry.startTime - began < 5000;
      if (!sameBurst) began = entry.startTime;
      burst = sameBurst ? burst + entry.value : entry.value;
      last = entry.startTime;
      worst = Math.max(worst, burst);
    });
    return worst;
  };
};
