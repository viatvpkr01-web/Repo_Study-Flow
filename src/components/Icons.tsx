import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base: P = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const IconGauge = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4.5 15.5a8 8 0 1 1 15 0" />
    <path d="M12 15.5 15.8 9.8" />
    <circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
    <path d="M4 19.5h16" />
  </svg>
);

export const IconChart = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 20V10.5" />
    <path d="M10.5 20V4.5" />
    <path d="M17 20v-7" />
    <path d="M2.5 20h19" />
  </svg>
);

export const IconBook = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2.5H20v19H6.5A2.5 2.5 0 0 1 4 19v-14a2.5 2.5 0 0 1 2.5-2.5Z" />
    <path d="M9 7.5h7" />
  </svg>
);

export const IconTimer = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="14" r="7.5" />
    <path d="M12 14v-3.5" />
    <path d="M9.5 2.5h5" />
    <path d="M12 2.5V6" />
    <path d="m18.6 8.4 1.2-1.2" />
  </svg>
);

export const IconFlame = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 2.8c.9 3.2-3.6 5-3.6 8.6a3.6 3.6 0 0 0 7.2.3c1.7 1.1 2.9 2.7 2.9 4.6a6.5 6.5 0 0 1-13 0c0-5.3 5.4-7.6 6.5-13.5Z" />
  </svg>
);

export const IconFlameSolid = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2.8c.9 3.2-3.6 5-3.6 8.6a3.6 3.6 0 0 0 7.2.3c1.7 1.1 2.9 2.7 2.9 4.6a6.5 6.5 0 0 1-13 0c0-5.3 5.4-7.6 6.5-13.5Z" />
  </svg>
);

export const IconCalendar = (p: P) => (
  <svg {...base} {...p}>
    <rect x="3.5" y="5" width="17" height="16" rx="2" />
    <path d="M3.5 9.5h17" />
    <path d="M8 2.8V6" />
    <path d="M16 2.8V6" />
  </svg>
);

export const IconClock = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const IconCheck = (p: P) => (
  <svg {...base} {...p}>
    <path d="m4.5 12.5 5 5 10-11" />
  </svg>
);

export const IconPlus = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

export const IconTrash = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 7h16" />
    <path d="M9.5 7V4.5h5V7" />
    <path d="m6.5 7 1 13.5h9L17.5 7" />
    <path d="M10 11v6M14 11v6" />
  </svg>
);

export const IconX = (p: P) => (
  <svg {...base} {...p}>
    <path d="m6 6 12 12" />
    <path d="M18 6 6 18" />
  </svg>
);

export const IconChevron = (p: P) => (
  <svg {...base} {...p}>
    <path d="m6 9.5 6 6 6-6" />
  </svg>
);

export const IconTrendUp = (p: P) => (
  <svg {...base} {...p}>
    <path d="m3.5 16.5 5.5-5.5 3.5 3.5 7-7.5" />
    <path d="M14.5 7h5v5" />
  </svg>
);

export const IconTrendDown = (p: P) => (
  <svg {...base} {...p}>
    <path d="m3.5 7.5 5.5 5.5 3.5-3.5 7 7.5" />
    <path d="M14.5 17h5v-5" />
  </svg>
);

export const IconPen = (p: P) => (
  <svg {...base} {...p}>
    <path d="m4.5 19.5.9-3.8L16.7 4.4a2.05 2.05 0 0 1 2.9 2.9L8.3 18.6l-3.8.9Z" />
    <path d="m14.8 6.3 2.9 2.9" />
  </svg>
);

export const IconTarget = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

export const IconLayers = (p: P) => (
  <svg {...base} {...p}>
    <path d="m12 3 9 5-9 5-9-5 9-5Z" />
    <path d="m4.5 12.5 7.5 4.2 7.5-4.2" />
    <path d="m4.5 16.5 7.5 4.2 7.5-4.2" />
  </svg>
);

/** Brand mark — rising bars in a rounded tile */
export const LogoMark = (p: P) => (
  <svg viewBox="0 0 40 40" aria-hidden {...p}>
    <rect
      x="1.5"
      y="1.5"
      width="37"
      height="37"
      rx="10.5"
      fill="none"
      stroke="currentColor"
      strokeOpacity="0.4"
      strokeWidth="2"
    />
    <rect x="8.5" y="22" width="5" height="9.5" rx="1.6" fill="currentColor" opacity="0.55" />
    <rect x="17.5" y="14" width="5" height="17.5" rx="1.6" fill="#DFA32B" />
    <rect x="26.5" y="8" width="5" height="23.5" rx="1.6" fill="currentColor" />
  </svg>
);
