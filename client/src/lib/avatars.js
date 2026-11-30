const svgUri = (bg, accent, inner) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="none"><rect width="80" height="80" rx="40" fill="${bg}"/><circle cx="40" cy="40" r="34" fill="${accent}" fill-opacity="0.18"/>${inner}</svg>`
  )}`;

export const PRESET_AVATARS = [
  {
    id: 'askdev-bot',
    label: 'Emerald Bot',
    url: svgUri(
      '#ecfdf5',
      '#10b981',
      '<rect x="20" y="25" width="40" height="32" rx="10" fill="#059669"/><line x1="40" y1="15" x2="40" y2="25" stroke="#059669" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="14" r="4" fill="#10b981"/><circle cx="32" cy="39" r="3.5" fill="#fff"/><circle cx="48" cy="39" r="3.5" fill="#fff"/><rect x="31" y="47" width="18" height="3.5" rx="1.75" fill="#a7f3d0"/>'
    ),
  },
  {
    id: 'indigo-owl',
    label: 'Indigo Owl',
    url: svgUri(
      '#eef2ff',
      '#6366f1',
      '<circle cx="40" cy="43" r="19" fill="#4f46e5"/><circle cx="33" cy="40" r="6" fill="#fff"/><circle cx="47" cy="40" r="6" fill="#fff"/><circle cx="33" cy="40" r="2.8" fill="#1e1b4b"/><circle cx="47" cy="40" r="2.8" fill="#1e1b4b"/><polygon points="40,45 36,51 44,51" fill="#fbbf24"/>'
    ),
  },
  {
    id: 'cyber-visor',
    label: 'Cyber Visor',
    url: svgUri(
      '#0f172a',
      '#38bdf8',
      '<circle cx="40" cy="42" r="18" fill="#334155"/><rect x="24" y="34" width="32" height="10" rx="5" fill="#38bdf8"/><rect x="29" y="37" width="9" height="4" rx="2" fill="#e0f2fe"/><rect x="42" y="37" width="9" height="4" rx="2" fill="#e0f2fe"/><path d="M33 52 Q40 56 47 52" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>'
    ),
  },
  {
    id: 'amber-fox',
    label: 'Amber Fox',
    url: svgUri(
      '#fffbeb',
      '#f59e0b',
      '<polygon points="22,20 34,30 23,39" fill="#d97706"/><polygon points="58,20 46,30 57,39" fill="#d97706"/><circle cx="40" cy="44" r="17" fill="#f59e0b"/><ellipse cx="40" cy="49" rx="11" ry="8" fill="#fef3c7"/><circle cx="34" cy="41" r="2.8" fill="#1f2937"/><circle cx="46" cy="41" r="2.8" fill="#1f2937"/><circle cx="40" cy="48" r="2.5" fill="#1f2937"/>'
    ),
  },
  {
    id: 'terminal-cat',
    label: 'Coral Cat',
    url: svgUri(
      '#fff1f2',
      '#f43f5e',
      '<polygon points="23,22 33,31 23,38" fill="#e11d48"/><polygon points="57,22 47,31 57,38" fill="#e11d48"/><circle cx="40" cy="44" r="17" fill="#fb7185"/><circle cx="34" cy="42" r="2.8" fill="#fff"/><circle cx="46" cy="42" r="2.8" fill="#fff"/><path d="M35 50 Q40 53 45 50" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'
    ),
  },
  {
    id: 'mint-terminal',
    label: 'Code Shell',
    url: svgUri(
      '#064e3b',
      '#34d399',
      '<rect x="18" y="23" width="44" height="34" rx="8" fill="#065f46" stroke="#34d399" stroke-width="2.5"/><path d="M27 35 L34 40 L27 45" stroke="#6ee7b7" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><line x1="38" y1="45" x2="51" y2="45" stroke="#a7f3d0" stroke-width="3.5" stroke-linecap="round"/>'
    ),
  },
  {
    id: 'violet-astro',
    label: 'Astro Dev',
    url: svgUri(
      '#f5f3ff',
      '#8b5cf6',
      '<circle cx="40" cy="41" r="20" fill="#7c3aed"/><circle cx="40" cy="41" r="13" fill="#1e1b4b"/><circle cx="35" cy="39" r="2.5" fill="#c4b5fd"/><circle cx="45" cy="39" r="2.5" fill="#c4b5fd"/><circle cx="48" cy="24" r="3" fill="#ddd6fe"/>'
    ),
  },
  {
    id: 'sky-panda',
    label: 'Sky Panda',
    url: svgUri(
      '#f0f9ff',
      '#0ea5e9',
      '<circle cx="25" cy="28" r="7" fill="#0f172a"/><circle cx="55" cy="28" r="7" fill="#0f172a"/><circle cx="40" cy="44" r="18" fill="#fff" stroke="#bae6fd" stroke-width="2"/><ellipse cx="33" cy="42" rx="4.5" ry="5.5" fill="#0f172a"/><ellipse cx="47" cy="42" rx="4.5" ry="5.5" fill="#0f172a"/><circle cx="33" cy="41" r="1.8" fill="#fff"/><circle cx="47" cy="41" r="1.8" fill="#fff"/><ellipse cx="40" cy="50" rx="3.5" ry="2.2" fill="#0284c7"/>'
    ),
  },
  {
    id: 'crimson-pixel',
    label: 'Pixel Spark',
    url: svgUri(
      '#fef2f2',
      '#ef4444',
      '<rect x="24" y="24" width="32" height="32" rx="6" fill="#dc2626"/><rect x="30" y="34" width="6" height="6" fill="#fff"/><rect x="44" y="34" width="6" height="6" fill="#fff"/><rect x="32" y="46" width="16" height="4" fill="#fecaca"/>'
    ),
  },
  {
    id: 'gold-orb',
    label: 'Solar Node',
    url: svgUri(
      '#fefce8',
      '#eab308',
      '<circle cx="40" cy="40" r="15" fill="#ca8a04"/><circle cx="40" cy="40" r="8" fill="#fef08a"/><circle cx="40" cy="18" r="3.5" fill="#eab308"/><circle cx="62" cy="40" r="3.5" fill="#eab308"/><circle cx="40" cy="62" r="3.5" fill="#eab308"/><circle cx="18" cy="40" r="3.5" fill="#eab308"/>'
    ),
  },
  {
    id: 'teal-penguin',
    label: 'Teal Tux',
    url: svgUri(
      '#f0fdfa',
      '#14b8a6',
      '<circle cx="40" cy="43" r="18" fill="#0f766e"/><ellipse cx="40" cy="47" rx="12" ry="12" fill="#fff"/><circle cx="34" cy="39" r="2.6" fill="#0f172a"/><circle cx="46" cy="39" r="2.6" fill="#0f172a"/><polygon points="40,42 35,47 45,47" fill="#f97316"/>'
    ),
  },
  {
    id: 'slate-ninja',
    label: 'Night Ninja',
    url: svgUri(
      '#1e293b',
      '#64748b',
      '<circle cx="40" cy="42" r="18" fill="#0f172a"/><rect x="23" y="35" width="34" height="11" rx="4" fill="#f8fafc"/><circle cx="34" cy="40.5" r="2.6" fill="#0f172a"/><circle cx="46" cy="40.5" r="2.6" fill="#0f172a"/><rect x="22" y="30" width="36" height="5" fill="#10b981"/>'
    ),
  },
];

export function getRandomPresetAvatar(excludeUrl = '') {
  const candidates = PRESET_AVATARS.filter((a) => a.url !== excludeUrl);
  const pool = candidates.length > 0 ? candidates : PRESET_AVATARS;
  return pool[Math.floor(Math.random() * pool.length)];
}
