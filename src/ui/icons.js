/**
 * 세븐 원더스 듀얼 (7 Wonders Duel) 고품질 벡터(SVG) 아이콘 세트
 * - 자원 5종, 코인, 승점 월계관, 방패, 과학 기호 7종, 연쇄 기호 17종, 특수 효과 아이콘
 * - 이모지를 사용하지 않고 실물 보드게임 스타일의 벡터 심볼을 생성합니다.
 */
(function (root) {
  const SWDuel = (root.SWDuel = root.SWDuel || {});

  let _uidSeq = 0;
  function nextUid(prefix = 'ico') {
    _uidSeq = (_uidSeq + 1) % 1000000;
    return `${prefix}_${_uidSeq}`;
  }

  const RESOURCE_META = {
    wood: { label: '목재', color: '#5b3a1e', bg: '#d7b48b', short: '목' },
    clay: { label: '점토', color: '#9c3e26', bg: '#e8a28c', short: '점' },
    stone: { label: '석재', color: '#4d5561', bg: '#cfd5de', short: '석' },
    glass: { label: '유리', color: '#1b6f8a', bg: '#a6e0f0', short: '유' },
    papyrus: { label: '파피루스', color: '#8f6b18', bg: '#f2dea3', short: '파' },
  };

  const SCIENCE_META = {
    wheel: { label: '바퀴' },
    mortar: { label: '절구' },
    quill: { label: '깃펜' },
    plumb: { label: '측량추' },
    globe: { label: '혼천의' },
    sundial: { label: '해시계' },
    law: { label: '법률' },
  };

  const CHAIN_META = {
    mask: { label: '가면' },
    moon: { label: '달' },
    drop: { label: '물방울' },
    vase: { label: '주전자' },
    horseshoe: { label: '말굽' },
    sword: { label: '검' },
    tower: { label: '탑' },
    book: { label: '책' },
    gear: { label: '톱니' },
    pillar: { label: '기둥' },
    sun: { label: '태양' },
    capitol: { label: '신전 지붕' },
    barrel: { label: '오크통' },
    target: { label: '과녁' },
    helmet: { label: '투구' },
    lamp: { label: '등불' },
    harp: { label: '하프' },
  };

  function resourceSvg(res, size = 22) {
    const id = nextUid('res');
    switch (res) {
      case 'wood':
        return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-res-wood" aria-hidden="true">
          <defs>
            <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#8b5a2b"/>
              <stop offset="100%" stop-color="#4e2d12"/>
            </linearGradient>
            <radialGradient id="${id}b" cx="45%" cy="45%" r="55%">
              <stop offset="0%" stop-color="#f3d2a2"/>
              <stop offset="70%" stop-color="#c9935b"/>
              <stop offset="100%" stop-color="#8c5828"/>
            </radialGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill="#2c1a0b" stroke="#d4a36a" stroke-width="1.4"/>
          <path d="M8 10 L20 6 C23 6 25 9 25 13 L25 21 C25 24 22 25 19 24 L8 21 Z" fill="url(#${id}a)" stroke="#331a06" stroke-width="1"/>
          <ellipse cx="10.5" cy="15.5" rx="5.2" ry="7.2" fill="url(#${id}b)" stroke="#5b3413" stroke-width="1.3"/>
          <ellipse cx="10.5" cy="15.5" rx="3.1" ry="4.5" fill="none" stroke="#8c5828" stroke-width="0.9"/>
          <ellipse cx="10.5" cy="15.5" rx="1.2" ry="1.8" fill="#70421b"/>
          <path d="M15.5 11.5 L23.5 9.5 M16 15.5 L24 14 M15.5 19.5 L23.5 18.5" stroke="#3d210b" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>
        </svg>`;

      case 'clay':
        return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-res-clay" aria-hidden="true">
          <defs>
            <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e4724a"/>
              <stop offset="100%" stop-color="#9e371b"/>
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill="#46160a" stroke="#e89a78" stroke-width="1.4"/>
          <rect x="6.5" y="16.5" width="9" height="6" rx="1" fill="url(#${id}a)" stroke="#5c1b0a" stroke-width="1"/>
          <rect x="16.5" y="16.5" width="9" height="6" rx="1" fill="url(#${id}a)" stroke="#5c1b0a" stroke-width="1"/>
          <rect x="11" y="9.5" width="10" height="6.2" rx="1" fill="#ec835c" stroke="#5c1b0a" stroke-width="1"/>
          <path d="M12.5 11.5 H19.5 M8 18.5 H14 M18 18.5 H24" stroke="#f9bfa8" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>
        </svg>`;

      case 'stone':
        return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-res-stone" aria-hidden="true">
          <defs>
            <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e5e9f0"/>
              <stop offset="55%" stop-color="#9aa3b2"/>
              <stop offset="100%" stop-color="#5d6573"/>
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill="#2a303b" stroke="#cbd5e1" stroke-width="1.4"/>
          <polygon points="7,13 15,7 25,11 24,22 15,25 7,21" fill="url(#${id}a)" stroke="#333b48" stroke-width="1.2" stroke-linejoin="round"/>
          <polyline points="7,13 15,16 25,11" fill="none" stroke="#f8fafc" stroke-width="1.1" opacity="0.75"/>
          <line x1="15" y1="16" x2="15" y2="25" stroke="#475569" stroke-width="1.1"/>
          <polygon points="8,13.5 14.5,8.2 23.2,11.2 15,15.2" fill="#f1f5f9" opacity="0.45"/>
        </svg>`;

      case 'glass':
        return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-res-glass" aria-hidden="true">
          <defs>
            <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#b8f3ff"/>
              <stop offset="55%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#0369a1"/>
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill="#092c42" stroke="#7dd3fc" stroke-width="1.4"/>
          <path d="M12 7 H20 L21 10 C22.5 13 21 17.5 17.5 19 L17.5 23.5 L21 25 H11 L14.5 23.5 L14.5 19 C11 17.5 9.5 13 11 10 Z" fill="url(#${id}a)" stroke="#e0f2fe" stroke-width="1.1" stroke-linejoin="round"/>
          <ellipse cx="16" cy="7.5" rx="4.2" ry="1.3" fill="#e0f2fe" stroke="#0284c7" stroke-width="0.8"/>
          <path d="M12.6 11.5 C12.4 14 13.2 16 14.5 17.2" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
        </svg>`;

      case 'papyrus':
        return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-res-papyrus" aria-hidden="true">
          <defs>
            <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef3c7"/>
              <stop offset="65%" stop-color="#ecc972"/>
              <stop offset="100%" stop-color="#b78122"/>
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill="#422c07" stroke="#f6d57a" stroke-width="1.4"/>
          <path d="M9 9 C9 7.5 10.5 7 12 7 H22 C23.5 7 24.5 8 24.5 9.5 V21.5 C24.5 23 23 24 21.5 24 H10.5 C9 24 8 23 8 21.5 V10.5 Z" fill="url(#${id}a)" stroke="#6b440c" stroke-width="1.1"/>
          <ellipse cx="22.5" cy="9.2" rx="2.5" ry="2.1" fill="#fde68a" stroke="#784b0e" stroke-width="0.9"/>
          <ellipse cx="9.5" cy="22.5" rx="2.5" ry="2" fill="#d49b35" stroke="#784b0e" stroke-width="0.9"/>
          <path d="M12 11.5 H20 M12 14.5 H19 M12 17.5 H18 M12 20.5 H16" stroke="#784b0e" stroke-width="1.1" stroke-linecap="round" opacity="0.8"/>
        </svg>`;

      default:
        return '';
    }
  }

  function coinSvg(amount = '', size = 24) {
    const id = nextUid('coin');
    const txt = amount !== '' && amount !== null && amount !== undefined ? String(amount) : '';
    const fontSize = txt.length >= 2 ? 12.5 : 15;
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-coin" aria-hidden="true">
      <defs>
        <radialGradient id="${id}" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#fff4b8"/>
          <stop offset="50%" stop-color="#f5c238"/>
          <stop offset="100%" stop-color="#a16207"/>
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="14.5" fill="url(#${id})" stroke="#713f12" stroke-width="1.6"/>
      <circle cx="16" cy="16" r="11.2" fill="none" stroke="#fef08a" stroke-width="1" stroke-dasharray="2 1.8" opacity="0.85"/>
      ${
        txt
          ? `<text x="16" y="21" text-anchor="middle" font-family="'Noto Serif KR', Georgia, serif" font-weight="900" font-size="${fontSize}" fill="#451a03" stroke="#fff7cc" stroke-width="0.6" paint-order="stroke">${txt}</text>`
          : `<circle cx="16" cy="16" r="4.2" fill="#92400e" opacity="0.55"/>`
      }
    </svg>`;
  }

  function vpLaurelSvg(vp, size = 30) {
    const id = nextUid('vp');
    const txt = String(vp ?? '');
    const fontSize = txt.length >= 2 ? 13 : 15.5;
    return `<svg viewBox="0 0 36 36" width="${size}" height="${size}" class="svg-ico svg-vp-laurel" aria-hidden="true">
      <defs>
        <radialGradient id="${id}" cx="45%" cy="38%" r="60%">
          <stop offset="0%" stop-color="#fffef2"/>
          <stop offset="70%" stop-color="#dbeafe"/>
          <stop offset="100%" stop-color="#93c5fd"/>
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="14.5" fill="url(#${id})" stroke="#1d4ed8" stroke-width="1.6"/>
      <g fill="#65a30d" stroke="#365314" stroke-width="0.6">
        <ellipse cx="6.2" cy="21" rx="2.6" ry="1.4" transform="rotate(-35 6.2 21)"/>
        <ellipse cx="5.2" cy="16.5" rx="2.7" ry="1.4" transform="rotate(-10 5.2 16.5)"/>
        <ellipse cx="6.5" cy="12" rx="2.6" ry="1.4" transform="rotate(22 6.5 12)"/>
        <ellipse cx="9.6" cy="8.3" rx="2.5" ry="1.3" transform="rotate(48 9.6 8.3)"/>
        <ellipse cx="29.8" cy="21" rx="2.6" ry="1.4" transform="rotate(35 29.8 21)"/>
        <ellipse cx="30.8" cy="16.5" rx="2.7" ry="1.4" transform="rotate(10 30.8 16.5)"/>
        <ellipse cx="29.5" cy="12" rx="2.6" ry="1.4" transform="rotate(-22 29.5 12)"/>
        <ellipse cx="26.4" cy="8.3" rx="2.5" ry="1.3" transform="rotate(-48 26.4 8.3)"/>
      </g>
      <path d="M10 29 C14 31.5 22 31.5 26 29" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round"/>
      <text x="18" y="23.2" text-anchor="middle" font-family="'Noto Serif KR', Georgia, serif" font-weight="900" font-size="${fontSize}" fill="#1e3a8a">${txt}</text>
    </svg>`;
  }

  function shieldSvg(count = 1, size = 28) {
    const id = nextUid('shd');
    const single = `<svg viewBox="0 0 32 34" width="${size}" height="${size}" class="svg-ico svg-shield" aria-hidden="true">
      <defs>
        <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f87171"/>
          <stop offset="50%" stop-color="#dc2626"/>
          <stop offset="100%" stop-color="#7f1d1d"/>
        </linearGradient>
      </defs>
      <path d="M5 6 L16 3 L27 6 V16.5 C27 23.5 21.5 28.8 16 31 C10.5 28.8 5 23.5 5 16.5 Z" fill="url(#${id})" stroke="#fde68a" stroke-width="2" stroke-linejoin="round"/>
      <path d="M16 5.5 V28.5 M7.5 14 H24.5" stroke="#fca5a5" stroke-width="1.3" opacity="0.65"/>
      <circle cx="16" cy="14" r="3.4" fill="#fef3c7" stroke="#991b1b" stroke-width="1.1"/>
    </svg>`;
    if (count <= 1) return single;
    return `<span class="svg-shield-group">${Array.from({ length: count }, () => single).join('')}</span>`;
  }

  function scienceGlyphPath(sym) {
    switch (sym) {
      case 'wheel':
        return `<circle cx="16" cy="16" r="8.8" fill="none" stroke="#14532d" stroke-width="2.1"/>
          <circle cx="16" cy="16" r="2.6" fill="#14532d"/>
          <path d="M16 7.5 V24.5 M7.5 16 H24.5 M10 10 L22 22 M22 10 L10 22" stroke="#14532d" stroke-width="1.5"/>`;
      case 'mortar':
        return `<path d="M8.5 15 H23.5 C23.5 21 20 24.5 16 24.5 C12 24.5 8.5 21 8.5 15 Z" fill="#15803d" stroke="#052e16" stroke-width="1.2"/>
          <rect x="12" y="24.5" width="8" height="2.2" rx="1" fill="#052e16"/>
          <path d="M18.5 14.5 L23.5 7.5" stroke="#78350f" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M12.5 14.5 C11 11 13.5 8.5 15 10.5 C16.5 12.2 14.8 14.5 12.5 14.5 Z" fill="#4ade80" stroke="#14532d" stroke-width="0.9"/>`;
      case 'quill':
        return `<path d="M9 24.5 C11 17 17 9.5 24.5 6.5 C23.5 12 20 17.5 14.5 20.5 L12 21.5 L10 25 Z" fill="#15803d" stroke="#052e16" stroke-width="1.1"/>
          <path d="M9.5 24.8 L22.5 8.5" stroke="#ecfdf5" stroke-width="1.1" stroke-linecap="round"/>
          <rect x="7.5" y="23.5" width="6" height="3.2" rx="1" fill="#1e293b"/>`;
      case 'plumb':
        return `<path d="M16 6.5 L7.5 24 H24.5 Z" fill="none" stroke="#14532d" stroke-width="2.1" stroke-linejoin="round"/>
          <line x1="10.5" y1="18.5" x2="21.5" y2="18.5" stroke="#14532d" stroke-width="1.6"/>
          <line x1="16" y1="7" x2="16" y2="21" stroke="#b45309" stroke-width="1.2"/>
          <polygon points="16,24.5 14,21 18,21" fill="#b45309"/>`;
      case 'globe':
        return `<circle cx="16" cy="16" r="8.2" fill="none" stroke="#14532d" stroke-width="1.8"/>
          <ellipse cx="16" cy="16" rx="3.8" ry="8.2" fill="none" stroke="#15803d" stroke-width="1.3"/>
          <ellipse cx="16" cy="16" rx="8.2" ry="3.2" transform="rotate(-22 16 16)" fill="none" stroke="#b45309" stroke-width="1.4"/>
          <path d="M16 24.2 V27 M11.5 27 H20.5" stroke="#14532d" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'sundial':
        return `<path d="M7 22 A9 9 0 0 1 25 22 Z" fill="#fef08a" stroke="#14532d" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M16 22 L16 14.5 M16 22 L11 16 M16 22 L21 16" stroke="#14532d" stroke-width="1.2"/>
          <polygon points="16,22 16,12 20,22" fill="#15803d" opacity="0.85"/>
          <line x1="6" y1="22.5" x2="26" y2="22.5" stroke="#14532d" stroke-width="2" stroke-linecap="round"/>`;
      case 'law':
        return `<line x1="16" y1="7" x2="16" y2="25" stroke="#14532d" stroke-width="1.9" stroke-linecap="round"/>
          <line x1="11.5" y1="25" x2="20.5" y2="25" stroke="#14532d" stroke-width="2" stroke-linecap="round"/>
          <line x1="8" y1="11" x2="24" y2="11" stroke="#b45309" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M8 11 L5.8 17.5 H10.2 Z M24 11 L21.8 17.5 H26.2 Z" fill="none" stroke="#14532d" stroke-width="1.1"/>
          <path d="M5.5 17.5 A2.5 2.2 0 0 0 10.5 17.5 Z M21.5 17.5 A2.5 2.2 0 0 0 26.5 17.5 Z" fill="#eab308" stroke="#713f12" stroke-width="0.9"/>`;
      default:
        return `<circle cx="16" cy="16" r="6" fill="#14532d"/>`;
    }
  }

  function scienceSvg(sym, size = 28) {
    const id = nextUid('sci');
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-science" aria-hidden="true">
      <defs>
        <radialGradient id="${id}" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#f0fdf4"/>
          <stop offset="70%" stop-color="#bbf7d0"/>
          <stop offset="100%" stop-color="#4ade80"/>
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="14.5" fill="url(#${id})" stroke="#14532d" stroke-width="1.6"/>
      ${scienceGlyphPath(sym)}
    </svg>`;
  }

  function chainGlyphPath(key) {
    switch (key) {
      case 'mask':
        return `<path d="M8 9 C8 9 12 7.5 16 7.5 C20 7.5 24 9 24 9 V16.5 C24 21.5 20.5 25 16 25 C11.5 25 8 21.5 8 16.5 Z" fill="#fef3c7" stroke="#78350f" stroke-width="1.4"/>
          <ellipse cx="12.5" cy="14.5" rx="1.8" ry="1.3" fill="#451a03"/>
          <ellipse cx="19.5" cy="14.5" rx="1.8" ry="1.3" fill="#451a03"/>
          <path d="M12.5 19.5 Q16 22 19.5 19.5" fill="none" stroke="#451a03" stroke-width="1.5" stroke-linecap="round"/>`;
      case 'moon':
        return `<path d="M19.5 8 A8.5 8.5 0 1 0 24.5 21.5 A7 7 0 1 1 19.5 8 Z" fill="#fde047" stroke="#78350f" stroke-width="1.2"/>
          <polygon points="21,11 22,13 24,13.3 22.5,14.7 22.8,16.8 21,15.8 19.2,16.8 19.5,14.7 18,13.3 20,13" fill="#fef08a"/>`;
      case 'drop':
        return `<path d="M16 6.5 C16 6.5 9.5 14.5 9.5 19 C9.5 22.6 12.4 25.5 16 25.5 C19.6 25.5 22.5 22.6 22.5 19 C22.5 14.5 16 6.5 16 6.5 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.4"/>
          <path d="M12.8 18.5 C12.8 20.5 14 22 15.5 22.5" fill="none" stroke="#e0f2fe" stroke-width="1.4" stroke-linecap="round"/>`;
      case 'vase':
        return `<path d="M13 8 H19 L18 11 L21.5 15 C22.5 18 21 23 18.5 24.5 H13.5 C11 23 9.5 18 10.5 15 L14 11 Z" fill="#d97706" stroke="#451a03" stroke-width="1.3"/>
          <path d="M11 13 C8.5 13 8.5 17 11 17 M21 13 C23.5 13 23.5 17 21 17" fill="none" stroke="#451a03" stroke-width="1.4"/>`;
      case 'horseshoe':
        return `<path d="M10.5 9 V17.5 A5.5 5.5 0 0 0 21.5 17.5 V9" fill="none" stroke="#e2e8f0" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M10.5 9 V17.5 A5.5 5.5 0 0 0 21.5 17.5 V9" fill="none" stroke="#334155" stroke-width="1.2" stroke-linecap="round"/>`;
      case 'sword':
        return `<path d="M22.5 7.5 L24.5 9.5 L14.5 19.5 L12.5 17.5 Z" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>
          <path d="M10.5 15.5 L16.5 21.5 M12 20 L8.5 23.5" stroke="#b45309" stroke-width="2.4" stroke-linecap="round"/>`;
      case 'tower':
        return `<path d="M10 8 H13 V11 H15 V8 H17 V11 H19 V8 H22 V13 L20.5 14.5 V24.5 H11.5 V14.5 L10 13 Z" fill="#cbd5e1" stroke="#334155" stroke-width="1.3" stroke-linejoin="round"/>
          <rect x="14.5" y="17.5" width="3" height="7" rx="1.5" fill="#475569"/>`;
      case 'book':
        return `<path d="M7.5 10 C10.5 8.5 14 9.5 16 11.5 C18 9.5 21.5 8.5 24.5 10 V22.5 C21.5 21 18 22 16 23.5 C14 22 10.5 21 7.5 22.5 Z" fill="#fef3c7" stroke="#78350f" stroke-width="1.3"/>
          <line x1="16" y1="11.5" x2="16" y2="23.5" stroke="#78350f" stroke-width="1.2"/>
          <path d="M10 13.5 H13.8 M10 16.5 H13.8 M18.2 13.5 H22 M18.2 16.5 H22" stroke="#92400e" stroke-width="1"/>`;
      case 'gear':
        return `<circle cx="16" cy="16" r="5.5" fill="none" stroke="#fef08a" stroke-width="3.2"/>
          <circle cx="16" cy="16" r="5.5" fill="none" stroke="#78350f" stroke-width="1.2"/>
          <path d="M16 7.2 V10 M16 22 V24.8 M7.2 16 H10 M22 16 H24.8 M9.8 9.8 L11.8 11.8 M20.2 20.2 L22.2 22.2 M22.2 9.8 L20.2 11.8 M11.8 20.2 L9.8 22.2" stroke="#fde047" stroke-width="2.6" stroke-linecap="round"/>`;
      case 'pillar':
        return `<rect x="10" y="8" width="12" height="3" rx="1" fill="#f1f5f9" stroke="#334155" stroke-width="1.1"/>
          <rect x="12.5" y="11" width="7" height="11" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>
          <line x1="14.8" y1="11.5" x2="14.8" y2="21.5" stroke="#94a3b8" stroke-width="1"/>
          <line x1="17.2" y1="11.5" x2="17.2" y2="21.5" stroke="#94a3b8" stroke-width="1"/>
          <rect x="10" y="22" width="12" height="3" rx="1" fill="#f1f5f9" stroke="#334155" stroke-width="1.1"/>`;
      case 'sun':
        return `<circle cx="16" cy="16" r="4.8" fill="#fde047" stroke="#92400e" stroke-width="1.2"/>
          <path d="M16 7 V10 M16 22 V25 M7 16 H10 M22 16 H25 M9.6 9.6 L11.8 11.8 M20.2 20.2 L22.4 22.4 M22.4 9.6 L20.2 11.8 M11.8 20.2 L9.6 22.4" stroke="#facc15" stroke-width="2" stroke-linecap="round"/>`;
      case 'capitol':
        return `<polygon points="6.5,14 16,8 25.5,14" fill="#fef3c7" stroke="#78350f" stroke-width="1.3" stroke-linejoin="round"/>
          <path d="M9.5 14 V22 M13.8 14 V22 M18.2 14 V22 M22.5 14 V22" stroke="#f8fafc" stroke-width="2"/>
          <rect x="7.5" y="22" width="17" height="2.6" fill="#e2e8f0" stroke="#475569" stroke-width="1"/>`;
      case 'barrel':
        return `<ellipse cx="16" cy="16" rx="6.5" ry="8.5" fill="#b45309" stroke="#451a03" stroke-width="1.3"/>
          <path d="M10 12.5 H22 M10 19.5 H22" stroke="#cbd5e1" stroke-width="1.8"/>
          <line x1="16" y1="7.8" x2="16" y2="24.2" stroke="#78350f" stroke-width="1"/>`;
      case 'target':
        return `<circle cx="16" cy="16" r="8.5" fill="#fef2f2" stroke="#991b1b" stroke-width="1.4"/>
          <circle cx="16" cy="16" r="5.3" fill="#ef4444"/>
          <circle cx="16" cy="16" r="2.2" fill="#fde047"/>
          <path d="M24 8 L17 15" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'helmet':
        return `<path d="M10 17 C10 11 13 8.5 17 8.5 C21 8.5 23 11.5 23 16 V23 H19 V18.5 H14 V23 H10 Z" fill="#d97706" stroke="#451a03" stroke-width="1.3"/>
          <path d="M13 8.5 C14 5.5 20 5.5 22 9" fill="none" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>`;
      case 'lamp':
        return `<path d="M8 18 H21 C22 18 24 16 24 14.5 C21.5 15 20 14 18 14 H12 C10 14 9 16 8 18 Z" fill="#eab308" stroke="#713f12" stroke-width="1.2"/>
          <path d="M10 21 H21 M13 18 L12 21 M18 18 L19 21" stroke="#713f12" stroke-width="1.4"/>
          <path d="M23.5 14 C23.5 11.5 25 10 25 10 C25 10 26.5 11.5 26.5 14 C26.5 15 25.8 15.6 25 15.6 C24.2 15.6 23.5 15 23.5 14 Z" fill="#fb923c"/>`;
      case 'harp':
        return `<path d="M11 8 V23 H21 C21 17 17 14 17 10 C17 8 13 7 11 8 Z" fill="none" stroke="#facc15" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="13.5" y1="9" x2="13.5" y2="23" stroke="#fef08a" stroke-width="0.9"/>
          <line x1="16" y1="11" x2="16" y2="23" stroke="#fef08a" stroke-width="0.9"/>
          <line x1="18.5" y1="14" x2="18.5" y2="23" stroke="#fef08a" stroke-width="0.9"/>`;
      default:
        return `<circle cx="16" cy="16" r="5" fill="#fde047"/>`;
    }
  }

  function chainSvg(chainKey, size = 20, direction = 'out') {
    const id = nextUid('chn');
    const bg1 = direction === 'in' ? '#1e3a8a' : '#78350f';
    const bg2 = direction === 'in' ? '#0f172a' : '#451a03';
    const rim = '#f59e0b';
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-chain svg-chain-${direction}" aria-hidden="true">
      <defs>
        <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="14.2" fill="url(#${id})" stroke="${rim}" stroke-width="2"/>
      <circle cx="16" cy="16" r="11.6" fill="none" stroke="#fef08a" stroke-width="0.7" opacity="0.6"/>
      ${chainGlyphPath(chainKey)}
    </svg>`;
  }

  function extraTurnSvg(size = 24) {
    const id = nextUid('et');
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-extra-turn" aria-hidden="true">
      <defs>
        <radialGradient id="${id}" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#fef9c3"/>
          <stop offset="100%" stop-color="#d97706"/>
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="14.5" fill="url(#${id})" stroke="#78350f" stroke-width="1.6"/>
      <path d="M10 14 A6.5 6.5 0 0 1 22 14" fill="none" stroke="#78350f" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="22.5,10.5 24,15.5 19,14.5" fill="#78350f"/>
      <path d="M22 18 A6.5 6.5 0 0 1 10 18" fill="none" stroke="#78350f" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="9.5,21.5 8,16.5 13,17.5" fill="#78350f"/>
    </svg>`;
  }

  function cardMiniIconSvg(color, size = 20) {
    const map = {
      brown: ['#8b5a2b', '#4e2d12'],
      gray: ['#94a3b8', '#475569'],
      blue: ['#3b82f6', '#1e40af'],
      yellow: ['#facc15', '#b45309'],
      red: ['#ef4444', '#991b1b'],
      green: ['#22c55e', '#15803d'],
      purple: ['#a855f7', '#581c87'],
    };
    const [c1, c2] = map[color] || ['#cbd5e1', '#64748b'];
    return `<svg viewBox="0 0 24 32" width="${Math.round(size * 0.75)}" height="${size}" class="svg-ico svg-mini-card" aria-hidden="true">
      <rect x="2" y="2" width="20" height="28" rx="3" fill="${c1}" stroke="#fef3c7" stroke-width="1.8"/>
      <rect x="4.5" y="10" width="15" height="17" rx="1.5" fill="${c2}" opacity="0.55"/>
      <rect x="6" y="4.5" width="12" height="3.5" rx="1" fill="#fffbeb" opacity="0.85"/>
    </svg>`;
  }

  function wonderMiniSvg(size = 24) {
    return `<svg viewBox="0 0 32 24" width="${size}" height="${Math.round(size * 0.75)}" class="svg-ico svg-mini-wonder" aria-hidden="true">
      <rect x="1.5" y="2" width="29" height="20" rx="3" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/>
      <polygon points="6,19 16,6 26,19" fill="#d97706" stroke="#78350f" stroke-width="1.2"/>
      <polygon points="16,6 26,19 19,19" fill="#92400e" opacity="0.55"/>
    </svg>`;
  }

  function progressTokenMiniSvg(size = 24) {
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-mini-token" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" fill="#10b981" stroke="#064e3b" stroke-width="1.8"/>
      <circle cx="16" cy="16" r="10" fill="none" stroke="#d1fae5" stroke-width="1.1" stroke-dasharray="2.5 1.8"/>
      <polygon points="16,8.5 18.2,13.5 23.5,14 19.5,17.5 20.6,22.8 16,20 11.4,22.8 12.5,17.5 8.5,14 13.8,13.5" fill="#ecfdf5"/>
    </svg>`;
  }

  function discardBuildSvg(size = 24) {
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-discard-build" aria-hidden="true">
      <rect x="6" y="13" width="14" height="15" rx="2" fill="#64748b" stroke="#1e293b" stroke-width="1.3"/>
      <rect x="11" y="6" width="14" height="17" rx="2" fill="#fef3c7" stroke="#b45309" stroke-width="1.5"/>
      <path d="M18 17 V10 M15 12.5 L18 9.5 L21 12.5" fill="none" stroke="#15803d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  function destroyCardSvg(color, size = 24) {
    const map = { brown: '#8b5a2b', gray: '#64748b' };
    const fill = map[color] || '#64748b';
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-destroy-card" aria-hidden="true">
      <rect x="7" y="4" width="18" height="24" rx="2.5" fill="${fill}" stroke="#fef2f2" stroke-width="1.5"/>
      <path d="M10 9 L22 23 M22 9 L10 23" stroke="#ef4444" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M10 9 L22 23 M22 9 L10 23" stroke="#fee2e2" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;
  }

  function oppLoseCoinsSvg(amount, size = 24) {
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" class="svg-ico svg-lose-coins" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" fill="#991b1b" stroke="#fca5a5" stroke-width="1.5"/>
      <text x="16" y="21" text-anchor="middle" font-family="'Noto Serif KR', Georgia, serif" font-weight="900" font-size="13.5" fill="#fef2f2">-${amount}</text>
    </svg>`;
  }

  function resourcePill(res, count = 1) {
    const m = RESOURCE_META[res];
    if (!m) return '';
    return `<span class="res-pill-svg res-${res}" title="${m.label} ${count}">${resourceSvg(res, 18)}${count > 1 ? `<span class="pill-cnt">×${count}</span>` : ''}</span>`;
  }

  function renderCostPills(cost) {
    if (!cost) return '<span class="cost-free">무료</span>';
    const parts = [];
    if (cost.coins) {
      parts.push(`<span class="coin-pill-svg" title="코인 ${cost.coins}원">${coinSvg(cost.coins, 18)}</span>`);
    }
    for (const res of ['wood', 'clay', 'stone', 'glass', 'papyrus']) {
      if (cost[res]) {
        for (let i = 0; i < cost[res]; i++) {
          parts.push(resourcePill(res, 1));
        }
      }
    }
    return parts.length ? parts.join('') : '<span class="cost-free">무료</span>';
  }

  function scienceBadge(sym, count = 1) {
    const m = SCIENCE_META[sym] || { label: sym };
    return `<span class="sci-badge-svg" title="${m.label}">${scienceSvg(sym, 20)}${count > 1 ? `<small class="sci-cnt">×${count}</small>` : ''}</span>`;
  }

  function chainBadge(chainKey, direction = 'out') {
    const m = CHAIN_META[chainKey] || { label: chainKey };
    const dirLabel = direction === 'in' ? '선행 연쇄' : '후속 연쇄';
    return `<span class="chain-badge-svg chain-${direction}" title="${dirLabel}: ${m.label}">${chainSvg(chainKey, 18, direction)}</span>`;
  }

  SWDuel.Icons = {
    RESOURCE_META,
    SCIENCE_META,
    CHAIN_META,
    resourceSvg,
    coinSvg,
    vpLaurelSvg,
    shieldSvg,
    scienceSvg,
    chainSvg,
    extraTurnSvg,
    cardMiniIconSvg,
    wonderMiniSvg,
    progressTokenMiniSvg,
    discardBuildSvg,
    destroyCardSvg,
    oppLoseCoinsSvg,
    resourcePill,
    renderCostPills,
    scienceBadge,
    chainBadge,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SWDuel.Icons;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
