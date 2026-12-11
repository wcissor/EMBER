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
  | 'sticker'
  | 'back'
  | 'left'
  | 'right'
  | 'pin'
  | 'clock'
  | 'box'
  | 'note'
  | 'card'
  | 'eye'
  | 'bell'
  | 'chat'
  | 'transfer'
  | 'receipt'
  | 'history'
  | 'plus'
  | 'gift'
  | 'camera'
  | 'qr'
  | 'grid'
  | 'ticket'
  | 'dots'
  | 'status'
  | 'channels'
  | 'people'
  | 'newchat'
  | 'chats'
  | 'gear'
  | 'bike'
  | 'lock'
  | 'check'
  | 'banknote'
  | 'wallet'
  | 'bag'
  | 'scan'
  | 'chatdots'
  | 'sim'
  | 'filter'
  | 'menu'
  | 'star'
  | 'archive'
  | 'clip';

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
  back: <path d="M19.4 12H4.8M10.8 5.6 4.4 12l6.4 6.4" />,
  left: <path d="m14.8 5.2-6.8 6.8 6.8 6.8" />,
  right: <path d="m9.2 5.2 6.8 6.8-6.8 6.8" />,
  pin: (
    <>
      <path d="M12 21.4s-6.8-6.2-6.8-11.6a6.8 6.8 0 0 1 13.6 0c0 5.4-6.8 11.6-6.8 11.6z" />
      <circle cx="12" cy="9.8" r="2.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <path d="M12 7.2V12l3.2 2" />
    </>
  ),
  box: <path d="M12 2.8 20.2 7.2v9.6L12 21.2 3.8 16.8V7.2zM3.8 7.2 12 11.6l8.2-4.4M12 11.6v9.6M7.9 5l8.2 4.4" />,
  note: (
    <>
      <path d="M4.4 5h15.2a1.6 1.6 0 0 1 1.6 1.6v9.6a1.6 1.6 0 0 1-1.6 1.6H9.6L5 21.2v-3.4h-.6a1.6 1.6 0 0 1-1.6-1.6V6.6A1.6 1.6 0 0 1 4.4 5z" />
      <path d="M7.4 9.8h9.2M7.4 13.2h6" />
    </>
  ),
  card: (
    <>
      <rect x="2.8" y="5.4" width="18.4" height="13.2" rx="2.4" />
      <path d="M2.8 9.8h18.4M6.4 14.6h3.6" />
    </>
  ),
  eye: (
    <>
      <path d="M2.4 12s3.6-6.6 9.6-6.6 9.6 6.6 9.6 6.6-3.6 6.6-9.6 6.6S2.4 12 2.4 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  bell: <path d="M6 16.6V11a6 6 0 0 1 12 0v5.6l1.6 1.8H4.4zM10 20.8h4" />,
  chat: (
    <>
      <path d="M4.4 4.6h15.2A1.6 1.6 0 0 1 21.2 6.2v10a1.6 1.6 0 0 1-1.6 1.6H11l-4.6 3.4v-3.4h-2a1.6 1.6 0 0 1-1.6-1.6v-10a1.6 1.6 0 0 1 1.6-1.6z" />
    </>
  ),
  transfer: <path d="M4.4 8.4h14.2M15 4.8l3.6 3.6L15 12M19.6 15.6H5.4M9 12l-3.6 3.6L9 19.2" />,
  receipt: <path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21zM9 8h6M9 11.6h6M9 15.2h3.6" />,
  history: <path d="M3.8 12a8.2 8.2 0 1 0 2.4-5.8M3.6 3.8v3.6h3.6M12 7.8V12l3 1.8" />,
  plus: <path d="M12 4.6v14.8M4.6 12h14.8" />,
  gift: (
    <>
      <rect x="3.4" y="8.2" width="17.2" height="4.2" rx="1" />
      <path d="M5 12.4v8.2h14v-8.2M12 8.2v12.4M12 8.2c-1.6-3.8-5.8-4.6-5.8-1.9 0 1.4 2.3 1.9 5.8 1.9zm0 0c1.6-3.8 5.8-4.6 5.8-1.9 0 1.4-2.3 1.9-5.8 1.9z" />
    </>
  ),
  camera: (
    <>
      <path d="M3.6 8.4A1.8 1.8 0 0 1 5.4 6.6h2.8l1.6-2.2h4.4l1.6 2.2h2.8a1.8 1.8 0 0 1 1.8 1.8v9.4a1.8 1.8 0 0 1-1.8 1.8H5.4a1.8 1.8 0 0 1-1.8-1.8z" />
      <circle cx="12" cy="12.8" r="3.4" />
    </>
  ),
  qr: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.4M14 17.6V20h2.4M18.8 14H20v2.4M19.2 20h.8M17.2 17.2h.2" />,
  grid: <path d="M4.2 4.2h6.2v6.2H4.2zM13.6 4.2h6.2v6.2h-6.2zM4.2 13.6h6.2v6.2H4.2zM13.6 13.6h6.2v6.2h-6.2z" />,
  ticket: <path d="M3.4 7.4a1.8 1.8 0 0 1 1.8-1.8h13.6a1.8 1.8 0 0 1 1.8 1.8v2.4a2.2 2.2 0 0 0 0 4.4v2.4a1.8 1.8 0 0 1-1.8 1.8H5.2a1.8 1.8 0 0 1-1.8-1.8v-2.4a2.2 2.2 0 0 0 0-4.4zM9.6 14.8l4.8-5.6M9.8 9.6v.2M14.2 14.4v.2" />,
  dots: <path d="M12 5.2v.1M12 12v.1M12 18.8v.1" />,
  status: (
    <>
      <path d="M12 2.8a9.2 9.2 0 0 1 8.7 6.2M21.1 13.4a9.2 9.2 0 0 1-6.5 7.4M9.6 20.9A9.2 9.2 0 0 1 3.5 8.4" />
      <circle cx="12" cy="12" r="4.4" />
    </>
  ),
  channels: (
    <>
      <path d="M12 3.2a8.8 8.8 0 1 1-4.3 16.5L3.4 20.8l1.1-4.2A8.8 8.8 0 0 1 12 3.2z" />
      <path d="M8.4 12v.1M12 12v.1M15.6 12v.1" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8.4" r="3.4" />
      <path d="M3 19.6c.6-3.6 3-5.4 6-5.4s5.4 1.8 6 5.4" />
      <circle cx="16.8" cy="9.4" r="2.6" />
      <path d="M17.2 14.4c2.4.2 3.8 1.8 4 4.6" />
    </>
  ),
  newchat: <path d="M4 6.4A2.4 2.4 0 0 1 6.4 4h11.2A2.4 2.4 0 0 1 20 6.4v8.4a2.4 2.4 0 0 1-2.4 2.4H9l-5 3.6zM12 7.4v6.4M8.8 10.6h6.4" />,
  chats: <path d="M4 6.4A2.4 2.4 0 0 1 6.4 4h11.2A2.4 2.4 0 0 1 20 6.4v8.4a2.4 2.4 0 0 1-2.4 2.4H9l-5 3.6zM8.4 9.2h7.2M8.4 12.4h4.6" />,
  gear: (
    <>
      <path d="m12 3 1.7 2.1 2.7-.5.8 2.6 2.5 1.2-.9 2.6.9 2.6-2.5 1.2-.8 2.6-2.7-.5L12 21l-1.7-2.1-2.7.5-.8-2.6-2.5-1.2.9-2.6-.9-2.6 2.5-1.2.8-2.6 2.7.5z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  bike: (
    <>
      <circle cx="5.6" cy="16" r="3.4" />
      <circle cx="18.4" cy="16" r="3.4" />
      <path d="M5.6 16 9.4 9h5.2L18.4 16M9.4 9 12.4 16H5.6M14.6 9l-1-2.6h-2.4" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.6" width="14" height="10" rx="2.4" />
      <path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8" />
    </>
  ),
  check: <path d="m5 12.6 4.4 4.4L19 7.4" />,
  banknote: (
    <>
      <path d="M2.6 6.4h18.8v11.2H2.6z" />
      <circle cx="12" cy="12" r="2.8" />
      <path d="M2.6 9.4a3 3 0 0 0 3-3M18.4 6.4a3 3 0 0 0 3 3M21.4 14.6a3 3 0 0 0-3 3M5.6 17.6a3 3 0 0 0-3-3" />
    </>
  ),
  wallet: (
    <>
      <rect x="3.4" y="6.4" width="17.2" height="13" rx="2.8" />
      <path d="M5.4 6.4V5.6A1.8 1.8 0 0 1 7.2 3.8h9.8M16.2 13h.2" />
    </>
  ),
  bag: (
    <>
      <path d="M5.2 8.6h13.6l-1 10.8a1.8 1.8 0 0 1-1.8 1.6H8a1.8 1.8 0 0 1-1.8-1.6z" />
      <path d="M9 8.6V7a3 3 0 0 1 6 0v1.6M12 11.8l1.7 2.3L12 16.4l-1.7-2.3z" />
    </>
  ),
  scan: (
    <>
      <path d="M4 8.4V5.8A1.8 1.8 0 0 1 5.8 4h2.6M15.6 4h2.6A1.8 1.8 0 0 1 20 5.8v2.6M20 15.6v2.6a1.8 1.8 0 0 1-1.8 1.8h-2.6M8.4 20H5.8A1.8 1.8 0 0 1 4 18.2v-2.6" />
      <path d="M12 7.4l3.1 4.6L12 16.6 8.9 12z" />
    </>
  ),
  chatdots: (
    <>
      <path d="M5.6 4.2h12.8a2.4 2.4 0 0 1 2.4 2.4v8.4a2.4 2.4 0 0 1-2.4 2.4H10l-3.8 3.2v-3.2h-.6a2.4 2.4 0 0 1-2.4-2.4V6.6a2.4 2.4 0 0 1 2.4-2.4z" />
      <circle cx="8.4" cy="10.8" r="0.55" />
      <circle cx="12" cy="10.8" r="0.55" />
      <circle cx="15.6" cy="10.8" r="0.55" />
    </>
  ),
  sim: (
    <>
      <path d="M7.2 3.2h7.4l4.2 4.2v11.8a1.6 1.6 0 0 1-1.6 1.6h-10a1.6 1.6 0 0 1-1.6-1.6V4.8a1.6 1.6 0 0 1 1.6-1.6z" />
      <path d="M8.8 11.2h6.4v6H8.8zM12 11.2v6M8.8 14.2h6.4" />
    </>
  ),
  filter: <path d="M4 6.6h16M7 12h10M10 17.4h4" />,
  menu: <path d="M4 6.4h16M4 12h16M4 17.6h16" />,
  star: <path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />,
  archive: (
    <>
      <path d="M3.6 4.4h16.8v4H3.6zM5.2 8.4v10a1.6 1.6 0 0 0 1.6 1.6h10.4a1.6 1.6 0 0 0 1.6-1.6v-10M9.6 12.2h4.8" />
    </>
  ),
  clip: <path d="m19.4 11.6-7.2 7.2a4.4 4.4 0 0 1-6.2-6.2l7.6-7.6a2.9 2.9 0 0 1 4.1 4.1l-7.4 7.4a1.45 1.45 0 0 1-2.1-2.1l6.8-6.8" />,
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
