export function computeGap(hypScore, useScore) {
  return Math.round(useScore / 10) - Math.round(hypScore / 10);
}

export function gapLabel(gap) {
  if (gap > 2)  return 'Underrated';
  if (gap < -2) return 'Overhyped';
  return 'Balanced';
}

export function gapClass(gap) {
  if (gap > 2)  return 'under';
  if (gap < -2) return 'over';
  return 'bal';
}

export function gapVerdict(gap) {
  if (gap > 2)  return 'Silent workhorse. Far more shipped than discussed.';
  if (gap < -2) return 'Hot topic. Far more talked about than downloaded.';
  return 'Discourse and usage roughly in sync.';
}
