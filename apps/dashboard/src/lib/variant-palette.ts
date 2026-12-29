// Categorical palette for distinguishing N experiment variants — indexed
// data, not a themeable/semantic token, so these stay plain hex constants
// rather than CSS variables. The first two are the brand's indigo and teal
// (control and the first variant, like the logo and the results charts).
export const SEGMENT_COLORS = ['#818cf8', '#2dd4bf', '#f59e0b', '#f472b6', '#38bdf8', '#a3e635'];

// Literal (not dynamically built) Tailwind arbitrary-variant classes, one
// set per palette color — Tailwind's JIT compiler only picks up class names
// it can see verbatim in source, so these can't be assembled from a
// template string at runtime.
export const THUMB_COLOR_CLASSES = [
  '[&::-webkit-slider-thumb]:bg-[#818cf8] [&::-moz-range-thumb]:bg-[#818cf8]',
  '[&::-webkit-slider-thumb]:bg-[#2dd4bf] [&::-moz-range-thumb]:bg-[#2dd4bf]',
  '[&::-webkit-slider-thumb]:bg-[#f59e0b] [&::-moz-range-thumb]:bg-[#f59e0b]',
  '[&::-webkit-slider-thumb]:bg-[#f472b6] [&::-moz-range-thumb]:bg-[#f472b6]',
  '[&::-webkit-slider-thumb]:bg-[#38bdf8] [&::-moz-range-thumb]:bg-[#38bdf8]',
  '[&::-webkit-slider-thumb]:bg-[#a3e635] [&::-moz-range-thumb]:bg-[#a3e635]',
];

export function colorFor(i: number): string {
  return SEGMENT_COLORS[i % SEGMENT_COLORS.length];
}
