// The manat sign (₼) for the app screens. Geist, the screens' family, has no glyph for it, so it is drawn: an arch
// whose legs stand on the baseline, with a stem through its middle from above the arch down to the baseline, the
// usual shape of the sign. It sits in a line of text like a letter: its foot on the baseline, cap height tall.
import React from 'react';

/** The sign alone, for a line of text `size` px tall, in `weight` (400 to 800). */
export const Manat: React.FC<{size: number; color: string; weight?: number}> = ({size, color, weight = 400}) => {
  // stroke width in the 16 × 18 box, matched by eye to Geist's stems at each weight
  const sw = weight >= 800 ? 2.9 : weight >= 700 ? 2.6 : weight >= 600 ? 2.25 : 1.8;
  const h = size * 0.71; // Geist's cap height
  return (
    <svg
      width={(h * 16) / 18}
      height={h}
      viewBox="0 0 16 18"
      style={{display: 'inline-block', verticalAlign: 'baseline', overflow: 'visible', flex: 'none'}}
    >
      <path d="M2.4 18v-6.6a5.6 6.4 0 0 1 11.2 0V18M8 0.4V18" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="butt" />
    </svg>
  );
};

/** A string with any manat signs in it drawn as the glyph above; everything else is ordinary text. */
export const withManat = (text: string, size: number, color: string, weight = 400): React.ReactNode => {
  if (!text.includes('₼')) return text;
  const parts = text.split('₼');
  return parts.map((p, i) => (
    <React.Fragment key={i}>
      {p}
      {i < parts.length - 1 ? <Manat size={size} color={color} weight={weight} /> : null}
    </React.Fragment>
  ));
};
