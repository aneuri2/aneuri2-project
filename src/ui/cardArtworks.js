/**
 * 세븐 원더스 듀얼 (7 Wonders Duel) 카드 & 불가사의 고밀도 벡터(SVG) 아트워크 모듈
 * - 12종 불가사의 파노라마 SVG 일러스트 (1.55 : 1)
 * - 73종 건물 카드(1·2·3시대 및 길드) 고유 테마 SVG 일러스트 (2 : 3.1)
 * - 카드 유형별 상단 거친 석판/양피지 배너(SVG path) 및 카드 뒷면 SVG
 */
(function (root) {
  const SWDuel = (root.SWDuel = root.SWDuel || {});

  let _artSeq = 0;
  function uid(prefix = 'art') {
    _artSeq = (_artSeq + 1) % 1000000;
    return `${prefix}_${_artSeq}`;
  }

  const CARD_PALETTES = {
    brown: { c1: '#7c4a21', c2: '#4d2b11', rim: '#c08b57', tex: '#3a1f0b' },
    gray: { c1: '#86909c', c2: '#505863', rim: '#cbd5e1', tex: '#363c45' },
    blue: { c1: '#2563eb', c2: '#1e3a8a', rim: '#93c5fd', tex: '#172554' },
    yellow: { c1: '#eab308', c2: '#a16207', rim: '#fef08a', tex: '#713f12' },
    red: { c1: '#dc2626', c2: '#7f1d1d', rim: '#fca5a5', tex: '#450a0a' },
    green: { c1: '#16a34a', c2: '#14532d', rim: '#86efac', tex: '#052e16' },
    purple: { c1: '#7c3aed', c2: '#4c1d95', rim: '#d8b4fe', tex: '#2e1065' },
  };

  /**
   * 상단 22% 헤더 배너 SVG (거친 석판/양피지 찢어진 하단 경계선 + 재질 질감)
   */
  function renderHeaderBannerSvg(color) {
    const p = CARD_PALETTES[color] || CARD_PALETTES.brown;
    const id = uid('hdr');
    // 양피지/석판이 찢어진 듯한 거친 하단 경계 path (viewBox 0 0 200 74)
    const tornPath =
      'M0,0 H200 V58 L192,63 L183,57 L173,65 L162,59 L151,64 L141,58 L130,66 L119,59 L108,65 L98,58 L87,66 L76,59 L66,64 L55,58 L44,65 L34,58 L23,64 L13,58 L5,62 L0,57 Z';
    const shadowPath =
      'M0,60 L5,65 L13,61 L23,67 L34,61 L44,68 L55,61 L66,67 L76,62 L87,69 L98,61 L108,68 L119,62 L130,69 L141,61 L151,67 L162,62 L173,68 L183,60 L192,66 L200,61 V66 H0 Z';

    return `<svg viewBox="0 0 200 74" preserveAspectRatio="none" class="card-header-svg" aria-hidden="true">
      <defs>
        <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.c1}"/>
          <stop offset="75%" stop-color="${p.c2}"/>
          <stop offset="100%" stop-color="${p.tex}"/>
        </linearGradient>
        <pattern id="${id}t" width="24" height="12" patternUnits="userSpaceOnUse">
          <path d="M0,4 Q6,2 12,4 T24,4 M0,9 Q8,11 16,9 T24,9" fill="none" stroke="${p.rim}" stroke-width="0.6" opacity="0.18"/>
        </pattern>
      </defs>
      <path d="${shadowPath}" fill="rgba(0,0,0,0.36)"/>
      <path d="${tornPath}" fill="url(#${id}g)"/>
      <path d="${tornPath}" fill="url(#${id}t)"/>
      <path d="${tornPath}" fill="none" stroke="${p.rim}" stroke-width="1.3" opacity="0.72"/>
      <line x1="0" y1="2.5" x2="200" y2="2.5" stroke="#ffffff" stroke-width="1" opacity="0.28"/>
    </svg>`;
  }

  /**
   * 시대별 / 길드 카드 뒷면 SVG (2 : 3.1 비율)
   */
  function renderCardBackSvg(age, isGuild = false) {
    const id = uid('bk');
    const themes = {
      1: { bg1: '#92400e', bg2: '#451a03', ring: '#fbbf24', inner: '#78350f', label: 'I' },
      2: { bg1: '#1d4ed8', bg2: '#0f172a', ring: '#93c5fd', inner: '#1e3a8a', label: 'II' },
      3: { bg1: '#b91c1c', bg2: '#450a0a', ring: '#fca5a5', inner: '#7f1d1d', label: 'III' },
      guild: { bg1: '#6d28d9', bg2: '#2e1065', ring: '#e9d5ff', inner: '#4c1d95', label: 'G' },
    };
    const t = isGuild ? themes.guild : themes[age] || themes[1];
    return `<svg viewBox="0 0 200 310" class="card-back-svg" aria-hidden="true">
      <defs>
        <radialGradient id="${id}bg" cx="50%" cy="46%" r="68%">
          <stop offset="0%" stop-color="${t.bg1}"/>
          <stop offset="100%" stop-color="${t.bg2}"/>
        </radialGradient>
        <pattern id="${id}pat" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M10,0 L20,10 L10,20 L0,10 Z" fill="none" stroke="${t.ring}" stroke-width="0.6" opacity="0.14"/>
        </pattern>
      </defs>
      <rect width="200" height="310" rx="14" fill="url(#${id}bg)"/>
      <rect width="200" height="310" rx="14" fill="url(#${id}pat)"/>
      <rect x="10" y="10" width="180" height="290" rx="10" fill="none" stroke="${t.ring}" stroke-width="2" opacity="0.68"/>
      <rect x="17" y="17" width="166" height="276" rx="7" fill="none" stroke="${t.ring}" stroke-width="0.8" stroke-dasharray="4 3" opacity="0.5"/>
      <g stroke="${t.ring}" stroke-width="1.2" opacity="0.55" fill="none">
        <path d="M100,32 L146,155 L100,278 L54,155 Z"/>
        <circle cx="100" cy="155" r="56"/>
        <circle cx="100" cy="155" r="46" stroke-dasharray="3 3"/>
      </g>
      <circle cx="100" cy="155" r="38" fill="${t.inner}" stroke="${t.ring}" stroke-width="2.5"/>
      <text x="100" y="170" text-anchor="middle" font-family="'Noto Serif KR', Georgia, serif" font-weight="900" font-size="40" fill="#fffbeb" stroke="${t.bg2}" stroke-width="1.5" paint-order="stroke">${t.label}</text>
    </svg>`;
  }

  /* ============================================================
     공통 SVG 풍경/건축 레이어 헬퍼 (다층 아트워크 구성용)
     ============================================================ */
  function skyGrad(id, top, mid, bot) {
    return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${top}"/>
      <stop offset="55%" stop-color="${mid}"/>
      <stop offset="100%" stop-color="${bot}"/>
    </linearGradient>`;
  }

  function sunGlow(id, cx, cy, r, core, halo) {
    return `<defs><radialGradient id="${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${core}" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="${halo}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${halo}" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;
  }

  function cloudBank(color = '#fff7ed', opacity = 0.45, y = 48) {
    return `<g fill="${color}" opacity="${opacity}">
      <ellipse cx="42" cy="${y}" rx="28" ry="8"/>
      <ellipse cx="56" cy="${y - 4}" rx="18" ry="7"/>
      <ellipse cx="152" cy="${y + 8}" rx="32" ry="8"/>
      <ellipse cx="166" cy="${y + 3}" rx="18" ry="6"/>
    </g>`;
  }

  function cypress(x, y, h = 42, color = '#14331d') {
    return `<path d="M${x},${y} C${x - 7},${y - h * 0.25} ${x - 6},${y - h * 0.72} ${x},${y - h} C${x + 6},${y - h * 0.72} ${x + 7},${y - h * 0.25} ${x},${y} Z" fill="${color}"/>`;
  }

  function palmTree(x, y, h = 46, lean = 8, color = '#1c1917') {
    const tx = x + lean;
    const ty = y - h;
    return `<g fill="${color}" stroke="${color}" stroke-linecap="round">
      <path d="M${x},${y} Q${x + lean * 0.3},${y - h * 0.55} ${tx},${ty}" fill="none" stroke-width="3.2"/>
      <path d="M${tx},${ty} Q${tx - 16},${ty - 5} ${tx - 22},${ty + 7} Q${tx - 11},${ty + 1} ${tx},${ty} Z"/>
      <path d="M${tx},${ty} Q${tx - 12},${ty - 14} ${tx - 16},${ty - 4} Z"/>
      <path d="M${tx},${ty} Q${tx + 14},${ty - 12} ${tx + 21},${ty + 2} Q${tx + 10},${ty - 2} ${tx},${ty} Z"/>
      <path d="M${tx},${ty} Q${tx + 16},${ty - 2} ${tx + 20},${ty + 12} Q${tx + 9},${ty + 4} ${tx},${ty} Z"/>
      <path d="M${tx},${ty} Q${tx + 2},${ty - 17} ${tx + 9},${ty - 13} Z"/>
    </g>`;
  }

  function pineTree(x, y, h = 46, color = '#163020') {
    return `<g fill="${color}">
      <rect x="${x - 2}" y="${y - h * 0.22}" width="4" height="${h * 0.24}" fill="#3b2210"/>
      <polygon points="${x},${y - h} ${x - h * 0.28},${y - h * 0.52} ${x + h * 0.28},${y - h * 0.52}"/>
      <polygon points="${x},${y - h * 0.76} ${x - h * 0.36},${y - h * 0.28} ${x + h * 0.36},${y - h * 0.28}"/>
      <polygon points="${x},${y - h * 0.52} ${x - h * 0.42},${y - h * 0.1} ${x + h * 0.42},${y - h * 0.1}"/>
    </g>`;
  }

  function sailboat(x, y, scale = 1, hullColor = '#451a03', sailColor = '#fef3c7') {
    return `<g transform="translate(${x},${y}) scale(${scale})">
      <path d="M-16,0 L16,0 L11,6 H-11 Z" fill="${hullColor}"/>
      <line x1="0" y1="0" x2="0" y2="-22" stroke="${hullColor}" stroke-width="1.5"/>
      <path d="M1,-21 Q13,-12 10,-2 L1,-2 Z" fill="${sailColor}" opacity="0.94"/>
      <path d="M-1,-18 Q-10,-10 -8,-3 L-1,-3 Z" fill="${sailColor}" opacity="0.78"/>
    </g>`;
  }

  function classicalColumns(x, y, count, spacing, w, h, color = '#f1f5f9', shadow = '#cbd5e1') {
    let out = '';
    for (let i = 0; i < count; i++) {
      const cx = x + i * spacing;
      out += `<rect x="${cx}" y="${y}" width="${w}" height="${h}" fill="${color}"/>
        <rect x="${cx + w * 0.62}" y="${y}" width="${w * 0.38}" height="${h}" fill="${shadow}"/>
        <rect x="${cx - 1.5}" y="${y - 2}" width="${w + 3}" height="3" fill="${color}"/>`;
    }
    return out;
  }

  /* ============================================================
     12종 불가사의 파노라마 SVG 일러스트 (viewBox 0 0 310 200)
     ============================================================ */
  const WONDER_ART_BUILDERS = {
    w_pyramids: () => {
      const id = uid('wp');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#1d3557', '#e07a5f', '#f4a261')}
          ${skyGrad(`${id}sand`, '#e9c46a', '#d4a373', '#a6753e')}
          ${skyGrad(`${id}nile`, '#2a6f97', '#468faf', '#e76f51')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${sunGlow(`${id}sun`, 235, 62, 68, '#fff7d6', '#f4a261')}
        ${cloudBank('#fde8c8', 0.35, 42)}
        <!-- 원경 사막 능선 -->
        <path d="M0,126 Q75,112 155,122 T310,118 V150 H0 Z" fill="#c9935b" opacity="0.7"/>
        <!-- 대피라미드 3기 -->
        <polygon points="48,136 105,66 154,136" fill="#d9a05b"/>
        <polygon points="105,66 154,136 116,136" fill="#8f5b28" opacity="0.68"/>
        <polygon points="122,138 192,42 260,138" fill="#f3c677"/>
        <polygon points="192,42 260,138 206,138" fill="#a86d2c" opacity="0.72"/>
        <polygon points="222,140 264,84 304,140" fill="#e6b05c"/>
        <polygon points="264,84 304,140 272,140" fill="#8f5b28" opacity="0.68"/>
        <!-- 황금 사막 & 나일강 -->
        <path d="M0,134 Q120,126 310,138 V200 H0 Z" fill="url(#${id}sand)"/>
        <path d="M0,158 Q135,148 310,164 V200 H0 Z" fill="url(#${id}nile)"/>
        <path d="M180,166 H250 M155,176 H235 M195,186 H268" stroke="#fde68a" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/>
        <!-- 범선 & 야자수 실루엣 -->
        ${sailboat(212, 168, 0.9, '#3b1e08', '#fffbeb')}
        ${sailboat(148, 178, 0.65, '#3b1e08', '#fde68a')}
        <path d="M0,168 Q45,158 88,185 L0,200 Z" fill="#7c4d21"/>
        ${palmTree(52, 188, 58, 12, '#1f1206')}
        ${palmTree(274, 182, 48, -10, '#2a1808')}
      </svg>`;
    },

    w_great_lighthouse: () => {
      const id = uid('wlh');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#0f172a', '#1e3a5f', '#f59e0b')}
          ${skyGrad(`${id}sea`, '#0c4a6e', '#075985', '#164e63')}
          <linearGradient id="${id}beam" x1="0" y1="0" x2="1" y2="0.2">
            <stop offset="0%" stop-color="#fef08a" stop-opacity="0.82"/>
            <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        <circle cx="52" cy="36" r="1.3" fill="#fff"/>
        <circle cx="94" cy="24" r="1.1" fill="#fff"/>
        <circle cx="242" cy="30" r="1.5" fill="#fde68a"/>
        <!-- 빛줄기 -->
        <polygon points="154,36 310,12 310,66" fill="url(#${id}beam)"/>
        <polygon points="154,36 0,18 0,58" fill="url(#${id}beam)" opacity="0.55"/>
        <!-- 바다 -->
        <rect x="0" y="136" width="310" height="64" fill="url(#${id}sea)"/>
        <path d="M0,150 Q45,145 90,150 T180,150 T270,150 T310,150" fill="none" stroke="#7dd3fc" stroke-width="1.2" opacity="0.45"/>
        <!-- 방파제 섬 -->
        <path d="M72,158 L98,136 H212 L242,158 Z" fill="#475569"/>
        <path d="M88,158 L108,142 H202 L222,158 Z" fill="#64748b"/>
        <!-- 알렉산드리아 3단 등대 -->
        <polygon points="122,142 132,84 178,84 188,142" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/>
        <polygon points="155,142 155,84 178,84 188,142" fill="#94a3b8" opacity="0.55"/>
        <polygon points="135,84 140,52 170,52 175,84" fill="#f1f5f9"/>
        <rect x="144" y="34" width="22" height="18" fill="#cbd5e1"/>
        ${classicalColumns(145, 34, 4, 5.5, 2.2, 18, '#f8fafc', '#94a3b8')}
        <!-- 횃불 불꽃 -->
        <circle cx="155" cy="34" r="14" fill="#fde047" opacity="0.45"/>
        <path d="M155,16 C161,24 163,32 155,36 C147,32 149,24 155,16 Z" fill="#fb923c"/>
        <path d="M155,21 C158,26 159,31 155,34 C151,31 152,26 155,21 Z" fill="#fef08a"/>
        <!-- 해안 범선 -->
        ${sailboat(252, 162, 1.05, '#1e293b', '#fef3c7')}
        ${sailboat(64, 172, 0.78, '#1e293b', '#fde68a')}
      </svg>`;
    },

    w_colossus: () => {
      const id = uid('wco');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#1e293b', '#b45309', '#fbbf24')}
          ${skyGrad(`${id}sea`, '#0e7490', '#155e75', '#083344')}
          ${skyGrad(`${id}bronze`, '#f59e0b', '#b45309', '#451a03')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${sunGlow(`${id}sun`, 155, 84, 88, '#fffbeb', '#f59e0b')}
        <!-- 로도스 항구 성벽 -->
        <path d="M0,126 H78 V148 H0 Z M232,126 H310 V148 H232 Z" fill="#78350f"/>
        <rect x="0" y="138" width="310" height="62" fill="url(#${id}sea)"/>
        <!-- 항구 양측 받침대 -->
        <rect x="92" y="128" width="34" height="28" fill="#d6d3d1" stroke="#57534e"/>
        <rect x="184" y="128" width="34" height="28" fill="#d6d3d1" stroke="#57534e"/>
        <!-- 거대 청동상 헬리오스 -->
        <g fill="url(#${id}bronze)" stroke="#451a03" stroke-width="1">
          <path d="M110,128 L138,78 L172,78 L200,128 H182 L155,95 L128,128 Z"/>
          <path d="M134,78 L130,44 L180,44 L176,78 Z"/>
          <path d="M174,48 L202,22 L208,28 L180,58 Z"/>
          <circle cx="155" cy="31" r="11"/>
        </g>
        <!-- 태양 왕관 광채 -->
        <g stroke="#fef08a" stroke-width="1.8" stroke-linecap="round">
          <line x1="155" y1="15" x2="155" y2="7"/>
          <line x1="143" y1="19" x2="136" y2="12"/>
          <line x1="167" y1="19" x2="174" y2="12"/>
          <line x1="138" y1="28" x2="129" y2="26"/>
          <line x1="172" y1="28" x2="181" y2="26"/>
        </g>
        <circle cx="206" cy="21" r="7" fill="#fef08a"/>
        <!-- 지나가는 삼단노선 -->
        ${sailboat(155, 162, 1.15, '#292524', '#fffbeb')}
        ${sailboat(54, 174, 0.72, '#292524', '#fde68a')}
      </svg>`;
    },

    w_hanging_gardens: () => {
      const id = uid('whg');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#312e81', '#be185d', '#fb923c')}
          ${skyGrad(`${id}stone`, '#f5d0a9', '#d4a373', '#9a6b42')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${sunGlow(`${id}sun`, 66, 62, 62, '#fef08a', '#fb923c')}
        <!-- 유프라테스 강 -->
        <rect x="0" y="156" width="310" height="44" fill="#1e40af" opacity="0.72"/>
        <!-- 4단 테라스 지구라트 -->
        <rect x="44" y="130" width="222" height="32" fill="url(#${id}stone)" stroke="#7c2d12" stroke-width="0.9"/>
        <rect x="68" y="98" width="174" height="32" fill="url(#${id}stone)" stroke="#7c2d12" stroke-width="0.9"/>
        <rect x="94" y="66" width="122" height="32" fill="url(#${id}stone)" stroke="#7c2d12" stroke-width="0.9"/>
        <rect x="118" y="38" width="74" height="28" fill="#fde68a" stroke="#7c2d12" stroke-width="0.9"/>
        <!-- 아치 회랑 -->
        <g fill="#451a03" opacity="0.68">
          <path d="M62,162 V144 A7,7 0 0 1 76,144 V162 Z"/>
          <path d="M92,162 V144 A7,7 0 0 1 106,144 V162 Z"/>
          <path d="M122,162 V144 A7,7 0 0 1 136,144 V162 Z"/>
          <path d="M182,162 V144 A7,7 0 0 1 196,144 V162 Z"/>
          <path d="M212,162 V144 A7,7 0 0 1 226,144 V162 Z"/>
          <path d="M84,130 V112 A6,6 0 0 1 96,112 V130 Z"/>
          <path d="M114,130 V112 A6,6 0 0 1 126,112 V130 Z"/>
          <path d="M184,130 V112 A6,6 0 0 1 196,112 V130 Z"/>
        </g>
        <!-- 폭포 -->
        <path d="M148,66 H162 V164 H148 Z" fill="#67e8f9" opacity="0.82"/>
        <path d="M151,66 V164 M159,66 V164" stroke="#ecfeff" stroke-width="1.5"/>
        <!-- 우거진 수풀·덩굴·야자수 -->
        <g fill="#15803d">
          <ellipse cx="72" cy="130" rx="20" ry="9"/><ellipse cx="238" cy="130" rx="22" ry="9"/>
          <ellipse cx="98" cy="98" rx="22" ry="9"/><ellipse cx="212" cy="98" rx="22" ry="9"/>
          <ellipse cx="122" cy="66" rx="18" ry="8"/><ellipse cx="190" cy="66" rx="18" ry="8"/>
          <ellipse cx="155" cy="36" rx="26" ry="9" fill="#22c55e"/>
        </g>
        ${palmTree(106, 98, 28, -5, '#14532d')}
        ${palmTree(205, 98, 30, 6, '#14532d')}
        ${palmTree(155, 38, 26, 4, '#052e16')}
      </svg>`;
    },

    w_great_library: () => {
      const id = uid('wglib');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#1e3a8a', '#3b82f6', '#fde68a')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${cloudBank('#fffbeb', 0.4, 34)}
        <!-- 도서관 본관 대리석 -->
        <rect x="28" y="48" width="254" height="114" fill="#f8fafc" stroke="#94a3b8"/>
        <polygon points="18,52 155,14 292,52" fill="#e2e8f0" stroke="#64748b" stroke-width="1.3"/>
        <polygon points="36,48 155,20 274,48" fill="#cbd5e1"/>
        <!-- 중앙 빛나는 아치 입구 -->
        <path d="M126,162 V102 A29,29 0 0 1 184,102 V162 Z" fill="#fef08a" stroke="#b45309" stroke-width="2"/>
        <path d="M132,162 V106 A23,23 0 0 1 178,106 V162 Z" fill="#78350f" opacity="0.35"/>
        <!-- 서가 실루엣 -->
        <path d="M136,118 H174 M136,132 H174 M136,146 H174" stroke="#92400e" stroke-width="2"/>
        <!-- 이오니아식 열주 -->
        ${classicalColumns(38, 54, 4, 21, 9, 108, '#ffffff', '#cbd5e1')}
        ${classicalColumns(198, 54, 4, 21, 9, 108, '#ffffff', '#cbd5e1')}
        <!-- 계단 -->
        <rect x="20" y="162" width="270" height="9" fill="#e2e8f0" stroke="#94a3b8"/>
        <rect x="12" y="171" width="286" height="10" fill="#cbd5e1" stroke="#94a3b8"/>
        <rect x="0" y="181" width="310" height="19" fill="#94a3b8"/>
        <!-- 학자 실루엣 & 두루마리 -->
        <g fill="#1e293b">
          <circle cx="96" cy="147" r="4"/><path d="M90,162 L94,151 H98 L102,162 Z"/>
          <circle cx="215" cy="149" r="3.8"/><path d="M210,162 L213,153 H217 L220,162 Z"/>
        </g>
        ${cypress(18, 162, 62, '#14532d')}
        ${cypress(292, 162, 62, '#14532d')}
      </svg>`;
    },

    w_appian_way: () => {
      const id = uid('waw');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#3b0764', '#be123c', '#f59e0b')}
          ${skyGrad(`${id}field`, '#65a30d', '#3f6212', '#1a2e05')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${sunGlow(`${id}sun`, 155, 96, 62, '#fef9c3', '#f97316')}
        <!-- 원경 로마 수도교 -->
        <path d="M0,108 H310 V120 H0 Z" fill="#451a03" opacity="0.65"/>
        <g fill="url(#${id}sky)" opacity="0.78">
          <path d="M18,120 V112 A5,5 0 0 1 28,112 V120 Z"/>
          <path d="M38,120 V112 A5,5 0 0 1 48,112 V120 Z"/>
          <path d="M58,120 V112 A5,5 0 0 1 68,112 V120 Z"/>
          <path d="M238,120 V112 A5,5 0 0 1 248,112 V120 Z"/>
          <path d="M258,120 V112 A5,5 0 0 1 268,112 V120 Z"/>
        </g>
        <!-- 구릉 -->
        <path d="M0,118 Q155,104 310,120 V200 H0 Z" fill="url(#${id}field)"/>
        <!-- 원근 로마 포장도로 -->
        <polygon points="146,114 164,114 252,200 58,200" fill="#d6d3d1" stroke="#57534e" stroke-width="1.2"/>
        <path d="M112,150 H198 M92,168 H218 M72,186 H238 M155,114 V200" stroke="#78716c" stroke-width="1.2" opacity="0.55"/>
        <!-- 사이프러스 가로수 -->
        ${cypress(124, 128, 32, '#14331d')}
        ${cypress(186, 128, 32, '#14331d')}
        ${cypress(96, 146, 46, '#0f2917')}
        ${cypress(214, 146, 46, '#0f2917')}
        ${cypress(58, 174, 66, '#071b0d')}
        ${cypress(252, 174, 66, '#071b0d')}
        <!-- 로마 이정표 & 마차 -->
        <rect x="208" y="156" width="11" height="24" rx="2" fill="#e7e5e4" stroke="#44403c"/>
        <circle cx="144" cy="148" r="3" fill="#292524"/>
        <rect x="139" y="151" width="10" height="8" rx="1" fill="#7c2d12"/>
      </svg>`;
    },

    w_circus_maximus: () => {
      const id = uid('wcm');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#1d4ed8', '#60a5fa', '#fef08a')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${cloudBank('#ffffff', 0.5, 32)}
        <!-- 원형 대경기장 외벽 및 관중석 -->
        <path d="M8,124 Q155,66 302,124 V160 H8 Z" fill="#e2e8f0" stroke="#64748b"/>
        <path d="M22,126 Q155,82 288,126" fill="none" stroke="#94a3b8" stroke-width="4"/>
        <path d="M36,134 Q155,96 274,134" fill="none" stroke="#cbd5e1" stroke-width="3"/>
        <!-- 모래 트랙 -->
        <ellipse cx="155" cy="162" rx="146" ry="38" fill="#eab308"/>
        <ellipse cx="155" cy="162" rx="134" ry="30" fill="#fde047" opacity="0.65"/>
        <!-- 중앙 스피나 & 오벨리스크 -->
        <rect x="86" y="154" width="138" height="10" rx="5" fill="#cbd5e1" stroke="#64748b"/>
        <polygon points="150,154 155,82 160,154" fill="#d97706" stroke="#78350f" stroke-width="0.9"/>
        <!-- 질주하는 전차 -->
        <g transform="translate(105,172)">
          <ellipse cx="-8" cy="4" rx="16" ry="4" fill="#b45309" opacity="0.4"/>
          <path d="M-12,0 H4 L0,-10 H-10 Z" fill="#991b1b"/>
          <circle cx="-6" cy="2" r="5" fill="none" stroke="#451a03" stroke-width="1.6"/>
          <path d="M4,-2 Q14,-10 20,-2 L16,4 H4 Z" fill="#f8fafc"/>
        </g>
        <g transform="translate(205,175)">
          <path d="M-10,0 H4 L0,-9 H-8 Z" fill="#1e40af"/>
          <circle cx="-4" cy="2" r="4.5" fill="none" stroke="#451a03" stroke-width="1.5"/>
          <path d="M4,-2 Q12,-9 18,-2 L14,4 H4 Z" fill="#78350f"/>
        </g>
      </svg>`;
    },

    w_mausoleum: () => {
      const id = uid('wmau');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#1e1b4b', '#6d28d9', '#f59e0b')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${sunGlow(`${id}sun`, 245, 58, 58, '#fef3c7', '#f59e0b')}
        <!-- 지면 -->
        <rect x="0" y="164" width="310" height="36" fill="#292524"/>
        <!-- 거대한 흰 대리석 기단 -->
        <rect x="78" y="114" width="154" height="52" fill="#e7e5e4" stroke="#78716c"/>
        <rect x="155" y="114" width="77" height="52" fill="#a8a29e" opacity="0.45"/>
        <!-- 이오니아 열주층 -->
        <rect x="86" y="72" width="138" height="42" fill="#334155"/>
        ${classicalColumns(90, 72, 7, 20, 7, 42, '#fafaf9', '#cbd5e1')}
        <!-- 계단식 피라미드 지붕 -->
        <polygon points="80,72 155,34 230,72" fill="#f5f5f4" stroke="#78716c"/>
        <path d="M96,64 H214 M112,56 H198 M128,48 H182" stroke="#a8a29e" stroke-width="1.5"/>
        <!-- 꼭대기 황금 4두마차 조각상 -->
        <rect x="142" y="24" width="26" height="10" fill="#fbbf24" stroke="#78350f"/>
        <circle cx="155" cy="18" r="5" fill="#fde047"/>
        ${cypress(44, 166, 62, '#0f2917')}
        ${cypress(268, 166, 58, '#0f2917')}
      </svg>`;
    },

    w_piraeus: () => {
      const id = uid('wpir');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#0369a1', '#38bdf8', '#fef3c7')}
          ${skyGrad(`${id}sea`, '#0284c7', '#0369a1', '#0c4a6e')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${sunGlow(`${id}sun`, 245, 58, 55, '#ffffff', '#fde68a')}
        <!-- 아테네 해안 언덕 -->
        <path d="M0,104 Q70,76 145,102 T310,96 V136 H0 Z" fill="#78716c" opacity="0.65"/>
        <!-- 바다 -->
        <rect x="0" y="130" width="310" height="70" fill="url(#${id}sea)"/>
        <!-- 돌 부두 & 창고 회랑 -->
        <path d="M0,118 H195 L220,142 H0 Z" fill="#d6d3d1" stroke="#57534e"/>
        <rect x="24" y="96" width="110" height="24" fill="#fef3c7" stroke="#92400e"/>
        <polygon points="18,96 79,78 140,96" fill="#b45309"/>
        ${classicalColumns(30, 98, 5, 22, 5, 22, '#f8fafc', '#cbd5e1')}
        <!-- 범선 2척 & 화물 암포라 -->
        ${sailboat(248, 152, 1.2, '#451a03', '#fffbeb')}
        ${sailboat(168, 166, 0.9, '#451a03', '#fde68a')}
        <ellipse cx="78" cy="136" rx="5" ry="7" fill="#b45309"/>
        <ellipse cx="90" cy="136" rx="5" ry="7" fill="#9a3412"/>
      </svg>`;
    },

    w_sphinx: () => {
      const id = uid('wsph');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#7c2d12', '#ea580c', '#fde047')}
          ${skyGrad(`${id}sand`, '#f59e0b', '#d97706', '#92400e')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        ${sunGlow(`${id}sun`, 68, 66, 68, '#fffbeb', '#fb923c')}
        <!-- 원경 피라미드 -->
        <polygon points="20,140 82,68 144,140" fill="#b45309" opacity="0.72"/>
        <!-- 사막 바닥 -->
        <path d="M0,136 Q160,126 310,142 V200 H0 Z" fill="url(#${id}sand)"/>
        <!-- 대스핑크스 측면 실루엣 & 음영 -->
        <g fill="#eab308" stroke="#78350f" stroke-width="1.2">
          <!-- 사자 몸통 -->
          <path d="M72,158 L84,116 Q135,104 186,118 L194,158 Z"/>
          <!-- 앞다리 -->
          <rect x="176" y="144" width="66" height="14" rx="4"/>
          <!-- 네메스 두건 및 얼굴 -->
          <path d="M168,118 L174,64 Q194,48 214,66 L218,120 Z" fill="#f59e0b"/>
          <path d="M188,72 L212,72 L215,98 L192,104 Z" fill="#fbbf24"/>
        </g>
        <!-- 조각 줄무늬 -->
        <path d="M90,134 H176 M94,146 H176 M174,80 L188,80 M174,90 L188,90" stroke="#92400e" stroke-width="1.2" opacity="0.55"/>
        ${palmTree(36, 168, 48, 8, '#451a03')}
      </svg>`;
    },

    w_statue_of_zeus: () => {
      const id = uid('wzeus');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}bg`, '#1e1b4b', '#312e81', '#1e293b')}
          <linearGradient id="${id}ray" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stop-color="#fef08a" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="310" height="200" fill="url(#${id}bg)"/>
        <!-- 신전 내부 기둥 -->
        ${classicalColumns(22, 16, 2, 34, 14, 166, '#475569', '#1e293b')}
        ${classicalColumns(236, 16, 2, 34, 14, 166, '#475569', '#1e293b')}
        <!-- 위에서 내려오는 신성한 빛줄기 -->
        <polygon points="118,0 192,0 232,186 78,186" fill="url(#${id}ray)"/>
        <!-- 황금 옥좌 -->
        <rect x="108" y="42" width="94" height="122" rx="6" fill="#78350f" stroke="#f59e0b" stroke-width="2.5"/>
        <!-- 제우스 상아·황금 좌상 -->
        <path d="M120,164 L126,104 H184 L190,164 Z" fill="#f59e0b" stroke="#78350f"/>
        <path d="M134,104 L138,66 H172 L176,104 Z" fill="#fef3c7" stroke="#b45309"/>
        <circle cx="155" cy="52" r="13" fill="#fef3c7" stroke="#b45309"/>
        <!-- 지팡이 & 독수리 -->
        <line x1="112" y1="36" x2="112" y2="164" stroke="#fde047" stroke-width="3"/>
        <circle cx="112" cy="34" r="5" fill="#fde047"/>
        <!-- 향로 불꽃 -->
        <rect x="74" y="152" width="12" height="18" fill="#cbd5e1"/>
        <circle cx="80" cy="147" r="6" fill="#fb923c"/>
        <rect x="224" y="152" width="12" height="18" fill="#cbd5e1"/>
        <circle cx="230" cy="147" r="6" fill="#fb923c"/>
      </svg>`;
    },

    w_temple_of_artemis: () => {
      const id = uid('wta');
      return `<svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" class="wonder-art-svg">
        <defs>
          ${skyGrad(`${id}sky`, '#0f172a', '#1e3a8a', '#f59e0b')}
        </defs>
        <rect width="310" height="200" fill="url(#${id}sky)"/>
        <!-- 초승달 -->
        <path d="M254,28 A14,14 0 1 0 264,50 A11,11 0 1 1 254,28 Z" fill="#fef08a"/>
        <!-- 웅장한 2열 이오니아 신전 -->
        <rect x="44" y="158" width="222" height="24" fill="#cbd5e1" stroke="#64748b"/>
        <rect x="52" y="150" width="206" height="8" fill="#e2e8f0" stroke="#64748b"/>
        <rect x="64" y="64" width="182" height="86" fill="#334155"/>
        ${classicalColumns(66, 64, 8, 24, 9, 86, '#f8fafc', '#94a3b8')}
        <polygon points="48,66 155,24 262,66" fill="#f1f5f9" stroke="#64748b" stroke-width="1.4"/>
        <polygon points="72,62 155,32 238,62" fill="#cbd5e1"/>
        <!-- 성화 횃불 & 숲 -->
        ${cypress(24, 182, 82, '#052e16')}
        ${cypress(286, 182, 82, '#052e16')}
        <circle cx="155" cy="138" r="8" fill="#fb923c" opacity="0.85"/>
        <circle cx="155" cy="138" r="4" fill="#fef08a"/>
      </svg>`;
    },
  };

  function getWonderArtworkSvg(wonderId) {
    const fn = WONDER_ART_BUILDERS[wonderId];
    if (fn) return fn();
    return WONDER_ART_BUILDERS.w_pyramids();
  }

  /* ============================================================
     73종 건물 카드 고유 테마 SVG 일러스트 (viewBox 0 0 200 225)
     - 아래 영역은 CARD_ART_BUILDERS에 모든 카드 ID가 고유하게 매핑됩니다.
     ============================================================ */
  function artWrap(defsHtml, layersHtml) {
    return `<svg viewBox="0 0 200 225" preserveAspectRatio="xMidYMid slice" class="card-art-svg" aria-hidden="true">${defsHtml ? `<defs>${defsHtml}</defs>` : ''}${layersHtml}</svg>`;
  }

  const CARD_ART_BUILDERS = {
    /* ── 1시대 카드 (23종) ── */
    a1_lumber_yard: () => {
      const id = uid('a1ly');
      return artWrap(
        `${skyGrad(`${id}s`, '#7c2d12', '#ea580c', '#fde047')}${skyGrad(`${id}g`, '#3f6212', '#1a2e05', '#0f1c03')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <circle cx="145" cy="78" r="34" fill="#fef08a" opacity="0.55"/>
        <path d="M0,136 Q65,118 130,132 T200,126 V225 H0 Z" fill="#14532d" opacity="0.7"/>
        ${pineTree(26, 152, 68, '#0f2917')}${pineTree(58, 146, 56, '#14331d')}${pineTree(166, 150, 74, '#0f2917')}${pineTree(186, 156, 54, '#0a1f11')}
        <path d="M0,148 Q100,138 200,152 V225 H0 Z" fill="url(#${id}g)"/>
        <!-- 통나무 더미 -->
        <g stroke="#3b1d08" stroke-width="1.2">
          <rect x="24" y="168" width="52" height="14" rx="5" fill="#78350f"/>
          <rect x="28" y="154" width="48" height="14" rx="5" fill="#92400e"/>
          <rect x="34" y="141" width="40" height="13" rx="5" fill="#b45309"/>
          <circle cx="74" cy="175" r="6.5" fill="#f3d2a2"/><circle cx="74" cy="161" r="6.5" fill="#f3d2a2"/><circle cx="72" cy="147.5" r="6" fill="#fde68a"/>
        </g>
        <!-- 도끼를 든 일꾼 실루엣 & 그루터기 -->
        <path d="M126,184 L132,166 H148 L154,184 Z" fill="#78350f"/>
        <ellipse cx="140" cy="166" rx="9" ry="3.5" fill="#f3d2a2"/>
        <g fill="#1c1917">
          <circle cx="108" cy="134" r="6"/>
          <path d="M100,142 L116,142 L118,168 L112,186 H106 L108,168 L101,186 H95 Z"/>
          <path d="M112,146 L136,134" stroke="#1c1917" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M132,126 L142,138 L134,142 Z" fill="#cbd5e1"/>
        </g>`
      );
    },

    a1_logging_camp: () => {
      const id = uid('a1lc');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e3a8a', '#60a5fa', '#fed7aa')}${skyGrad(`${id}w`, '#0284c7', '#0369a1', '#164e63')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <path d="M0,126 L55,86 L108,118 L156,82 L200,116 V155 H0 Z" fill="#475569" opacity="0.65"/>
        ${pineTree(24, 140, 52, '#14532d')}${pineTree(46, 144, 42, '#166534')}${pineTree(178, 142, 58, '#14532d')}
        <!-- 강물 & 뗏목 -->
        <path d="M0,162 Q95,152 200,168 V225 H0 Z" fill="url(#${id}w)"/>
        <path d="M0,136 Q95,126 190,152 L0,166 Z" fill="#3f6212"/>
        <!-- 야영 천막 & 모닥불 연기 -->
        <polygon points="74,148 98,112 122,148" fill="#fef3c7" stroke="#92400e" stroke-width="1.3"/>
        <polygon points="98,112 122,148 106,148" fill="#d97706" opacity="0.5"/>
        <path d="M142,146 C140,132 150,122 145,108" fill="none" stroke="#e2e8f0" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/>
        <circle cx="142" cy="148" r="5" fill="#f97316"/>
        <!-- 강 위 통나무 뗏목 -->
        <rect x="78" y="176" width="64" height="10" rx="3" fill="#78350f" stroke="#451a03"/>
        <rect x="82" y="170" width="56" height="8" rx="3" fill="#b45309" stroke="#451a03"/>`
      );
    },

    a1_clay_pool: () => {
      const id = uid('a1cp');
      return artWrap(
        `${skyGrad(`${id}s`, '#0284c7', '#7dd3fc', '#fef3c7')}${skyGrad(`${id}m`, '#c2410c', '#9a3412', '#7c2d12')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        ${cloudBank('#fff', 0.48, 56)}
        <path d="M0,124 Q68,108 134,122 T200,114 V225 H0 Z" fill="#b45309"/>
        <!-- 침수된 점토 연못 & 단차 제방 -->
        <path d="M0,138 Q95,128 200,140 V225 H0 Z" fill="url(#${id}m)"/>
        <ellipse cx="104" cy="170" rx="76" ry="24" fill="#38bdf8" stroke="#7c2d12" stroke-width="2"/>
        <ellipse cx="104" cy="172" rx="58" ry="14" fill="#7dd3fc" opacity="0.45"/>
        <!-- 갈대 & 점토 바구니 -->
        <path d="M26,174 L22,134 M33,174 L35,138 M174,174 L178,132" stroke="#3f6212" stroke-width="2"/>
        <ellipse cx="22" cy="134" rx="2" ry="5" fill="#78350f"/><ellipse cx="178" cy="132" rx="2" ry="5" fill="#78350f"/>
        <rect x="132" y="144" width="20" height="13" rx="3" fill="#d97706" stroke="#451a03"/>
        <circle cx="142" cy="143" r="6" fill="#ea580c"/>`
      );
    },

    a1_clay_pit: () => {
      const id = uid('a1cpi');
      return artWrap(
        `${skyGrad(`${id}s`, '#b45309', '#f59e0b', '#fef08a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <path d="M0,112 L52,98 L148,102 L200,116 V225 H0 Z" fill="#9a3412"/>
        <!-- 계단식 깊은 구덩이 -->
        <path d="M18,124 H182 L166,148 H34 Z" fill="#c2410c" stroke="#7c2d12"/>
        <path d="M34,148 H166 L148,174 H52 Z" fill="#ea580c" stroke="#7c2d12"/>
        <path d="M52,174 H148 L136,198 H64 Z" fill="#7c2d12"/>
        <!-- 나무 사다리 & 외발 수레 -->
        <path d="M62,118 L52,188 M72,118 L62,188" stroke="#fef3c7" stroke-width="2.4"/>
        <path d="M60,132 H70 M58,148 H68 M56,164 H66 M54,180 H64" stroke="#fde68a" stroke-width="1.8"/>
        <path d="M114,158 H142 L136,170 H118 Z" fill="#78350f"/>
        <circle cx="142" cy="171" r="5" fill="#451a03"/>
        <rect x="86" y="176" width="28" height="14" rx="2" fill="#dc2626" opacity="0.8"/>`
      );
    },

    a1_quarry: () => {
      const id = uid('a1q');
      return artWrap(
        `${skyGrad(`${id}s`, '#0f172a', '#3b82f6', '#bae6fd')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        ${cloudBank('#f8fafc', 0.5, 58)}
        <!-- 깎아지른 석회암 절벽 채석장 -->
        <polygon points="0,78 74,72 98,118 118,124 148,158 200,164 200,225 0,225" fill="#94a3b8" stroke="#475569" stroke-width="1.4"/>
        <polygon points="0,118 98,118 118,152 0,152" fill="#cbd5e1"/>
        <polygon points="0,152 132,152 152,186 0,186" fill="#64748b"/>
        <!-- 절단된 석재 블록들 -->
        <rect x="116" y="162" width="32" height="20" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>
        <rect x="150" y="168" width="28" height="16" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>
        <!-- 목재 크레인 & 석공 -->
        <path d="M78,152 L78,94 L128,110" fill="none" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="126" y1="110" x2="126" y2="146" stroke="#fde68a" stroke-width="1.2"/>
        <rect x="118" y="144" width="16" height="12" fill="#e2e8f0" stroke="#334155"/>
        <circle cx="96" cy="140" r="4.5" fill="#1e293b"/>
        <path d="M90,158 L93,145 H99 L102,158 Z" fill="#1e293b"/>`
      );
    },

    a1_stone_pit: () => {
      const id = uid('a1sp');
      return artWrap(
        `${skyGrad(`${id}s`, '#334155', '#64748b', '#fde68a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 움푹 파인 화강암 구덩이 -->
        <polygon points="0,104 200,104 200,225 0,225" fill="#475569"/>
        <polygon points="18,114 182,114 162,154 38,154" fill="#64748b" stroke="#1e293b"/>
        <polygon points="38,154 162,154 146,192 54,192" fill="#94a3b8" stroke="#1e293b"/>
        <!-- 도르래 삼각대 & 인양 중인 돌 -->
        <path d="M74,154 L100,92 L126,154" fill="none" stroke="#92400e" stroke-width="3.5"/>
        <circle cx="100" cy="96" r="5" fill="#d97706"/>
        <line x1="100" y1="101" x2="100" y2="152" stroke="#f8fafc" stroke-width="1.3"/>
        <rect x="86" y="150" width="28" height="20" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.4"/>`
      );
    },

    a1_glassworks: () => {
      const id = uid('a1gw');
      return artWrap(
        `${skyGrad(`${id}b`, '#1e293b', '#334155', '#0f172a')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 벽돌 유리 가마 -->
        <path d="M22,188 V116 A46,46 0 0 1 114,116 V188 Z" fill="#9a3412" stroke="#451a03" stroke-width="2"/>
        <path d="M44,174 V140 A24,24 0 0 1 92,140 V174 Z" fill="#f97316"/>
        <path d="M52,174 V146 A16,16 0 0 1 84,146 V174 Z" fill="#fef08a"/>
        <!-- 취관과 달궈진 유리구슬 -->
        <line x1="72" y1="152" x2="146" y2="128" stroke="#cbd5e1" stroke-width="2.4"/>
        <circle cx="72" cy="152" r="8" fill="#fbbf24" stroke="#f97316" stroke-width="1.5"/>
        <!-- 선반 위 완성된 유리병들 -->
        <rect x="122" y="96" width="64" height="5" fill="#78350f"/>
        <path d="M132,96 L134,82 H140 L142,96 Z" fill="#38bdf8" stroke="#e0f2fe"/>
        <circle cx="158" cy="88" r="7" fill="#22d3ee" stroke="#e0f2fe"/>
        <path d="M170,96 L172,78 H178 L180,96 Z" fill="#7dd3fc" stroke="#e0f2fe"/>
        <!-- 장인 실루엣 -->
        <circle cx="152" cy="116" r="6" fill="#0f172a"/><path d="M142,124 H162 L166,184 H138 Z" fill="#0f172a"/>`
      );
    },

    a1_press: () => {
      const id = uid('a1pr');
      return artWrap(
        `${skyGrad(`${id}s`, '#0369a1', '#38bdf8', '#fde68a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 나일 강가 갈대밭 & 작업장 -->
        <rect x="0" y="132" width="200" height="93" fill="#d97706"/>
        <rect x="0" y="142" width="76" height="44" fill="#0284c7"/>
        <path d="M14,166 L10,118 M24,166 L26,120 M34,166 L32,124" stroke="#15803d" stroke-width="2.2"/>
        <!-- 목재 나사 압착기 -->
        <rect x="64" y="156" width="84" height="16" fill="#78350f" stroke="#451a03"/>
        <rect x="74" y="96" width="8" height="60" fill="#92400e"/>
        <rect x="130" y="96" width="8" height="60" fill="#92400e"/>
        <rect x="68" y="90" width="76" height="10" fill="#78350f"/>
        <rect x="102" y="76" width="8" height="58" fill="#d97706"/>
        <rect x="82" y="78" width="48" height="5" rx="2" fill="#451a03"/>
        <!-- 눌린 파피루스 시트 -->
        <rect x="86" y="136" width="40" height="18" fill="#fef3c7" stroke="#b45309"/>
        <path d="M90,141 H122 M90,147 H122" stroke="#d97706" stroke-width="1"/>`
      );
    },

    a1_theater: () => {
      const id = uid('a1th');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e3a8a', '#60a5fa', '#fed7aa')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        ${cypress(24, 134, 48, '#14532d')}${cypress(176, 134, 48, '#14532d')}
        <!-- 반원형 석조 야외 극장 객석 -->
        <path d="M12,118 Q100,174 188,118 L188,188 L12,188 Z" fill="#e2e8f0" stroke="#64748b"/>
        <path d="M22,126 Q100,172 178,126" fill="none" stroke="#94a3b8" stroke-width="3"/>
        <path d="M34,136 Q100,174 166,136" fill="none" stroke="#94a3b8" stroke-width="3"/>
        <path d="M46,148 Q100,176 154,148" fill="none" stroke="#cbd5e1" stroke-width="3"/>
        <!-- 무대 & 대리석 기둥 -->
        <ellipse cx="100" cy="176" rx="46" ry="14" fill="#fde68a" stroke="#b45309"/>
        ${classicalColumns(56, 86, 4, 26, 7, 36, '#f8fafc', '#94a3b8')}
        <rect x="50" y="80" width="100" height="7" fill="#cbd5e1"/>`
      );
    },

    a1_altar: () => {
      const id = uid('a1al');
      return artWrap(
        `${skyGrad(`${id}s`, '#0f172a', '#1e3a8a', '#f59e0b')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <circle cx="44" cy="74" r="1.4" fill="#fff"/><circle cx="160" cy="68" r="1.4" fill="#fff"/>
        <path d="M0,162 Q100,144 200,162 V225 H0 Z" fill="#1e293b"/>
        ${cypress(30, 164, 72, '#052e16')}${cypress(170, 164, 72, '#052e16')}
        <!-- 신성한 석조 제단 & 계단 -->
        <rect x="52" y="162" width="96" height="12" fill="#cbd5e1" stroke="#475569"/>
        <rect x="64" y="150" width="72" height="12" fill="#e2e8f0" stroke="#475569"/>
        <rect x="74" y="114" width="52" height="36" fill="#f8fafc" stroke="#64748b"/>
        <rect x="68" y="108" width="64" height="7" fill="#e2e8f0" stroke="#475569"/>
        <!-- 타오르는 제단 성화 -->
        <circle cx="100" cy="96" r="16" fill="#fbbf24" opacity="0.38"/>
        <path d="M100,76 C108,88 110,98 100,106 C90,98 92,88 100,76 Z" fill="#f97316"/>
        <path d="M100,84 C104,92 105,98 100,104 C95,98 96,92 100,84 Z" fill="#fef08a"/>`
      );
    },

    a1_baths: () => {
      const id = uid('a1ba');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e3a8a', '#38bdf8', '#e0f2fe')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 아치형 로마 목욕탕 회랑 -->
        <rect x="14" y="76" width="172" height="90" fill="#f1f5f9" stroke="#64748b"/>
        <g fill="#38bdf8" opacity="0.65">
          <path d="M28,154 V110 A16,16 0 0 1 60,110 V154 Z"/>
          <path d="M84,154 V110 A16,16 0 0 1 116,110 V154 Z"/>
          <path d="M140,154 V110 A16,16 0 0 1 172,110 V154 Z"/>
        </g>
        <!-- 청록빛 온천 수조 & 수증기 -->
        <rect x="14" y="154" width="172" height="44" fill="#06b6d4" stroke="#0e7490" stroke-width="2"/>
        <path d="M24,168 H80 M112,174 H174 M52,184 H138" stroke="#ecfeff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
        <path d="M48,152 Q56,138 48,126 M100,152 Q108,136 100,122 M152,152 Q144,138 152,126" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.55" stroke-linecap="round"/>`
      );
    },

    a1_tavern: () => {
      const id = uid('a1ta');
      return artWrap(
        `${skyGrad(`${id}b`, '#451a03', '#78350f', '#292524')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 아치형 선술집 창 & 등불 광채 -->
        <circle cx="100" cy="96" r="42" fill="#fbbf24" opacity="0.28"/>
        <path d="M68,138 V92 A32,32 0 0 1 132,92 V138 Z" fill="#fef3c7" opacity="0.22" stroke="#d97706" stroke-width="2"/>
        <!-- 오크통 & 와인 암포라 -->
        <ellipse cx="46" cy="158" rx="18" ry="24" fill="#b45309" stroke="#451a03" stroke-width="1.5"/>
        <path d="M29,148 H63 M29,168 H63" stroke="#94a3b8" stroke-width="2.4"/>
        <ellipse cx="154" cy="160" rx="16" ry="22" fill="#92400e" stroke="#451a03" stroke-width="1.5"/>
        <!-- 나무 카운터 & 잔 -->
        <rect x="16" y="172" width="168" height="24" fill="#78350f" stroke="#451a03"/>
        <path d="M84,172 L88,154 H98 L102,172 Z" fill="#eab308" stroke="#451a03"/>
        <path d="M112,172 L114,158 H122 L124,172 Z" fill="#f59e0b" stroke="#451a03"/>`
      );
    },

    a1_stone_reserve: () => {
      const id = uid('a1sr');
      return artWrap(
        `${skyGrad(`${id}s`, '#b45309', '#fbbf24', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 비축 창고 지붕 & 돌담 -->
        <rect x="16" y="106" width="168" height="82" fill="#e7e5e4" stroke="#57534e"/>
        <polygon points="8,108 100,66 192,108" fill="#b45309" stroke="#78350f"/>
        <!-- 적재된 석재 파렛트 -->
        <g fill="#cbd5e1" stroke="#475569" stroke-width="1.2">
          <rect x="28" y="156" width="34" height="18"/><rect x="64" y="156" width="34" height="18"/>
          <rect x="44" y="138" width="34" height="18"/><rect x="108" y="156" width="36" height="18"/>
          <rect x="116" y="138" width="28" height="18"/>
        </g>
        <rect x="150" y="142" width="22" height="32" fill="#d97706" stroke="#78350f"/>`
      );
    },

    a1_clay_reserve: () => {
      const id = uid('a1cr');
      return artWrap(
        `${skyGrad(`${id}s`, '#9a3412', '#f59e0b', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="22" y="102" width="156" height="86" fill="#78350f" stroke="#451a03"/>
        <polygon points="14,104 100,68 186,104" fill="#c2410c" stroke="#7c2d12"/>
        <!-- 쌓인 붉은 벽돌 & 도자기 항아리 -->
        <g fill="#ea580c" stroke="#7c2d12" stroke-width="1">
          <rect x="32" y="160" width="22" height="12"/><rect x="56" y="160" width="22" height="12"/>
          <rect x="44" y="148" width="22" height="12"/><rect x="32" y="136" width="22" height="12"/>
          <rect x="56" y="136" width="22" height="12"/>
        </g>
        <ellipse cx="128" cy="158" rx="14" ry="18" fill="#d97706" stroke="#7c2d12"/>
        <ellipse cx="156" cy="162" rx="12" ry="14" fill="#c2410c" stroke="#7c2d12"/>`
      );
    },

    a1_wood_reserve: () => {
      const id = uid('a1wr');
      return artWrap(
        `${skyGrad(`${id}s`, '#a16207', '#facc15', '#fef9c3')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 목재 저장고 지붕 & 기둥 -->
        <polygon points="14,98 100,64 186,98" fill="#92400e" stroke="#451a03"/>
        <rect x="26" y="98" width="10" height="86" fill="#78350f"/>
        <rect x="164" y="98" width="10" height="86" fill="#78350f"/>
        <rect x="0" y="182" width="200" height="43" fill="#b45309"/>
        <!-- 층층이 쌓인 판재와 각목 -->
        <g fill="#d97706" stroke="#451a03" stroke-width="1.1">
          <rect x="42" y="164" width="116" height="10"/><rect x="46" y="152" width="108" height="10"/>
          <rect x="52" y="140" width="96" height="10"/><rect x="58" y="128" width="84" height="10"/>
        </g>
        <circle cx="52" cy="169" r="3" fill="#fde68a"/><circle cx="62" cy="169" r="3" fill="#fde68a"/>`
      );
    },

    a1_guard_tower: () => {
      const id = uid('a1gt');
      return artWrap(
        `${skyGrad(`${id}s`, '#7f1d1d', '#dc2626', '#fbbf24')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <path d="M0,164 Q85,142 200,158 V225 H0 Z" fill="#292524"/>
        <!-- 언덕 위 높은 목조·석조 망루 -->
        <rect x="76" y="84" width="48" height="90" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>
        <polygon points="68,86 100,64 132,86" fill="#78350f" stroke="#451a03"/>
        <rect x="70" y="84" width="60" height="10" fill="#92400e"/>
        <rect x="92" y="106" width="16" height="22" rx="8" fill="#1e293b"/>
        <!-- 경비병 & 횃불 -->
        <line x1="120" y1="54" x2="120" y2="84" stroke="#f8fafc" stroke-width="2"/>
        <circle cx="136" cy="78" r="6" fill="#fb923c"/>
        <circle cx="136" cy="78" r="3" fill="#fef08a"/>`
      );
    },

    a1_stable: () => {
      const id = uid('a1st');
      return artWrap(
        `${skyGrad(`${id}s`, '#991b1b', '#ef4444', '#fed7aa')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="0" y="156" width="200" height="69" fill="#65a30d"/>
        <!-- 목조 마구간 & 초가지붕 -->
        <rect x="22" y="104" width="112" height="64" fill="#78350f" stroke="#451a03"/>
        <polygon points="14,106 78,72 142,106" fill="#d97706" stroke="#78350f"/>
        <rect x="44" y="122" width="32" height="46" fill="#292524"/>
        <!-- 달리는 군마 실루엣 -->
        <g fill="#1c1917" transform="translate(132,146)">
          <ellipse cx="0" cy="0" rx="18" ry="10"/>
          <path d="M12,-4 L22,-22 L30,-16 L20,-2 Z"/>
          <path d="M-14,6 L-20,24 M-6,8 L-4,24 M10,8 L16,24 M14,6 L24,20" stroke="#1c1917" stroke-width="3.5" stroke-linecap="round"/>
        </g>`
      );
    },

    a1_garrison: () => {
      const id = uid('a1ga');
      return artWrap(
        `${skyGrad(`${id}s`, '#450a0a', '#b91c1c', '#fca5a5')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 성문 수비대 요새 -->
        <rect x="18" y="96" width="164" height="92" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>
        <path d="M22,96 V82 H42 V96 H62 V82 H82 V96 H118 V82 H138 V96 H158 V82 H178 V96" fill="#cbd5e1" stroke="#334155"/>
        <path d="M76,188 V136 A24,24 0 0 1 124,136 V188 Z" fill="#1e293b"/>
        <!-- 정렬된 창과 붉은 군기 -->
        <line x1="44" y1="62" x2="44" y2="96" stroke="#451a03" stroke-width="2"/>
        <polygon points="44,62 66,69 44,76" fill="#dc2626"/>
        <line x1="156" y1="62" x2="156" y2="96" stroke="#451a03" stroke-width="2"/>
        <polygon points="156,62 178,69 156,76" fill="#dc2626"/>
        <circle cx="52" cy="154" r="11" fill="#dc2626" stroke="#fde047" stroke-width="2"/>
        <circle cx="148" cy="154" r="11" fill="#dc2626" stroke="#fde047" stroke-width="2"/>`
      );
    },

    a1_palisade: () => {
      const id = uid('a1pa');
      return artWrap(
        `${skyGrad(`${id}s`, '#7f1d1d', '#ea580c', '#fde047')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="0" y="162" width="200" height="63" fill="#451a03"/>
        <!-- 뾰족한 통나무 방책 울타리 -->
        ${Array.from({ length: 13 }, (_, i) => {
          const x = 10 + i * 14.5;
          return `<path d="M${x},176 V98 L${x + 6.5},82 L${x + 13},98 V176 Z" fill="${i % 2 === 0 ? '#78350f' : '#92400e'}" stroke="#3b1a06"/>`;
        }).join('')}
        <rect x="8" y="124" width="184" height="9" fill="#5c2808" stroke="#3b1a06"/>
        <rect x="8" y="152" width="184" height="9" fill="#5c2808" stroke="#3b1a06"/>
        <circle cx="100" cy="86" r="8" fill="#fb923c" opacity="0.8"/>`
      );
    },

    a1_workshop: () => {
      const id = uid('a1ws');
      return artWrap(
        `${skyGrad(`${id}b`, '#064e3b', '#15803d', '#052e16')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 작업장 창문 빛줄기 -->
        <rect x="118" y="70" width="54" height="58" rx="4" fill="#fef08a" opacity="0.75" stroke="#78350f" stroke-width="3"/>
        <!-- 목재 작업대 & 측량추/컴퍼스 -->
        <rect x="18" y="148" width="164" height="36" fill="#78350f" stroke="#451a03"/>
        <path d="M52,148 L74,98 L96,148" fill="none" stroke="#fef3c7" stroke-width="3.5" stroke-linejoin="round"/>
        <line x1="74" y1="98" x2="74" y2="142" stroke="#f59e0b" stroke-width="1.6"/>
        <polygon points="74,148 70,140 78,140" fill="#f59e0b"/>
        <!-- 두루마리 도면 -->
        <rect x="108" y="138" width="56" height="12" rx="3" fill="#fef3c7" stroke="#b45309"/>`
      );
    },

    a1_apothecary: () => {
      const id = uid('a1ap');
      return artWrap(
        `${skyGrad(`${id}b`, '#052e16', '#166534', '#064e3b')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 약초 선반과 유리 약병들 -->
        <rect x="24" y="106" width="152" height="7" fill="#78350f"/>
        <rect x="34" y="76" width="18" height="30" rx="5" fill="#38bdf8" stroke="#e0f2fe"/>
        <circle cx="74" cy="92" r="12" fill="#4ade80" stroke="#dcfce7"/>
        <rect x="104" y="74" width="16" height="32" rx="4" fill="#fbbf24" stroke="#fef3c7"/>
        <circle cx="146" cy="92" r="12" fill="#c084fc" stroke="#f3e8ff"/>
        <!-- 약제상 테이블 위 절구 -->
        <rect x="16" y="160" width="168" height="28" fill="#92400e" stroke="#451a03"/>
        <path d="M74,140 H116 C116,158 106,164 95,164 C84,164 74,158 74,140 Z" fill="#cbd5e1" stroke="#475569"/>
        <line x1="102" y1="142" x2="122" y2="118" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>`
      );
    },

    a1_scriptorium: () => {
      const id = uid('a1sc');
      return artWrap(
        `${skyGrad(`${id}b`, '#14532d', '#166534', '#052e16')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <circle cx="138" cy="108" r="36" fill="#fef08a" opacity="0.28"/>
        <!-- 경사진 필사 책상 & 펼쳐진 두루마리 -->
        <polygon points="28,156 156,136 168,176 40,192" fill="#78350f" stroke="#451a03"/>
        <polygon points="48,144 134,132 142,164 56,174" fill="#fef3c7" stroke="#b45309"/>
        <path d="M62,148 L124,140 M64,156 L126,148 M66,164 L118,158" stroke="#78350f" stroke-width="1.4"/>
        <!-- 촛불 & 깃펜 -->
        <rect x="142" y="114" width="10" height="24" fill="#fffbeb"/>
        <ellipse cx="147" cy="108" rx="4" ry="7" fill="#fbbf24"/>
        <path d="M116,146 L142,96" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>`
      );
    },

    a1_pharmacist: () => {
      const id = uid('a1ph');
      return artWrap(
        `${skyGrad(`${id}b`, '#064e3b', '#047857', '#022c22')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 연금술 증류기와 플라스크 -->
        <rect x="18" y="158" width="164" height="28" fill="#451a03"/>
        <circle cx="72" cy="134" r="22" fill="#34d399" stroke="#d1fae5" stroke-width="1.8" opacity="0.88"/>
        <rect x="66" y="98" width="12" height="18" fill="#a7f3d0"/>
        <path d="M72,98 Q112,78 136,120" fill="none" stroke="#a7f3d0" stroke-width="4" stroke-linecap="round"/>
        <circle cx="140" cy="138" r="18" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.6" opacity="0.88"/>
        <circle cx="72" cy="160" r="10" fill="#f97316"/>`
      );
    },

    /* ── 2시대 카드 (23종) ── */
    a2_sawmill: () => {
      const id = uid('a2sm');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e3a8a', '#38bdf8', '#fde68a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        ${pineTree(24, 136, 48, '#14532d')}${pineTree(178, 138, 52, '#14532d')}
        <!-- 물레방아 제재소 건물 & 개울 -->
        <rect x="34" y="96" width="96" height="72" fill="#78350f" stroke="#451a03"/>
        <polygon points="24,98 82,66 140,98" fill="#b45309" stroke="#451a03"/>
        <rect x="0" y="164" width="200" height="61" fill="#0284c7"/>
        <!-- 거대한 물레방아 -->
        <circle cx="144" cy="144" r="28" fill="none" stroke="#451a03" stroke-width="5"/>
        <circle cx="144" cy="144" r="22" fill="none" stroke="#d97706" stroke-width="2"/>
        <path d="M144,116 V172 M116,144 H172 M124,124 L164,164 M164,124 L124,164" stroke="#78350f" stroke-width="2.6"/>
        <!-- 켜낸 목재 판재 더미 -->
        <rect x="44" y="142" width="58" height="10" fill="#f3d2a2" stroke="#78350f"/>
        <rect x="48" y="132" width="50" height="10" fill="#fde68a" stroke="#78350f"/>`
      );
    },

    a2_brickyard: () => {
      const id = uid('a2by');
      return artWrap(
        `${skyGrad(`${id}s`, '#7c2d12', '#ea580c', '#fed7aa')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 쌍둥이 벽돌 가마 굴뚝 & 연기 -->
        <path d="M96,92 C92,74 108,66 102,48" fill="none" stroke="#e2e8f0" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
        <path d="M146,92 C142,74 158,66 152,48" fill="none" stroke="#e2e8f0" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
        <path d="M34,174 V118 A36,36 0 0 1 106,118 V174 Z" fill="#9a3412" stroke="#451a03"/>
        <path d="M98,174 V124 A32,32 0 0 1 162,124 V174 Z" fill="#c2410c" stroke="#451a03"/>
        <path d="M56,174 V146 A14,14 0 0 1 84,146 V174 Z" fill="#fb923c"/>
        <rect x="0" y="172" width="200" height="53" fill="#7c2d12"/>
        <!-- 정갈한 적벽돌 더미 -->
        <g fill="#ea580c" stroke="#451a03" stroke-width="0.9">
          <rect x="116" y="158" width="22" height="11"/><rect x="140" y="158" width="22" height="11"/>
          <rect x="128" y="147" width="22" height="11"/><rect x="152" y="147" width="22" height="11"/>
        </g>`
      );
    },

    a2_shelf_quarry: () => {
      const id = uid('a2sq');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e293b', '#475569', '#bae6fd')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 웅장한 다단 대리석 협곡 채석장 -->
        <polygon points="0,78 96,78 122,118 0,118" fill="#cbd5e1" stroke="#475569"/>
        <polygon points="0,118 142,118 168,154 0,154" fill="#94a3b8" stroke="#475569"/>
        <polygon points="0,154 186,154 200,192 0,192" fill="#64748b" stroke="#334155"/>
        <!-- 대형 디딤바퀴 기중기 -->
        <circle cx="136" cy="112" r="20" fill="none" stroke="#78350f" stroke-width="3.5"/>
        <path d="M136,92 V132 M116,112 H156 M96,154 L136,84 L172,118" fill="none" stroke="#92400e" stroke-width="2.5"/>
        <rect x="158" y="142" width="26" height="18" fill="#f1f5f9" stroke="#334155"/>`
      );
    },

    a2_glassblower: () => {
      const id = uid('a2gb');
      return artWrap(
        `${skyGrad(`${id}b`, '#0f172a', '#1e293b', '#092c42')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 이중 아치 가마 홀 -->
        <path d="M24,182 V100 A36,36 0 0 1 96,100 V182 Z" fill="#475569"/>
        <path d="M36,182 V112 A24,24 0 0 1 84,112 V182 Z" fill="#f97316"/>
        <path d="M44,182 V124 A16,16 0 0 1 76,124 V182 Z" fill="#fef08a"/>
        <!-- 블로우파이프 끝의 푸른빛 유리 화병 -->
        <line x1="60" y1="138" x2="144" y2="108" stroke="#e2e8f0" stroke-width="2.8"/>
        <path d="M116,118 C116,104 134,100 140,114 C146,128 132,142 120,136 C114,132 114,124 116,118 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
        <rect x="108" y="162" width="72" height="22" fill="#334155"/>
        <circle cx="134" cy="152" r="9" fill="#22d3ee" stroke="#e0f2fe"/>
        <circle cx="158" cy="152" r="9" fill="#0ea5e9" stroke="#e0f2fe"/>`
      );
    },

    a2_drying_room: () => {
      const id = uid('a2dr');
      return artWrap(
        `${skyGrad(`${id}s`, '#0284c7', '#7dd3fc', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 햇빛 드는 파피루스 건조 회랑 -->
        <rect x="16" y="76" width="168" height="106" fill="#fef3c7" opacity="0.28"/>
        ${classicalColumns(22, 74, 4, 48, 8, 108, '#e2e8f0', '#94a3b8')}
        <rect x="16" y="178" width="168" height="14" fill="#cbd5e1"/>
        <!-- 목재 틀에 널린 반투명 파피루스 시트 -->
        <line x1="28" y1="100" x2="172" y2="100" stroke="#78350f" stroke-width="2.5"/>
        <rect x="38" y="102" width="34" height="48" fill="#fef9c3" stroke="#d97706" stroke-width="1.3"/>
        <rect x="82" y="102" width="34" height="48" fill="#fde68a" stroke="#d97706" stroke-width="1.3"/>
        <rect x="126" y="102" width="34" height="48" fill="#fef3c7" stroke="#d97706" stroke-width="1.3"/>`
      );
    },

    a2_courthouse: () => {
      const id = uid('a2ch');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e3a8a', '#3b82f6', '#dbeafe')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 고전 바실리카 법원 대리석 파사드 -->
        <rect x="26" y="92" width="148" height="76" fill="#f8fafc" stroke="#64748b"/>
        <polygon points="18,94 100,58 182,94" fill="#e2e8f0" stroke="#475569" stroke-width="1.3"/>
        <!-- 박공 중앙 정의의 저울 -->
        <line x1="88" y1="80" x2="112" y2="80" stroke="#b45309" stroke-width="2"/>
        <circle cx="100" cy="76" r="2.5" fill="#d97706"/>
        ${classicalColumns(34, 96, 5, 31, 8, 72, '#ffffff', '#cbd5e1')}
        <rect x="18" y="168" width="164" height="10" fill="#cbd5e1"/>
        <rect x="10" y="178" width="180" height="12" fill="#94a3b8"/>`
      );
    },

    a2_statue: () => {
      const id = uid('a2st');
      return artWrap(
        `${skyGrad(`${id}s`, '#1d4ed8', '#60a5fa', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        ${cypress(30, 178, 72, '#14532d')}${cypress(170, 178, 72, '#14532d')}
        <!-- 광장 위 대리석 좌대와 청동·대리석 영웅 조각상 -->
        <rect x="64" y="140" width="72" height="44" fill="#e2e8f0" stroke="#64748b"/>
        <rect x="56" y="176" width="88" height="12" fill="#cbd5e1" stroke="#475569"/>
        <path d="M84,140 L88,104 H112 L116,140 Z" fill="#f59e0b" stroke="#78350f"/>
        <path d="M84,104 L100,82 L116,104 Z" fill="#fbbf24" stroke="#78350f"/>
        <circle cx="100" cy="74" r="9" fill="#fde047" stroke="#78350f"/>
        <line x1="116" y1="100" x2="128" y2="76" stroke="#fde047" stroke-width="3.5" stroke-linecap="round"/>`
      );
    },

    a2_temple: () => {
      const id = uid('a2te');
      return artWrap(
        `${skyGrad(`${id}s`, '#312e81', '#be185d', '#fbbf24')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <circle cx="152" cy="78" r="28" fill="#fef08a" opacity="0.5"/>
        <!-- 언덕 위 6주식 도리아 신전 -->
        <path d="M0,168 Q100,148 200,168 V225 H0 Z" fill="#3f6212"/>
        <rect x="30" y="96" width="140" height="68" fill="#334155"/>
        ${classicalColumns(34, 96, 6, 24, 8, 68, '#fafaf9', '#cbd5e1')}
        <polygon points="22,96 100,62 178,96" fill="#f8fafc" stroke="#64748b" stroke-width="1.3"/>
        <rect x="24" y="164" width="152" height="8" fill="#e2e8f0"/>`
      );
    },

    a2_aqueduct: () => {
      const id = uid('a2aq');
      return artWrap(
        `${skyGrad(`${id}s`, '#0284c7', '#7dd3fc', '#fef08a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <path d="M0,152 Q70,126 140,148 T200,138 V225 H0 Z" fill="#3f6212"/>
        <!-- 계곡을 가로지르는 2층 로마 수도교 -->
        <rect x="0" y="84" width="200" height="12" fill="#e7e5e4" stroke="#57534e"/>
        <rect x="0" y="82" width="200" height="4" fill="#38bdf8"/>
        <path d="M0,96 H200 V132 H0 Z" fill="#d6d3d1"/>
        <path d="M0,132 H200 V184 H0 Z" fill="#a8a29e"/>
        <g fill="url(#${id}s)">
          <path d="M16,132 V112 A14,14 0 0 1 44,112 V132 Z"/>
          <path d="M64,132 V112 A14,14 0 0 1 92,112 V132 Z"/>
          <path d="M112,132 V112 A14,14 0 0 1 140,112 V132 Z"/>
          <path d="M160,132 V112 A14,14 0 0 1 188,112 V132 Z"/>
          <path d="M16,184 V156 A14,14 0 0 1 44,156 V184 Z"/>
          <path d="M64,184 V156 A14,14 0 0 1 92,156 V184 Z"/>
          <path d="M112,184 V156 A14,14 0 0 1 140,156 V184 Z"/>
          <path d="M160,184 V156 A14,14 0 0 1 188,156 V184 Z"/>
        </g>`
      );
    },

    a2_rostrum: () => {
      const id = uid('a2ro');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e40af', '#60a5fa', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        ${classicalColumns(26, 76, 4, 46, 8, 72, '#e2e8f0', '#94a3b8')}
        <!-- 로마 연설대 (청동 뱃머리 장식 연단) & 웅변가 -->
        <rect x="34" y="138" width="132" height="44" fill="#f8fafc" stroke="#475569" stroke-width="1.3"/>
        <rect x="28" y="132" width="144" height="8" fill="#cbd5e1" stroke="#475569"/>
        <polygon points="56,154 74,148 74,164 56,158" fill="#d97706"/>
        <polygon points="94,154 112,148 112,164 94,158" fill="#d97706"/>
        <polygon points="132,154 150,148 150,164 132,158" fill="#d97706"/>
        <circle cx="100" cy="108" r="7" fill="#1e293b"/>
        <path d="M88,132 L92,115 H108 L112,132 Z" fill="#dc2626"/>
        <line x1="108" y1="118" x2="124" y2="104" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>`
      );
    },

    a2_brewery: () => {
      const id = uid('a2br');
      return artWrap(
        `${skyGrad(`${id}b`, '#713f12', '#b45309', '#451a03')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 양조장 구리 발효조 & 참나무 통 -->
        <ellipse cx="64" cy="144" rx="34" ry="26" fill="#d97706" stroke="#78350f" stroke-width="2"/>
        <ellipse cx="64" cy="122" rx="32" ry="9" fill="#fef08a" stroke="#92400e"/>
        <rect x="118" y="128" width="54" height="46" rx="10" fill="#92400e" stroke="#451a03" stroke-width="1.5"/>
        <path d="M118,142 H172 M118,160 H172" stroke="#cbd5e1" stroke-width="2.5"/>
        <!-- 보리 단 -->
        <path d="M24,184 L32,144 M32,184 L36,142 M40,184 L42,146" stroke="#fde047" stroke-width="2"/>`
      );
    },

    a2_caravansery: () => {
      const id = uid('a2ca');
      return artWrap(
        `${skyGrad(`${id}s`, '#312e81', '#db2777', '#fbbf24')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <path d="M0,152 Q100,136 200,152 V225 H0 Z" fill="#d97706"/>
        <!-- 사막 대상 숙소 아치 중정 & 돔 -->
        <rect x="26" y="96" width="148" height="68" fill="#fef3c7" stroke="#92400e"/>
        <path d="M74,96 A26,22 0 0 1 126,96 Z" fill="#f59e0b" stroke="#92400e"/>
        <g fill="#78350f">
          <path d="M40,164 V134 A12,12 0 0 1 64,134 V164 Z"/>
          <path d="M86,164 V128 A14,14 0 0 1 114,128 V164 Z"/>
          <path d="M136,164 V134 A12,12 0 0 1 160,134 V164 Z"/>
        </g>
        ${palmTree(24, 174, 52, 8, '#451a03')}
        <!-- 낙타 실루엣 -->
        <path d="M134,180 L138,162 Q146,152 154,162 L162,154 L166,158 L160,170 L158,184 H153 L152,172 H142 L140,184 H135 Z" fill="#292524"/>`
      );
    },

    a2_forum: () => {
      const id = uid('a2fo');
      return artWrap(
        `${skyGrad(`${id}s`, '#1d4ed8', '#38bdf8', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 로마 포럼 열주 회랑과 시장 천막 -->
        <rect x="18" y="88" width="164" height="70" fill="#f8fafc" stroke="#64748b"/>
        ${classicalColumns(24, 92, 6, 29, 7, 66, '#ffffff', '#cbd5e1')}
        <rect x="0" y="156" width="200" height="69" fill="#e2e8f0"/>
        <!-- 알록달록 상인 천막 -->
        <polygon points="24,158 34,136 74,136 82,158" fill="#ef4444" stroke="#7f1d1d"/>
        <polygon points="118,158 126,136 166,136 176,158" fill="#eab308" stroke="#713f12"/>`
      );
    },

    a2_customs_house: () => {
      const id = uid('a2ch2');
      return artWrap(
        `${skyGrad(`${id}s`, '#0369a1', '#38bdf8', '#fde68a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="0" y="148" width="200" height="77" fill="#0284c7"/>
        <!-- 항구 세관 석조 건물 & 부두 -->
        <rect x="20" y="96" width="112" height="72" fill="#e7e5e4" stroke="#57534e"/>
        <polygon points="14,98 76,68 138,98" fill="#b45309"/>
        <rect x="0" y="164" width="154" height="24" fill="#a8a29e"/>
        ${sailboat(164, 152, 0.9, '#451a03', '#fffbeb')}
        <!-- 저울 & 보물 상자 -->
        <rect x="88" y="152" width="28" height="16" rx="2" fill="#d97706" stroke="#451a03"/>
        <rect x="88" y="158" width="28" height="3" fill="#fde047"/>`
      );
    },

    a2_walls: () => {
      const id = uid('a2wa');
      return artWrap(
        `${skyGrad(`${id}s`, '#7f1d1d', '#dc2626', '#fbbf24')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 육중한 성벽 & 쌍둥이 성문 탑 -->
        <rect x="12" y="92" width="44" height="96" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>
        <rect x="144" y="92" width="44" height="96" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>
        <rect x="56" y="114" width="88" height="74" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>
        <path d="M12,92 V78 H26 V92 H42 V78 H56 V114 H72 V102 H88 V114 H112 V102 H128 V114 H144 V78 H158 V92 H174 V78 H188 V92" fill="#e2e8f0" stroke="#334155"/>
        <path d="M80,188 V142 A20,20 0 0 1 120,142 V188 Z" fill="#1e293b"/>
        <path d="M84,154 H116 M84,166 H116 M92,136 V188 M108,136 V188" stroke="#64748b" stroke-width="1.6"/>`
      );
    },

    a2_horse_breeders: () => {
      const id = uid('a2hb');
      return artWrap(
        `${skyGrad(`${id}s`, '#991b1b', '#f97316', '#fde68a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <path d="M0,126 Q100,108 200,126 V225 H0 Z" fill="#65a30d"/>
        <!-- 목책 승마장 울타리 -->
        <path d="M10,148 H190 M10,162 H190" stroke="#78350f" stroke-width="3.2"/>
        <path d="M24,138 V174 M62,138 V174 M100,138 V174 M138,138 V174 M176,138 V174" stroke="#451a03" stroke-width="4"/>
        <!-- 질주하는 두 마리 군마 -->
        <g fill="#451a03" transform="translate(66,150)">
          <ellipse cx="0" cy="0" rx="18" ry="9"/><path d="M12,-4 L22,-20 L28,-14 L18,0 Z"/>
          <path d="M-12,6 L-18,22 M10,6 L18,22" stroke="#451a03" stroke-width="3.2"/>
        </g>
        <g fill="#f8fafc" transform="translate(136,158) scale(0.9)">
          <ellipse cx="0" cy="0" rx="18" ry="9"/><path d="M-12,-4 L-22,-20 L-28,-14 L-18,0 Z"/>
          <path d="M12,6 L18,22 M-10,6 L-18,22" stroke="#f8fafc" stroke-width="3.2"/>
        </g>`
      );
    },

    a2_barracks: () => {
      const id = uid('a2ba');
      return artWrap(
        `${skyGrad(`${id}s`, '#450a0a', '#991b1b', '#f87171')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="18" y="96" width="164" height="86" fill="#78350f" stroke="#451a03"/>
        <polygon points="12,98 100,72 188,98" fill="#b91c1c" stroke="#450a03"/>
        <!-- 병영 앞 정렬된 방패와 창 -->
        <g fill="#dc2626" stroke="#fde047" stroke-width="1.6">
          <rect x="34" y="130" width="22" height="36" rx="4"/>
          <rect x="66" y="130" width="22" height="36" rx="4"/>
          <rect x="112" y="130" width="22" height="36" rx="4"/>
          <rect x="144" y="130" width="22" height="36" rx="4"/>
        </g>
        <g stroke="#e2e8f0" stroke-width="2">
          <line x1="45" y1="104" x2="45" y2="176"/><line x1="77" y1="104" x2="77" y2="176"/>
          <line x1="123" y1="104" x2="123" y2="176"/><line x1="155" y1="104" x2="155" y2="176"/>
        </g>`
      );
    },

    a2_archery_range: () => {
      const id = uid('a2ar');
      return artWrap(
        `${skyGrad(`${id}s`, '#7f1d1d', '#ef4444', '#fed7aa')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="0" y="156" width="200" height="69" fill="#3f6212"/>
        <!-- 짚 과녁 2기 & 꽂힌 화살 -->
        <g transform="translate(136,142)">
          <line x1="-10" y1="12" x2="-16" y2="34" stroke="#78350f" stroke-width="3"/>
          <line x1="10" y1="12" x2="16" y2="34" stroke="#78350f" stroke-width="3"/>
          <circle cx="0" cy="0" r="20" fill="#fef3c7" stroke="#991b1b" stroke-width="2"/>
          <circle cx="0" cy="0" r="13" fill="#dc2626"/><circle cx="0" cy="0" r="6" fill="#fde047"/>
          <line x1="-24" y1="-8" x2="0" y2="-1" stroke="#1e293b" stroke-width="2"/>
          <line x1="-22" y1="8" x2="3" y2="4" stroke="#1e293b" stroke-width="2"/>
        </g>
        <!-- 활 당기는 궁수 실루엣 -->
        <g fill="#1c1917" stroke="#1c1917">
          <circle cx="48" cy="128" r="6"/><path d="M42,136 L54,136 L56,174 H40 Z"/>
          <path d="M62,118 Q76,140 62,162" fill="none" stroke="#b45309" stroke-width="2.8"/>
          <line x1="50" y1="140" x2="78" y2="140" stroke="#f8fafc" stroke-width="1.6"/>
        </g>`
      );
    },

    a2_parade_ground: () => {
      const id = uid('a2pg');
      return artWrap(
        `${skyGrad(`${id}s`, '#991b1b', '#dc2626', '#fde68a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="0" y="142" width="200" height="83" fill="#d6d3d1"/>
        <!-- 연병장 군단 깃발과 대열 -->
        ${Array.from({ length: 4 }, (_, i) => {
          const x = 38 + i * 38;
          return `<line x1="${x}" y1="78" x2="${x}" y2="148" stroke="#451a03" stroke-width="2.2"/>
            <polygon points="${x},78 ${x + 20},84 ${x},92" fill="#dc2626"/>
            <circle cx="${x}" cy="136" r="8" fill="#b45309" stroke="#451a03"/>
            <path d="M${x - 7},146 H${x + 7} L${x + 9},174 H${x - 9} Z" fill="#991b1b"/>`;
        }).join('')}`
      );
    },

    a2_dispensary: () => {
      const id = uid('a2di');
      return artWrap(
        `${skyGrad(`${id}s`, '#065f46', '#10b981', '#d1fae5')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 그리스 치유 신전형 진료소 -->
        <rect x="24" y="96" width="152" height="74" fill="#ecfdf5" stroke="#047857"/>
        <polygon points="16,98 100,66 184,98" fill="#a7f3d0" stroke="#047857"/>
        ${classicalColumns(32, 98, 4, 42, 8, 72, '#ffffff', '#a7f3d0')}
        <!-- 아스클레피오스 지팡이 휘장 -->
        <circle cx="100" cy="84" r="9" fill="#059669"/>
        <line x1="100" y1="77" x2="100" y2="91" stroke="#fef08a" stroke-width="2"/>`
      );
    },

    a2_laboratory: () => {
      const id = uid('a2la');
      return artWrap(
        `${skyGrad(`${id}b`, '#022c22', '#065f46', '#052e16')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 아치형 석조 실험실 & 천체 모형 -->
        <path d="M24,180 V106 A76,56 0 0 1 176,106 V180 Z" fill="#064e3b" stroke="#34d399" opacity="0.55"/>
        <rect x="22" y="156" width="156" height="28" fill="#78350f"/>
        <circle cx="72" cy="126" r="22" fill="none" stroke="#fbbf24" stroke-width="2.4"/>
        <ellipse cx="72" cy="126" rx="22" ry="8" transform="rotate(-25 72 126)" fill="none" stroke="#fde047" stroke-width="1.6"/>
        <path d="M126,156 L134,116 H146 L154,156 Z" fill="#38bdf8" stroke="#e0f2fe" opacity="0.88"/>`
      );
    },

    a2_library: () => {
      const id = uid('a2li');
      return artWrap(
        `${skyGrad(`${id}b`, '#064e3b', '#14532d', '#052e16')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 도서관 높은 목재 서가와 파피루스 두루마리 -->
        <rect x="22" y="72" width="156" height="106" fill="#451a03" stroke="#92400e" stroke-width="2"/>
        <path d="M22,106 H178 M22,140 H178 M74,72 V178 M126,72 V178" stroke="#92400e" stroke-width="3"/>
        ${[32, 46, 84, 98, 136, 150].map((x) => `<circle cx="${x}" cy="92" r="5" fill="#fef3c7" stroke="#b45309"/>`).join('')}
        ${[32, 46, 84, 98, 136, 150].map((x) => `<circle cx="${x}" cy="126" r="5" fill="#fde68a" stroke="#b45309"/>`).join('')}
        <!-- 중앙 독서대 -->
        <rect x="78" y="156" width="44" height="28" fill="#78350f"/>
        <rect x="70" y="148" width="60" height="10" rx="2" fill="#fef3c7" stroke="#b45309"/>`
      );
    },

    a2_school: () => {
      const id = uid('a2sc');
      return artWrap(
        `${skyGrad(`${id}s`, '#047857', '#34d399', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 열린 아카데미 중정 -->
        <rect x="14" y="148" width="172" height="44" fill="#e2e8f0" stroke="#64748b"/>
        ${classicalColumns(24, 78, 5, 36, 7, 70, '#ffffff', '#cbd5e1')}
        <rect x="16" y="72" width="168" height="8" fill="#cbd5e1"/>
        <!-- 스승과 학생 실루엣 -->
        <circle cx="64" cy="124" r="6" fill="#064e3b"/><path d="M56,154 L60,130 H68 L72,154 Z" fill="#064e3b"/>
        <circle cx="112" cy="134" r="4.5" fill="#1e293b"/><rect x="106" y="140" width="12" height="14" fill="#1e293b"/>
        <circle cx="136" cy="134" r="4.5" fill="#1e293b"/><rect x="130" y="140" width="12" height="14" fill="#1e293b"/>`
      );
    },

    /* ── 3시대 카드 (20종) ── */
    a3_palace: () => {
      const id = uid('a3pa');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e1b4b', '#3b82f6', '#fde047')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 황금 돔 궁전 & 반사 연못 -->
        <path d="M72,96 A28,28 0 0 1 128,96 Z" fill="#fbbf24" stroke="#78350f"/>
        <rect x="20" y="96" width="160" height="62" fill="#f8fafc" stroke="#64748b"/>
        ${classicalColumns(26, 98, 6, 28, 7, 60, '#ffffff', '#cbd5e1')}
        <rect x="84" y="122" width="32" height="36" rx="16" fill="#78350f"/>
        <rect x="0" y="158" width="200" height="67" fill="#1d4ed8" opacity="0.72"/>
        <path d="M52,172 H148 M68,184 H132" stroke="#fde68a" stroke-width="1.6" opacity="0.7"/>`
      );
    },

    a3_town_hall: () => {
      const id = uid('a3th');
      return artWrap(
        `${skyGrad(`${id}s`, '#1d4ed8', '#60a5fa', '#dbeafe')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 시청 종탑과 로지아 회랑 -->
        <rect x="82" y="54" width="36" height="48" fill="#f1f5f9" stroke="#64748b"/>
        <polygon points="78,56 100,36 122,56" fill="#dc2626"/>
        <circle cx="100" cy="76" r="8" fill="#fef08a" stroke="#78350f"/>
        <rect x="20" y="100" width="160" height="68" fill="#f8fafc" stroke="#64748b"/>
        <g fill="#1e3a8a">
          <path d="M36,168 V136 A12,12 0 0 1 60,136 V168 Z"/>
          <path d="M88,168 V132 A12,12 0 0 1 112,132 V168 Z"/>
          <path d="M140,168 V136 A12,12 0 0 1 164,136 V168 Z"/>
        </g>
        <rect x="10" y="168" width="180" height="24" fill="#cbd5e1"/>`
      );
    },

    a3_obelisk: () => {
      const id = uid('a3ob');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e3a8a', '#f59e0b', '#fef08a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <circle cx="100" cy="64" r="42" fill="#fef08a" opacity="0.45"/>
        <!-- 광장의 거대 화강암 오벨리스크 -->
        <rect x="0" y="166" width="200" height="59" fill="#d97706"/>
        <rect x="74" y="150" width="52" height="22" fill="#e2e8f0" stroke="#475569"/>
        <polygon points="86,150 92,68 108,68 114,150" fill="#fca5a5" stroke="#7f1d1d"/>
        <polygon points="100,68 108,68 114,150 100,150" fill="#b91c1c" opacity="0.35"/>
        <polygon points="92,68 100,48 108,68" fill="#fde047" stroke="#92400e"/>
        ${palmTree(32, 174, 52, 8, '#451a03')}${palmTree(168, 174, 52, -8, '#451a03')}`
      );
    },

    a3_gardens: () => {
      const id = uid('a3ga');
      return artWrap(
        `${skyGrad(`${id}s`, '#0284c7', '#38bdf8', '#d1fae5')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        ${cypress(28, 152, 68, '#14532d')}${cypress(172, 152, 68, '#14532d')}
        <!-- 계단식 대리석 정원과 분수 -->
        <rect x="16" y="144" width="168" height="44" fill="#22c55e" stroke="#15803d"/>
        <ellipse cx="100" cy="158" rx="44" ry="14" fill="#e2e8f0" stroke="#64748b"/>
        <ellipse cx="100" cy="158" rx="34" ry="9" fill="#38bdf8"/>
        <path d="M100,156 Q86,120 76,144 M100,156 Q114,120 124,144 M100,156 V118" fill="none" stroke="#e0f2fe" stroke-width="2.2"/>
        <circle cx="48" cy="166" r="4" fill="#f43f5e"/><circle cx="62" cy="174" r="4" fill="#fbbf24"/>
        <circle cx="152" cy="166" r="4" fill="#f43f5e"/><circle cx="138" cy="174" r="4" fill="#fbbf24"/>`
      );
    },

    a3_pantheon: () => {
      const id = uid('a3pt');
      return artWrap(
        `${skyGrad(`${id}s`, '#1e3a8a', '#60a5fa', '#fed7aa')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 로마 판테온 웅장한 돔 & 포르티코 -->
        <path d="M36,108 A64,46 0 0 1 164,108 Z" fill="#cbd5e1" stroke="#475569"/>
        <ellipse cx="100" cy="64" rx="10" ry="3.5" fill="#1e3a8a"/>
        <rect x="30" y="108" width="140" height="62" fill="#f8fafc" stroke="#64748b"/>
        <polygon points="24,108 100,76 176,108" fill="#e2e8f0" stroke="#475569"/>
        ${classicalColumns(36, 110, 6, 24, 7, 60, '#ffffff', '#94a3b8')}
        <rect x="20" y="170" width="160" height="14" fill="#94a3b8"/>`
      );
    },

    a3_senate: () => {
      const id = uid('a3se');
      return artWrap(
        `${skyGrad(`${id}b`, '#1e3a8a', '#1e40af', '#0f172a')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 로마 원로원 반원형 계단식 회의장 -->
        <polygon points="62,56 138,56 162,150 38,150" fill="#fef08a" opacity="0.18"/>
        <path d="M22,126 Q100,168 178,126 V186 H22 Z" fill="#e2e8f0" stroke="#64748b"/>
        <path d="M36,138 Q100,172 164,138" fill="none" stroke="#94a3b8" stroke-width="3.5"/>
        <path d="M52,152 Q100,178 148,152" fill="none" stroke="#cbd5e1" stroke-width="3.5"/>
        <circle cx="100" cy="112" r="9" fill="#fbbf24" stroke="#78350f"/>
        <line x1="100" y1="121" x2="100" y2="144" stroke="#fbbf24" stroke-width="2.5"/>`
      );
    },

    a3_chamber_of_commerce: () => {
      const id = uid('a3cc');
      return artWrap(
        `${skyGrad(`${id}s`, '#713f12', '#d97706', '#fef08a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 화려한 상공회의소 회관 -->
        <rect x="24" y="88" width="152" height="86" fill="#fef3c7" stroke="#92400e" stroke-width="1.4"/>
        <polygon points="16,90 100,58 184,90" fill="#b45309" stroke="#78350f"/>
        <circle cx="100" cy="76" r="8" fill="#fde047" stroke="#78350f"/>
        ${classicalColumns(32, 92, 5, 32, 7, 82, '#fffbeb', '#fcd34d')}
        <rect x="86" y="136" width="28" height="38" rx="14" fill="#78350f"/>`
      );
    },

    a3_port: () => {
      const id = uid('a3po');
      return artWrap(
        `${skyGrad(`${id}s`, '#0284c7', '#38bdf8', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="0" y="136" width="200" height="89" fill="#0369a1"/>
        <!-- 석조 항구 부두 & 대형 상선 -->
        <rect x="0" y="152" width="112" height="36" fill="#cbd5e1" stroke="#475569"/>
        ${sailboat(142, 144, 1.3, '#451a03', '#fffbeb')}
        <path d="M54,152 L54,96 L96,112" fill="none" stroke="#78350f" stroke-width="3.5"/>
        <rect x="88" y="122" width="16" height="14" fill="#d97706" stroke="#451a03"/>
        <rect x="22" y="138" width="18" height="14" fill="#b45309" stroke="#451a03"/>`
      );
    },

    a3_armory: () => {
      const id = uid('a3am');
      return artWrap(
        `${skyGrad(`${id}b`, '#78350f', '#b45309', '#451a03')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 아치형 무기고 벽면의 갑옷과 방패 -->
        <rect x="20" y="76" width="160" height="106" fill="#475569" stroke="#1e293b"/>
        <circle cx="58" cy="116" r="18" fill="#eab308" stroke="#78350f" stroke-width="2"/>
        <circle cx="142" cy="116" r="18" fill="#eab308" stroke="#78350f" stroke-width="2"/>
        <path d="M92,102 H108 L114,138 H86 Z" fill="#cbd5e1" stroke="#334155"/>
        <line x1="76" y1="84" x2="124" y2="156" stroke="#f8fafc" stroke-width="3"/>
        <line x1="124" y1="84" x2="76" y2="156" stroke="#f8fafc" stroke-width="3"/>`
      );
    },

    a3_lighthouse: () => {
      const id = uid('a3lh');
      return artWrap(
        `${skyGrad(`${id}s`, '#0f172a', '#1e40af', '#f59e0b')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <polygon points="100,82 200,56 200,114" fill="#fef08a" opacity="0.35"/>
        <rect x="0" y="156" width="200" height="69" fill="#0c4a6e"/>
        <polygon points="40,168 62,148 138,148 160,168" fill="#475569"/>
        <!-- 해안 황금 등대 -->
        <polygon points="82,150 90,88 110,88 118,150" fill="#f8fafc" stroke="#64748b"/>
        <rect x="88" y="74" width="24" height="14" fill="#fbbf24"/>
        <circle cx="100" cy="80" r="7" fill="#fef08a"/>
        ${sailboat(156, 174, 0.78, '#1e293b', '#fef3c7')}`
      );
    },

    a3_arena: () => {
      const id = uid('a3an');
      return artWrap(
        `${skyGrad(`${id}s`, '#92400e', '#f59e0b', '#fef08a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 콜로세움형 원형 경기장 3층 아치 -->
        <path d="M18,158 V92 Q100,72 182,92 V158 Z" fill="#e7e5e4" stroke="#57534e" stroke-width="1.3"/>
        <g fill="#78350f">
          ${[34, 64, 94, 124, 154].map((x) => `<path d="M${x},120 V102 A6,6 0 0 1 ${x + 12},102 V120 Z"/>`).join('')}
          ${[34, 64, 94, 124, 154].map((x) => `<path d="M${x},148 V130 A6,6 0 0 1 ${x + 12},130 V148 Z"/>`).join('')}
        </g>
        <ellipse cx="100" cy="168" rx="84" ry="22" fill="#eab308" stroke="#92400e"/>`
      );
    },

    a3_fortifications: () => {
      const id = uid('a3fo');
      return artWrap(
        `${skyGrad(`${id}s`, '#450a0a', '#b91c1c', '#f59e0b')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 바위 절벽 위 난공불락 요새 -->
        <polygon points="0,152 44,126 156,126 200,156 200,225 0,225" fill="#334155"/>
        <rect x="34" y="84" width="36" height="52" fill="#cbd5e1" stroke="#334155"/>
        <rect x="130" y="84" width="36" height="52" fill="#cbd5e1" stroke="#334155"/>
        <rect x="64" y="72" width="72" height="64" fill="#94a3b8" stroke="#334155"/>
        <polygon points="82,72 100,52 118,72" fill="#dc2626"/>`
      );
    },

    a3_arsenal: () => {
      const id = uid('a3as');
      return artWrap(
        `${skyGrad(`${id}b`, '#450a0a', '#7f1d1d', '#1e293b')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 병기창 대장간 불꽃과 무기 거치대 -->
        <path d="M24,182 V112 A36,36 0 0 1 96,112 V182 Z" fill="#1e293b" stroke="#64748b"/>
        <circle cx="60" cy="146" r="20" fill="#f97316"/>
        <circle cx="60" cy="150" r="11" fill="#fef08a"/>
        <!-- 모루 & 쇠구슬 더미 -->
        <path d="M110,166 H148 L142,150 H116 Z" fill="#64748b"/>
        <circle cx="158" cy="166" r="6" fill="#334155"/><circle cx="170" cy="166" r="6" fill="#334155"/>
        <circle cx="164" cy="156" r="6" fill="#475569"/>`
      );
    },

    a3_praetorium: () => {
      const id = uid('a3pr');
      return artWrap(
        `${skyGrad(`${id}s`, '#450a0a', '#991b1b', '#fbbf24')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 근위대 황실 아치 성문 -->
        <rect x="26" y="82" width="148" height="96" fill="#f8fafc" stroke="#475569"/>
        <path d="M74,178 V122 A26,26 0 0 1 126,122 V178 Z" fill="#7f1d1d"/>
        <rect x="40" y="92" width="18" height="72" fill="#dc2626" stroke="#fde047"/>
        <rect x="142" y="92" width="18" height="72" fill="#dc2626" stroke="#fde047"/>
        <circle cx="100" cy="70" r="10" fill="#fbbf24" stroke="#78350f"/>`
      );
    },

    a3_siege_workshop: () => {
      const id = uid('a3sw');
      return artWrap(
        `${skyGrad(`${id}s`, '#7f1d1d', '#ea580c', '#fde047')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="0" y="162" width="200" height="63" fill="#292524"/>
        <!-- 공성 투석기(트레뷰셋/오나거) 실루엣 -->
        <rect x="44" y="152" width="112" height="12" fill="#78350f" stroke="#451a03"/>
        <path d="M62,152 L92,96 L122,152" fill="none" stroke="#92400e" stroke-width="5"/>
        <line x1="56" y1="128" x2="152" y2="80" stroke="#451a03" stroke-width="5" stroke-linecap="round"/>
        <circle cx="154" cy="78" r="9" fill="#94a3b8" stroke="#1e293b"/>
        <circle cx="62" cy="166" r="8" fill="#451a03"/><circle cx="138" cy="166" r="8" fill="#451a03"/>`
      );
    },

    a3_circus: () => {
      const id = uid('a3ci');
      return artWrap(
        `${skyGrad(`${id}s`, '#7f1d1d', '#dc2626', '#fde68a')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <ellipse cx="100" cy="148" rx="88" ry="38" fill="#eab308" stroke="#92400e"/>
        <rect x="48" y="138" width="104" height="10" rx="5" fill="#cbd5e1"/>
        <!-- 질주하는 전차와 기수 -->
        <g transform="translate(94,162)">
          <path d="M-16,0 H6 L2,-14 H-14 Z" fill="#991b1b" stroke="#fde047"/>
          <circle cx="-6" cy="4" r="7" fill="none" stroke="#451a03" stroke-width="2"/>
          <path d="M6,-2 Q20,-14 28,-2 L22,6 H6 Z" fill="#f8fafc"/>
        </g>`
      );
    },

    a3_academy: () => {
      const id = uid('a3ac');
      return artWrap(
        `${skyGrad(`${id}s`, '#065f46', '#34d399', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        ${cypress(24, 166, 68, '#052e16')}${cypress(176, 166, 68, '#052e16')}
        <rect x="34" y="96" width="132" height="68" fill="#f8fafc" stroke="#065f46"/>
        <polygon points="24,98 100,66 176,98" fill="#d1fae5" stroke="#065f46"/>
        ${classicalColumns(42, 98, 4, 34, 8, 66, '#ffffff', '#a7f3d0')}
        <circle cx="100" cy="166" r="10" fill="#fde047" stroke="#065f46"/>`
      );
    },

    a3_study: () => {
      const id = uid('a3sd');
      return artWrap(
        `${skyGrad(`${id}b`, '#052e16', '#064e3b', '#022c22')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 아치형 서재 창문 & 별자리 지도·책상 -->
        <path d="M118,136 V88 A24,24 0 0 1 166,88 V136 Z" fill="#1e3a8a" stroke="#78350f" stroke-width="3"/>
        <circle cx="148" cy="86" r="4" fill="#fef08a"/>
        <rect x="20" y="148" width="160" height="36" fill="#78350f" stroke="#451a03"/>
        <circle cx="62" cy="128" r="18" fill="#38bdf8" stroke="#fbbf24" stroke-width="2"/>
        <rect x="94" y="134" width="44" height="14" fill="#dc2626" stroke="#fde047"/>`
      );
    },

    a3_university: () => {
      const id = uid('a3un');
      return artWrap(
        `${skyGrad(`${id}s`, '#047857', '#10b981', '#fef3c7')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <!-- 중앙 원형 돔이 있는 대학 캠퍼스 -->
        <path d="M68,94 A32,26 0 0 1 132,94 Z" fill="#34d399" stroke="#064e3b"/>
        <rect x="22" y="94" width="156" height="68" fill="#f8fafc" stroke="#065f46"/>
        ${classicalColumns(30, 96, 5, 32, 7, 66, '#ffffff', '#cbd5e1')}
        <rect x="16" y="162" width="168" height="12" fill="#cbd5e1"/>
        <rect x="10" y="174" width="180" height="12" fill="#94a3b8"/>`
      );
    },

    a3_observatory: () => {
      const id = uid('a3ob');
      return artWrap(
        `${skyGrad(`${id}s`, '#020617', '#0f172a', '#064e3b')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <circle cx="38" cy="74" r="1.5" fill="#fff"/><circle cx="72" cy="64" r="1.3" fill="#fde047"/>
        <circle cx="154" cy="70" r="1.6" fill="#fff"/><circle cx="176" cy="92" r="1.2" fill="#fff"/>
        <!-- 구리 돔 천문대와 관측 망원경/혼천의 -->
        <path d="M44,132 A56,48 0 0 1 156,132 Z" fill="#047857" stroke="#6ee7b7" stroke-width="1.4"/>
        <rect x="38" y="132" width="124" height="52" fill="#e2e8f0" stroke="#475569"/>
        <line x1="100" y1="106" x2="152" y2="66" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/>
        <circle cx="100" cy="116" r="16" fill="none" stroke="#fde047" stroke-width="2"/>`
      );
    },

    /* ── 길드 카드 (7종) ── */
    g_merchants: () => {
      const id = uid('gm');
      return artWrap(
        `${skyGrad(`${id}b`, '#2e1065', '#581c87', '#1e1b4b')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 상인 길드 황금 저울과 비단·보석 상자 -->
        <rect x="18" y="152" width="164" height="34" fill="#451a03"/>
        <line x1="100" y1="78" x2="100" y2="152" stroke="#fbbf24" stroke-width="3.5"/>
        <line x1="54" y1="96" x2="146" y2="96" stroke="#fde047" stroke-width="3"/>
        <path d="M54,96 L42,126 H66 Z M146,96 L134,126 H158 Z" fill="none" stroke="#fef08a" stroke-width="1.4"/>
        <path d="M38,126 A16,10 0 0 0 70,126 Z M130,126 A16,10 0 0 0 162,126 Z" fill="#f59e0b"/>
        <circle cx="54" cy="122" r="5" fill="#fef08a"/><circle cx="146" cy="122" r="5" fill="#fef08a"/>`
      );
    },

    g_shipowners: () => {
      const id = uid('gso');
      return artWrap(
        `${skyGrad(`${id}s`, '#3b0764', '#7c3aed', '#f59e0b')}`,
        `<rect width="200" height="225" fill="url(#${id}s)"/>
        <rect x="0" y="142" width="200" height="83" fill="#1e3a8a"/>
        ${sailboat(100, 146, 1.4, '#451a03', '#fffbeb')}
        <!-- 선주 길드 황금 조타륜 -->
        <circle cx="52" cy="110" r="18" fill="none" stroke="#fde047" stroke-width="3"/>
        <path d="M52,86 V134 M28,110 H76" stroke="#fbbf24" stroke-width="2.4"/>`
      );
    },

    g_builders: () => {
      const id = uid('gbu');
      return artWrap(
        `${skyGrad(`${id}b`, '#2e1065', '#4c1d95', '#1e1b4b')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 건축가 길드 설계도 & 불가사의 모형 -->
        <rect x="22" y="114" width="156" height="68" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <polygon points="44,164 82,124 120,164" fill="#d97706" opacity="0.8"/>
        <path d="M126,164 L144,120 L162,164" fill="none" stroke="#4c1d95" stroke-width="3"/>
        <path d="M36,128 H164 M36,144 H164" stroke="#93c5fd" stroke-width="1" stroke-dasharray="3 2"/>`
      );
    },

    g_magistrates: () => {
      const id = uid('gma');
      return artWrap(
        `${skyGrad(`${id}b`, '#2e1065', '#6d28d9', '#312e81')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        ${classicalColumns(30, 76, 4, 42, 8, 92, '#f8fafc', '#cbd5e1')}
        <!-- 행정관 길드 법전 두루마리와 인장 -->
        <rect x="58" y="116" width="84" height="54" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
        <path d="M72,130 H128 M72,142 H128 M72,154 H110" stroke="#78350f" stroke-width="2"/>
        <circle cx="126" cy="156" r="9" fill="#dc2626" stroke="#fde047" stroke-width="1.5"/>`
      );
    },

    g_scientists: () => {
      const id = uid('gsc');
      return artWrap(
        `${skyGrad(`${id}b`, '#1e1b4b', '#4c1d95', '#064e3b')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <circle cx="100" cy="126" r="46" fill="#34d399" opacity="0.18"/>
        <!-- 빛나는 혼천의와 기하학 명판 -->
        <circle cx="100" cy="122" r="32" fill="none" stroke="#fde047" stroke-width="2.5"/>
        <ellipse cx="100" cy="122" rx="32" ry="11" transform="rotate(-24 100 122)" fill="none" stroke="#a7f3d0" stroke-width="2"/>
        <ellipse cx="100" cy="122" rx="12" ry="32" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
        <rect x="74" y="162" width="52" height="14" fill="#cbd5e1" stroke="#475569"/>`
      );
    },

    g_moneylenders: () => {
      const id = uid('gml');
      return artWrap(
        `${skyGrad(`${id}b`, '#2e1065', '#4c1d95', '#1c1917')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 금고실 보물 상자와 금화 더미 -->
        <rect x="44" y="116" width="112" height="62" rx="6" fill="#78350f" stroke="#fbbf24" stroke-width="2.2"/>
        <rect x="44" y="138" width="112" height="8" fill="#fbbf24"/>
        <circle cx="100" cy="142" r="7" fill="#fef08a" stroke="#78350f"/>
        <g fill="#facc15" stroke="#713f12" stroke-width="1.2">
          <circle cx="66" cy="112" r="9"/><circle cx="84" cy="108" r="9"/>
          <circle cx="104" cy="110" r="9"/><circle cx="122" cy="108" r="9"/>
          <circle cx="136" cy="114" r="9"/>
        </g>`
      );
    },

    g_tacticians: () => {
      const id = uid('gta');
      return artWrap(
        `${skyGrad(`${id}b`, '#2e1065', '#581c87', '#450a0a')}`,
        `<rect width="200" height="225" fill="url(#${id}b)"/>
        <!-- 작전 지휘 탁자 위 전술 지도와 교차된 검 -->
        <polygon points="28,136 172,136 184,180 16,180" fill="#fef3c7" stroke="#92400e" stroke-width="2"/>
        <path d="M46,158 Q84,144 124,162 T164,154" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4 3"/>
        <circle cx="72" cy="156" r="6" fill="#dc2626"/><circle cx="134" cy="154" r="6" fill="#1d4ed8"/>
        <line x1="68" y1="84" x2="132" y2="128" stroke="#e2e8f0" stroke-width="3.8" stroke-linecap="round"/>
        <line x1="132" y1="84" x2="68" y2="128" stroke="#e2e8f0" stroke-width="3.8" stroke-linecap="round"/>`
      );
    },
  };

  function getCardArtworkSvg(card) {
    const idKey = typeof card === 'string' ? card : card && card.id;
    const fn = CARD_ART_BUILDERS[idKey];
    if (fn) return fn();
    // 폴백 (정상적으로 모든 카드 ID가 매핑됨)
    const id = uid('fb');
    return `<svg viewBox="0 0 200 225" preserveAspectRatio="xMidYMid slice" class="card-art-svg">
      <defs>${skyGrad(id, '#64748b', '#94a3b8', '#cbd5e1')}</defs>
      <rect width="200" height="225" fill="url(#${id})"/>
    </svg>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * 건물 카드 상단 중앙 효과 배지 SVG 아이콘 조합 생성
   */
  function renderCardHeaderEffectBadge(card) {
    const Icons = SWDuel.Icons;
    const e = (card && card.effect) || {};
    const items = [];

    if (e.resources) {
      for (const [res, amt] of Object.entries(e.resources)) {
        for (let i = 0; i < amt; i++) {
          items.push(Icons.resourceSvg(res, amt > 1 ? 22 : 26));
        }
      }
    }
    if (e.flexResources) {
      items.push(
        `<span class="hdr-flex-group">${e.flexResources
          .map((r) => Icons.resourceSvg(r, 18))
          .join('<span class="hdr-slash">/</span>')}</span>`
      );
    }
    if (e.tradeDiscount) {
      items.push(
        `<span class="hdr-trade-group">${Icons.coinSvg(1, 19)}<span class="hdr-arrow">→</span>${e.tradeDiscount
          .map((r) => Icons.resourceSvg(r, 18))
          .join('')}</span>`
      );
    }
    if (e.coins) {
      items.push(Icons.coinSvg(e.coins, 26));
    }
    if (e.vp) {
      items.push(Icons.vpLaurelSvg(e.vp, e.science || e.coinsPerColor || e.coinsPerWonder ? 23 : 28));
    }
    if (e.coinsPerColor) {
      items.push(
        `<span class="hdr-per-group">${Icons.coinSvg(e.coinsPerColor.amount, 19)}<span class="hdr-mul">×</span>${Icons.cardMiniIconSvg(e.coinsPerColor.color, 20)}</span>`
      );
    }
    if (e.coinsPerWonder) {
      items.push(
        `<span class="hdr-per-group">${Icons.coinSvg(e.coinsPerWonder, 19)}<span class="hdr-mul">×</span>${Icons.wonderMiniSvg(20)}</span>`
      );
    }
    if (e.shields) {
      items.push(Icons.shieldSvg(e.shields, e.shields >= 3 ? 19 : 23));
    }
    if (e.science) {
      items.push(Icons.scienceSvg(e.science, e.vp ? 23 : 26));
    }
    if (e.guild) {
      const g = e.guild;
      if (g.type === 'color') {
        items.push(
          `<span class="hdr-guild-group">${g.colors.map((c) => Icons.cardMiniIconSvg(c, 18)).join('')}<span class="hdr-guild-val">${Icons.coinSvg(g.coinPer, 16)}${Icons.vpLaurelSvg(g.vpPer, 18)}</span></span>`
        );
      } else if (g.type === 'wonders') {
        items.push(
          `<span class="hdr-guild-group">${Icons.wonderMiniSvg(20)}<span class="hdr-mul">×</span>${Icons.vpLaurelSvg(g.vpPer, 22)}</span>`
        );
      } else if (g.type === 'coins') {
        items.push(
          `<span class="hdr-guild-group">${Icons.coinSvg(g.step, 19)}<span class="hdr-arrow">→</span>${Icons.vpLaurelSvg(g.vpPer, 22)}</span>`
        );
      }
    }

    return items.join('');
  }

  /**
   * 건물 카드 좌측 상단 비용 트랙 (세로 정렬) + 선행 연쇄 기호
   */
  function renderCardCostTrack(card) {
    const Icons = SWDuel.Icons;
    const Cards = SWDuel.Cards;
    const cost = card.cost || {};
    const slots = [];

    if (card.chainIn) {
      const chLabel = (Cards && Cards.CHAIN_LABELS && Cards.CHAIN_LABELS[card.chainIn]) || card.chainIn;
      slots.push(
        `<div class="cost-slot cost-chain-in" title="선행 연쇄 무료: ${escapeHtml(chLabel)}">${Icons.chainSvg(card.chainIn, 19, 'in')}</div>`
      );
    }
    if (cost.coins) {
      slots.push(`<div class="cost-slot cost-coin" title="코인 ${cost.coins}원">${Icons.coinSvg(cost.coins, 19)}</div>`);
    }
    for (const res of ['wood', 'clay', 'stone', 'glass', 'papyrus']) {
      if (cost[res]) {
        const rLabel = (Cards && Cards.RESOURCE_LABELS && Cards.RESOURCE_LABELS[res]) || res;
        for (let i = 0; i < cost[res]; i++) {
          slots.push(`<div class="cost-slot cost-res" title="${escapeHtml(rLabel)}">${Icons.resourceSvg(res, 19)}</div>`);
        }
      }
    }
    return slots.length ? `<div class="duel-card-cost-track">${slots.join('')}</div>` : '';
  }

  /**
   * 완성된 실물 스타일 건물 카드 HTML 렌더링 (2 : 3.1 세로형)
   */
  function renderBuildingCardHtml(card, options = {}) {
    const { Cards, Icons } = SWDuel;
    const isOpen = !!options.isOpen;
    const isBlocked = !!options.isBlocked;
    const isSelected = !!options.isSelected;
    const isClickable = !!options.isClickable;
    const costInfo = options.costInfo || null;
    const styleAttr = options.style ? `style="${options.style}"` : '';
    const slotAttr = options.slotIndex !== undefined && options.slotIndex !== null ? `data-slot="${options.slotIndex}"` : '';
    const extraAttrs = options.extraAttrs || '';
    const extraClass = options.extraClass || '';

    const ageText = card.isGuild ? '길드' : `${['', 'I', 'II', 'III'][card.age]}시대`;
    const colorText = (Cards && Cards.COLOR_LABELS && Cards.COLOR_LABELS[card.color]) || card.color;
    const effectDesc = Cards && Cards.describeCardEffect ? Cards.describeCardEffect(card) : '';

    let liveCostHtml = '';
    let tooltipCostLine = '';
    if (costInfo) {
      if (costInfo.isFreeChain) {
        const bonus = costInfo.urbanismBonus ? ` +${costInfo.urbanismBonus}원` : '';
        liveCostHtml = `<div class="duel-card-live-badge badge-chain">연쇄 무료${bonus}</div>`;
        tooltipCostLine = `<div class="tt-cost tt-ok">✔ 선행 연쇄 기호 보유 — 무료 건설${bonus}</div>`;
      } else if (costInfo.affordable) {
        const cls = costInfo.totalCoins === 0 ? 'badge-free' : 'badge-ok';
        const label = costInfo.totalCoins === 0 ? '건설 무료' : `건설 ${costInfo.totalCoins}원`;
        liveCostHtml = `<div class="duel-card-live-badge ${cls}">${label}</div>`;
        tooltipCostLine =
          costInfo.tradeCoins > 0
            ? `<div class="tt-cost tt-ok">✔ 건설 가능: 총 ${costInfo.totalCoins}원 (기본 ${costInfo.baseCoins}원 + 교역 ${costInfo.tradeCoins}원)</div>`
            : `<div class="tt-cost tt-ok">✔ 건설 가능: ${costInfo.totalCoins === 0 ? '자원 충족 (무료)' : `코인 ${costInfo.totalCoins}원`}</div>`;
      } else {
        liveCostHtml = `<div class="duel-card-live-badge badge-no">부족 ${costInfo.totalCoins}원</div>`;
        tooltipCostLine = `<div class="tt-cost tt-no">✖ 코인 부족 (필요 ${costInfo.totalCoins}원 · 교역 ${costInfo.tradeCoins}원 포함)</div>`;
      }
    }

    const chainInLabel = card.chainIn && Cards ? Cards.CHAIN_LABELS[card.chainIn] : '';
    const chainOutLabel = card.chainOut && Cards ? Cards.CHAIN_LABELS[card.chainOut] : '';

    const cls = [
      'duel-card',
      `color-${card.color}`,
      isOpen ? 'is-open' : '',
      isBlocked ? 'is-blocked' : '',
      isSelected ? 'is-selected' : '',
      isClickable ? 'is-clickable' : '',
      extraClass,
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <div class="${cls}" ${slotAttr} ${extraAttrs} ${styleAttr}>
        <div class="duel-card-inner">
          <div class="duel-card-art">${getCardArtworkSvg(card)}</div>
          <div class="duel-card-header">
            ${renderHeaderBannerSvg(card.color)}
            <div class="duel-card-effect-badge">${renderCardHeaderEffectBadge(card)}</div>
            ${
              card.chainOut
                ? `<div class="duel-card-chain-out" title="후속 연쇄 제공: ${escapeHtml(chainOutLabel)}">${Icons.chainSvg(card.chainOut, 19, 'out')}</div>`
                : ''
            }
          </div>
          ${renderCardCostTrack(card)}
          ${liveCostHtml}
          <div class="duel-card-name-banner">
            <span class="duel-card-name">${escapeHtml(card.name)}</span>
          </div>
        </div>
        <div class="card-hover-tooltip" role="tooltip">
          <div class="tt-head">
            <strong>${escapeHtml(card.name)}</strong>
            <span class="tt-tag color-${card.color}">${ageText} · ${escapeHtml(colorText)}</span>
          </div>
          <div class="tt-effect">${escapeHtml(effectDesc)}</div>
          ${chainInLabel ? `<div class="tt-chain">선행 연쇄: <b>${escapeHtml(chainInLabel)}</b> 보유 시 무료</div>` : ''}
          ${chainOutLabel ? `<div class="tt-chain">후속 연쇄: <b>${escapeHtml(chainOutLabel)}</b> 기호 제공</div>` : ''}
          ${tooltipCostLine}
        </div>
      </div>
    `;
  }

  /**
   * 불가사의 카드 우측 효과 배지 조합 생성
   */
  function renderWonderEffects(wonder) {
    const Icons = SWDuel.Icons;
    const e = wonder.effect || {};
    const badges = [];
    if (e.vp) badges.push(`<span class="w-eff-pill w-eff-gold">${Icons.vpLaurelSvg(e.vp, 26)}</span>`);
    if (e.shields) badges.push(`<span class="w-eff-pill w-eff-red">${Icons.shieldSvg(e.shields, 22)}</span>`);
    if (e.coins) badges.push(`<span class="w-eff-pill w-eff-gold">${Icons.coinSvg(e.coins, 24)}</span>`);
    if (e.oppLoseCoins) badges.push(`<span class="w-eff-pill w-eff-red">${Icons.oppLoseCoinsSvg(e.oppLoseCoins, 22)}</span>`);
    if (e.extraTurn) badges.push(`<span class="w-eff-pill w-eff-gold">${Icons.extraTurnSvg(22)}</span>`);
    if (e.flexResources) {
      badges.push(
        `<span class="w-eff-pill w-eff-green">${e.flexResources.map((r) => Icons.resourceSvg(r, 17)).join('<span class="w-slash">/</span>')}</span>`
      );
    }
    if (e.destroyOppColor) badges.push(`<span class="w-eff-pill w-eff-red">${Icons.destroyCardSvg(e.destroyOppColor, 22)}</span>`);
    if (e.drawProgressTokens) badges.push(`<span class="w-eff-pill w-eff-green">${Icons.progressTokenMiniSvg(22)}</span>`);
    if (e.buildFromDiscard) badges.push(`<span class="w-eff-pill w-eff-green">${Icons.discardBuildSvg(22)}</span>`);
    return badges.join('');
  }

  /**
   * 완성된 실물 스타일 불가사의 카드 HTML 렌더링 (1.55 : 1 가로형)
   */
  function renderWonderCardHtml(wonder, options = {}) {
    const Icons = SWDuel.Icons;
    const costInfo = options.costInfo || null;
    const extraClass = options.extraClass || '';
    const extraAttrs = options.extraAttrs || '';
    const tagName = options.asButton ? 'button' : 'div';
    const disabledAttr = options.disabled ? 'disabled' : '';

    const costIcons = [];
    for (const res of ['wood', 'clay', 'stone', 'glass', 'papyrus']) {
      const cnt = (wonder.cost && wonder.cost[res]) || 0;
      for (let i = 0; i < cnt; i++) {
        costIcons.push(`<div class="w-cost-slot">${Icons.resourceSvg(res, 18)}</div>`);
      }
    }

    let statusBadge = '';
    let tooltipStatus = '';
    if (wonder.built) {
      statusBadge = `<div class="wonder-status-chip w-chip-built">건설 완료 (${wonder.builtCardAge}시대)</div>`;
      tooltipStatus = `<div class="tt-cost tt-ok">✔ ${wonder.builtCardAge}시대에 건설 완료됨</div>`;
    } else if (wonder.removed) {
      statusBadge = `<div class="wonder-status-chip w-chip-removed">7개 제한 제거</div>`;
      tooltipStatus = `<div class="tt-cost tt-no">✖ 최대 7개 불가사의 제한으로 제거됨</div>`;
    } else if (costInfo) {
      if (costInfo.affordable) {
        const lbl = costInfo.totalCoins === 0 ? '건설 무료' : `교역 ${costInfo.totalCoins}원`;
        statusBadge = `<div class="wonder-status-chip ${costInfo.totalCoins === 0 ? 'w-chip-free' : 'w-chip-ok'}">${lbl}</div>`;
        tooltipStatus = `<div class="tt-cost tt-ok">✔ 건설 가능 (${costInfo.totalCoins === 0 ? '보유 자원 충족' : `교역 ${costInfo.totalCoins}원 필요`})</div>`;
      } else {
        statusBadge = `<div class="wonder-status-chip w-chip-no">부족 ${costInfo.totalCoins}원</div>`;
        tooltipStatus = `<div class="tt-cost tt-no">✖ 코인 부족 (교역 ${costInfo.totalCoins}원 필요)</div>`;
      }
    }

    const cls = [
      'wonder-card',
      wonder.built ? 'w-built' : wonder.removed ? 'w-removed' : 'w-unbuilt',
      extraClass,
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <${tagName} class="${cls}" ${extraAttrs} ${disabledAttr}>
        <div class="wonder-card-inner">
          <div class="wonder-art-layer">${getWonderArtworkSvg(wonder.id)}</div>
          <div class="wonder-cost-col">${costIcons.join('')}</div>
          <div class="wonder-effect-col">${renderWonderEffects(wonder)}</div>
          ${statusBadge}
          <div class="wonder-name-banner">
            <span class="wonder-name">${escapeHtml(wonder.name)}</span>
          </div>
        </div>
        <div class="wonder-hover-tooltip" role="tooltip">
          <div class="tt-head"><strong>${escapeHtml(wonder.name)}</strong><span class="tt-tag">불가사의</span></div>
          <div class="tt-effect">${escapeHtml(wonder.desc)}</div>
          ${tooltipStatus}
        </div>
      </${tagName}>
    `;
  }

  SWDuel.CardArtworks = {
    CARD_PALETTES,
    WONDER_ART_BUILDERS,
    CARD_ART_BUILDERS,
    renderHeaderBannerSvg,
    renderCardBackSvg,
    getWonderArtworkSvg,
    getCardArtworkSvg,
    renderBuildingCardHtml,
    renderWonderCardHtml,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SWDuel.CardArtworks;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
