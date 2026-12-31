const PATHS = {
  bed: ["M3 20v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7", "M5 11V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5", "M3 17h18", "M9 11V9h6v2"],
  bath: ["M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z", "M6 12V5.5A2.5 2.5 0 0 1 11 5v1", "M9 6h4", "M7 19l-1 2", "M17 19l1 2"],
  area: ["M4 4h16v16H4z", "M4 9h3", "M4 14h3", "M10 20v-3", "M15 20v-3"],
  car: ["M4 17v-5l2-5.5A2 2 0 0 1 7.9 5h8.2A2 2 0 0 1 18 6.5l2 5.5v5z", "M4 12h16", "M6 17v2", "M18 17v2", "M7.5 14.5h.01", "M16.5 14.5h.01"],
  calendar: ["M4 6h16v14H4z", "M4 10h16", "M8 3v4", "M16 3v4"],
  stairs: ["M3 20h5v-5h5v-5h5V5h3"],
  sofa: ["M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4", "M3 11a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v7H3z", "M5 18v2", "M19 18v2"],
  wallet: ["M4 7h15v12H4z", "M4 7l11-4v4", "M19 11h-5v4h5"],
  share: ["M12 15V4", "M8 7.5L12 3.5l4 4", "M5 12v8h14v-8"],
  flag: ["M5 21V4", "M5 4h13l-3 4.5 3 4.5H5"],
  shield: ["M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6z", "M8.5 12l2.5 2.5 4.5-5"],
  bell: ["M6 16V11a6 6 0 0 1 12 0v5l2 2H4z", "M10 21h4", "M12 3v2"],
  photos: ["M3 7h14v13H3z", "M7 7V4h14v13h-4", "M3 17l4-4 3 3 2-2 5 5"],
  left: ["M15 5l-7 7 7 7"],
  right: ["M9 5l7 7-7 7"],
  close: ["M5 5l14 14", "M19 5L5 19"],
};

export type IconName = keyof typeof PATHS;

/** Icono decorativo: el texto que lo acompaña dice lo que significa. */
export default function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className ?? ""}`}
    >
      {PATHS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
