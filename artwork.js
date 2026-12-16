import { escapeHtml } from './formatters.js';

function leafMotif(color) {
  return `
    <path d="M70 96V73" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M70 83C70 76 75 71 82 71C82 78 77 83 70 83Z" fill="${color}" opacity="0.9"/>
    <path d="M70 87C70 81 65 77 59 77C59 83 64 87 70 87Z" fill="${color}" opacity="0.75"/>
  `;
}

export function renderPackagingSvg(product) {
  const { primary, secondary, accent, ink } = product.palette;
  const npkText = `${product.npk.n}-${product.npk.p}-${product.npk.k}`;
  const label = escapeHtml(npkText);

  let vessel = '';
  switch (product.packagingType) {
    case 'dropper':
      vessel = `
        <rect x="61" y="18" width="18" height="16" rx="6" fill="${ink}"/>
        <rect x="57" y="32" width="26" height="9" rx="3" fill="${secondary}"/>
        <rect x="46" y="42" width="48" height="78" rx="12" fill="${primary}"/>
        <rect x="50" y="55" width="40" height="50" rx="6" fill="${accent}"/>
      `;
      break;
    case 'bottle':
      vessel = `
        <rect x="60" y="16" width="20" height="14" rx="4" fill="${ink}"/>
        <path d="M58 30H82L92 48V114C92 119 88 122 83 122H57C52 122 48 119 48 114V48L58 30Z" fill="${primary}"/>
        <rect x="52" y="56" width="36" height="48" rx="6" fill="${accent}"/>
      `;
      break;
    case 'tub':
      vessel = `
        <rect x="34" y="34" width="72" height="14" rx="5" fill="${ink}"/>
        <path d="M38 48H102L96 116C95.5 120 92 122 88 122H52C48 122 44.5 120 44 116L38 48Z" fill="${primary}"/>
        <rect x="45" y="60" width="50" height="44" rx="7" fill="${accent}"/>
      `;
      break;
    case 'sack':
      vessel = `
        <path d="M39 30C49 24 91 24 101 30L108 114C108.5 119 104 123 99 123H41C36 123 31.5 119 32 114L39 30Z" fill="${primary}"/>
        <path d="M40 32H100" stroke="${secondary}" stroke-width="4" stroke-dasharray="5 4"/>
        <rect x="42" y="52" width="56" height="54" rx="8" fill="${accent}"/>
      `;
      break;
    case 'pouch':
    default:
      vessel = `
        <path d="M41 24H99L105 114C105.5 119 101 123 96 123H44C39 123 34.5 119 35 114L41 24Z" fill="${primary}"/>
        <line x1="42" y1="36" x2="98" y2="36" stroke="${secondary}" stroke-width="2.5"/>
        <rect x="44" y="54" width="52" height="50" rx="7" fill="${accent}"/>
      `;
      break;
  }

  return `
    <svg viewBox="0 0 140 136" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="70" cy="126" rx="38" ry="6" fill="rgba(23,42,31,0.10)"/>
      ${vessel}
      ${leafMotif(primary)}
      <text x="70" y="68" text-anchor="middle" direction="ltr" font-family="Vazirmatn, Tahoma, sans-serif" font-size="10" font-weight="700" fill="${ink}">
        NPK ${label}
      </text>
    </svg>
  `;
}
