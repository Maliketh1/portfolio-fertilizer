function leafMotif(color) {
  return `
    <path d="M70 94V67" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M70 79C70 71 76 65 84 65C84 73 78 79 70 79Z" fill="${color}" opacity="0.92"/>
    <path d="M70 85C70 78 64 73 57 73C57 80 63 85 70 85Z" fill="${color}" opacity="0.78"/>
  `;
}

export function renderPackagingSvg(product) {
  const { primary, secondary, accent, ink } = product.palette;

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
    </svg>
  `;
}
