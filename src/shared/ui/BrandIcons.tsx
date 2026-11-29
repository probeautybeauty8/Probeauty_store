/** Íconos de WhatsApp y redes sociales (dibujados aquí, en el mismo trazo que el resto). */
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;
const base = { viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': true } as const;

export const WhatsAppIcon = (p: P) => (
  <svg {...base} {...p}>
    <path
      d="M12 2.6a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.7-1.2A9.4 9.4 0 1 0 12 2.6Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      fill="currentColor"
      d="M8.7 7.3c.2-.4.4-.4.7-.4h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.5.9 1.2 1.7 2 2.3.3.2.6.4.9.5.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.3.4.5 0 .5-.2 1.4-1 1.9-.6.4-1.5.5-2.6.1-1.9-.7-3.5-2-4.6-3.7-.6-.9-1-1.9-1-2.9 0-.9.3-1.6.6-2Z"
    />
  </svg>
);

export const InstagramIcon = (p: P) => (
  <svg {...base} {...p} fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" />
    <circle cx="12" cy="12" r="4.1" />
    <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

export const FacebookIcon = (p: P) => (
  <svg {...base} {...p}>
    <path
      fill="currentColor"
      d="M13.6 21.4v-7.5h2.5l.4-3h-2.9V9c0-.9.3-1.5 1.5-1.5h1.6V4.8c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8.1v3h2.5v7.5h3Z"
    />
  </svg>
);

export const TikTokIcon = (p: P) => (
  <svg {...base} {...p}>
    <path
      fill="currentColor"
      d="M16.3 3c.4 2.2 1.8 3.6 4 3.9v3a7 7 0 0 1-4-1.3v6.2a5.8 5.8 0 1 1-5.6-5.8v3.1a2.7 2.7 0 1 0 2.6 2.7V3h3Z"
    />
  </svg>
);
