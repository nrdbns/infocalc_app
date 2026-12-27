/**
 * Inline Lucide SVG icons (zero external icon fonts, 100% offline).
 */

function svg(pathContent, className = 'w-5 h-5') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="block shrink-0 ${className}" aria-hidden="true">${pathContent}</svg>`;
}

export const icons = {
  logo: (cls = 'w-12 h-12') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="6 6 54 54" class="block shrink-0 ${cls}" aria-hidden="true">
      <defs>
        <linearGradient id="icLogoBody" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#354054" />
          <stop offset="100%" stop-color="#171D28" />
        </linearGradient>
        <linearGradient id="icLogoGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFE49E" />
          <stop offset="55%" stop-color="#FFC665" />
          <stop offset="100%" stop-color="#D99126" />
        </linearGradient>
      </defs>
      <rect x="9" y="13" width="38" height="44" rx="8" fill="url(#icLogoBody)" stroke="#788EB2" stroke-opacity="0.7" stroke-width="1.4" />
      <rect x="13" y="17" width="30" height="14" rx="3.5" fill="#0A0E17" stroke="#425069" stroke-opacity="0.75" stroke-width="0.9" />
      <path d="M 22.5 27 A 5.2 5.2 0 1 1 30.5 27" fill="none" stroke="url(#icLogoGold)" stroke-width="2.1" stroke-linecap="round" />
      <circle cx="38.5" cy="26.5" r="1.5" fill="#4AE176" />
      <rect x="13" y="34" width="8.5" height="8" rx="2.2" fill="#262E3E" stroke="#4A5872" stroke-width="0.7" />
      <rect x="23.7" y="34" width="8.5" height="8" rx="2.2" fill="#262E3E" stroke="#4A5872" stroke-width="0.7" />
      <rect x="34.5" y="34" width="8.5" height="8" rx="2.2" fill="#262E3E" stroke="#4A5872" stroke-width="0.7" />
      <rect x="13" y="44" width="8.5" height="8" rx="2.2" fill="#262E3E" stroke="#4A5872" stroke-width="0.7" />
      <rect x="23.7" y="44" width="8.5" height="8" rx="2.2" fill="#262E3E" stroke="#4A5872" stroke-width="0.7" />
      <rect x="34.5" y="44" width="8.5" height="8" rx="2.2" fill="url(#icLogoGold)" />
      <path d="M 36.8 47 H 40.7 M 36.8 49.2 H 40.7" stroke="#2A1A00" stroke-width="1.4" stroke-linecap="round" />
      <g transform="translate(44, 15) rotate(22)">
        <path d="M -5.5 2 V 5.8 C -5.5 7.4 5.5 7.4 5.5 5.8 V 2 Z" fill="#C48828" />
        <path d="M 0 -4.8 L 11 0 L 0 4.8 L -11 0 Z" fill="url(#icLogoGold)" stroke="#FFF0C3" stroke-opacity="0.65" stroke-width="0.6" />
        <circle cx="0" cy="0" r="1.1" fill="#FFF5D7" />
        <path d="M 0 0 L 6.5 4.2 L 5.8 9.2" fill="none" stroke="#FFDE94" stroke-width="1" stroke-linecap="round" />
        <circle cx="5.8" cy="9.6" r="1.4" fill="#E5A93C" />
      </g>
    </svg>
  `,
  home: (cls = 'w-5 h-5') =>
    svg(
      '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      cls
    ),
  school: (cls = 'w-4 h-4') =>
    svg(
      '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
      cls
    ),
  sun: (cls = 'w-5 h-5') =>
    svg(
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      cls
    ),
  moon: (cls = 'w-5 h-5') =>
    svg('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>', cls),
  search: (cls = 'w-5 h-5') =>
    svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', cls),
  terminal: (cls = 'w-5 h-5') =>
    svg('<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>', cls),
  functions: (cls = 'w-5 h-5') =>
    svg('<path d="M18 4H7l6 8-6 8h11"/>', cls),
  arrowForward: (cls = 'w-5 h-5') =>
    svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', cls),
  arrowBack: (cls = 'w-4 h-4') =>
    svg('<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>', cls),
  filePdf: (cls = 'w-5 h-5') =>
    svg(
      '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
      cls
    ),
  edit: (cls = 'w-3.5 h-3.5') =>
    svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>', cls),
  expandMore: (cls = 'w-5 h-5') =>
    svg('<path d="m6 9 6 6 6-6"/>', cls),
  expandLess: (cls = 'w-5 h-5') =>
    svg('<path d="m18 15-6-6-6 6"/>', cls),
  close: (cls = 'w-5 h-5') =>
    svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', cls),
  verified: (cls = 'w-4 h-4') =>
    svg(
      '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
      cls
    ),
  clock: (cls = 'w-4 h-4') =>
    svg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', cls),
  alert: (cls = 'w-4 h-4') =>
    svg('<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>', cls),
  share: (cls = 'w-5 h-5') =>
    svg(
      '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
      cls
    ),
  reset: (cls = 'w-5 h-5') =>
    svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>', cls),
};
