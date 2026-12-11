// Profile pictures for the made-up people in the drawn apps: small pictures drawn in code (a sunset, a candle, the sea,
// leaves, a flower, a fig), the way many accounts use a picture rather than a face, and the plain silhouette of an
// account with no picture. No photos and no real people.
import React from 'react';

export type Pic = 'sunset' | 'candle' | 'sea' | 'leaves' | 'blank' | 'flower' | 'fig';

const SCENES: Record<Pic, {bg: string; art: React.ReactNode}> = {
  sunset: {
    bg: 'linear-gradient(180deg, #F7B98F 0%, #EE9A94 55%, #D9788A 100%)',
    art: (
      <>
        <circle cx="50" cy="60" r="17" fill="#FFE6BC" />
        <path d="M0 72c18-10 34-12 52-4s32 6 48-2v34H0z" fill="#9C4B66" />
      </>
    ),
  },
  candle: {
    bg: 'linear-gradient(160deg, #D5DDCB 0%, #BCC8AE 100%)',
    art: (
      <>
        <ellipse cx="50" cy="84" rx="30" ry="8" fill="#A7B596" />
        <rect x="36" y="42" width="28" height="42" rx="5" fill="#F8F2E7" />
        <path d="M50 22c5 7 7 11 7 15a7 7 0 0 1-14 0c0-4 2-8 7-15z" fill="#F0A93F" />
      </>
    ),
  },
  sea: {
    bg: 'linear-gradient(180deg, #CFE3EF 0%, #EEF4F3 58%, #6E9DC0 58%, #4F7FA6 100%)',
    art: (
      <>
        <circle cx="70" cy="34" r="11" fill="#FFF4D6" />
        <path d="M0 66c10-3 20-3 30 0s20 3 30 0 20-3 40 0" stroke="#DDEAF2" strokeWidth="3" fill="none" />
      </>
    ),
  },
  leaves: {
    bg: 'linear-gradient(150deg, #33624E 0%, #24473A 100%)',
    art: (
      <>
        <ellipse cx="38" cy="46" rx="14" ry="30" transform="rotate(-28 38 46)" fill="#78AE84" />
        <ellipse cx="64" cy="56" rx="13" ry="28" transform="rotate(24 64 56)" fill="#A3CC9F" />
        <path d="M30 96 50 40M70 96 58 52" stroke="#24473A" strokeWidth="2.5" />
      </>
    ),
  },
  blank: {
    bg: '#E4E4E4',
    art: (
      <>
        <circle cx="50" cy="40" r="18" fill="#B9B9B9" />
        <ellipse cx="50" cy="94" rx="34" ry="26" fill="#B9B9B9" />
      </>
    ),
  },
  flower: {
    bg: 'linear-gradient(160deg, #F8ECE8 0%, #F1DCD8 100%)',
    art: (
      <>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="50" cy="31" rx="12" ry="18" transform={`rotate(${a} 50 50)`} fill="#E4949F" />
        ))}
        <circle cx="50" cy="50" r="10" fill="#F2C24E" />
      </>
    ),
  },
  fig: {
    bg: 'linear-gradient(160deg, #EFDFCC 0%, #E2CBB2 100%)',
    art: (
      <>
        <path d="M50 26c14 12 26 24 26 40a26 26 0 0 1-52 0c0-16 12-28 26-40z" fill="#6D2A48" />
        <path d="M50 26c-2-6 0-10 4-13" stroke="#5E7A4A" strokeWidth="4" strokeLinecap="round" fill="none" />
        <ellipse cx="62" cy="14" rx="9" ry="5" transform="rotate(-20 62 14)" fill="#7E9A5E" />
      </>
    ),
  },
};

/** A round profile picture, `size` px across, with the faint outline the apps put round pictures. */
export const ProfilePic: React.FC<{pic: Pic; size: number; style?: React.CSSProperties}> = ({pic, size, style}) => {
  const s = SCENES[pic];
  return (
    <div
      style={{
        width: size,
        height: size,
        flex: 'none',
        borderRadius: '50%',
        overflow: 'hidden',
        background: s.bg,
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)',
        ...style,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
        {s.art}
      </svg>
    </div>
  );
};
