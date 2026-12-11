// Line icons for the drawn app screens, drawn for the film as plain geometry on a 24-unit grid: a house, a play
// button, a paper plane, a magnifier and so on. They stand for the usual controls of a web app; none is copied from
// an app's or an icon library's artwork.
import React from 'react';

export type IconName =
  | 'home'
  | 'reels'
  | 'plane'
  | 'search'
  | 'compass'
  | 'heart'
  | 'create'
  | 'more'
  | 'compose'
  | 'chevron'
  | 'phone'
  | 'video'
  | 'info'
  | 'emoji'
  | 'mic'
  | 'image'
  | 'sticker';

const PATHS: Record<IconName, React.ReactNode> = {
  home: <path d="M3.5 10.2 12 3.4l8.5 6.8V19a1.6 1.6 0 0 1-1.6 1.6H15v-6.1H9v6.1H5.1A1.6 1.6 0 0 1 3.5 19z" />,
  reels: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M3 8.4h18M8.6 3.2l2.6 5M14.2 3.2l2.6 5" />
      <path d="M10.2 11.6v6l5-3z" />
    </>
  ),
  plane: <path d="M21 3.2 2.8 10.4l7.6 3.3 3.3 7.6zM10.4 13.7 21 3.2" />,
  search: <path d="M10.6 17.4a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6zM15.6 15.6l5.2 5.2" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z" />
    </>
  ),
  heart: <path d="M12 20.2c-1.9-1.4-8.6-6-8.6-10.8A4.6 4.6 0 0 1 8 4.8c1.8 0 3.1 1 4 2.4.9-1.4 2.2-2.4 4-2.4a4.6 4.6 0 0 1 4.6 4.6c0 4.8-6.7 9.4-8.6 10.8z" />,
  create: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M12 7.6v8.8M7.6 12h8.8" />
    </>
  ),
  more: <path d="M3.6 6.2h16.8M3.6 12h16.8M3.6 17.8h16.8" />,
  compose: (
    <>
      <path d="M11.2 4H6a2.4 2.4 0 0 0-2.4 2.4V18A2.4 2.4 0 0 0 6 20.4h11.6A2.4 2.4 0 0 0 20 18v-5.2" />
      <path d="M17.6 3.2 20.8 6.4 12.4 14.8 8.6 15.4l.6-3.8z" />
    </>
  ),
  chevron: <path d="m6.4 9.2 5.6 5.6 5.6-5.6" />,
  phone: <path d="M7.2 3.4h2.6l1.4 4.4-1.9 1.4c.9 2.2 2.6 3.9 4.8 4.8l1.4-1.9 4.4 1.4v2.6a2.4 2.4 0 0 1-2.6 2.4C10.4 18.3 5.7 13.6 4.8 6a2.4 2.4 0 0 1 2.4-2.6z" />,
  video: (
    <>
      <rect x="2.6" y="5.8" width="12.8" height="12.4" rx="3" />
      <path d="m15.4 10.4 6-3.4v10l-6-3.4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <path d="M12 11v6.2M12 7.4v.2" />
    </>
  ),
  emoji: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <path d="M8 14.2c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9.2 9.6v.4M14.8 9.6v.4" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="2.8" width="6" height="11.2" rx="3" />
      <path d="M5.6 11a6.4 6.4 0 0 0 12.8 0M12 17.4v3.8" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="m3.4 16.8 5.2-5.2 4.6 4.6 2.6-2.6 4.8 4.8" />
      <circle cx="15.8" cy="8.8" r="1.4" />
    </>
  ),
  sticker: (
    <>
      <path d="M20.6 12.6V7.2A4.2 4.2 0 0 0 16.4 3H7.2A4.2 4.2 0 0 0 3 7.2v9.6A4.2 4.2 0 0 0 7.2 21h5.4z" />
      <path d="M12.6 21v-4.2a4.2 4.2 0 0 1 4.2-4.2h3.8M8.4 10.2v.3M13.4 10.2v.3" />
    </>
  ),
};

/** A line icon, `size` px square. `fill` fills the shape too (an active tab). */
export const Icon: React.FC<{name: IconName; size: number; color: string; stroke?: number; fill?: boolean; style?: React.CSSProperties}> = ({
  name,
  size,
  color,
  stroke = 1.9,
  fill = false,
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill ? color : 'none'}
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{display: 'block', flex: 'none', ...style}}
  >
    {PATHS[name]}
  </svg>
);

/** The send button's paper plane, filled (white on the accent). */
export const SendGlyph: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <path d="M21 3.2 2.8 10.4l7.6 3.3 3.3 7.6z" fill={color} stroke={color} strokeWidth={1.4} strokeLinejoin="round" />
    <path d="M10.4 13.7 21 3.2" stroke="rgba(0,0,0,0.25)" strokeWidth={1.4} strokeLinecap="round" />
  </svg>
);
