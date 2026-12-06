/* Placeholder artwork generator: soft Islamic-geometric SVG images used until real photos are uploaded from the admin panel. */
(function () {
  const palettes = [
    ['#00703a', '#008e48', '#c9a227'],
    ['#0e4d64', '#137c8b', '#e9c46a'],
    ['#3d2c1e', '#7a5c3a', '#e9c46a'],
    ['#1f4e3d', '#2f7d5b', '#f4d35e'],
    ['#26415e', '#3b6e8f', '#f2c14e'],
    ['#4a3b6b', '#6d5a96', '#f1c40f']
  ];

  const icons = {
    mosque: '<g fill="rgba(255,255,255,.92)"><path d="M300 150c-40 20-60 50-60 90h120c0-40-20-70-60-90z"/><rect x="232" y="240" width="136" height="80"/><rect x="180" y="200" width="14" height="120"/><rect x="406" y="200" width="14" height="120"/><path d="M187 170l7 30h-14zM413 170l7 30h-14z"/><circle cx="300" cy="138" r="6"/><path d="M286 320v-44a14 14 0 0 1 28 0v44z" fill="rgba(0,0,0,.25)"/></g>',
    book: '<g fill="rgba(255,255,255,.92)"><path d="M300 175c-30-22-70-26-100-22v120c30-4 70 0 100 22z"/><path d="M300 175c30-22 70-26 100-22v120c-30-4-70 0-100 22z" opacity=".8"/><path d="M215 312l85-40 85 40-14 10-71-34-71 34z" fill="rgba(255,215,100,.95)"/></g>',
    students: '<g fill="rgba(255,255,255,.92)"><circle cx="240" cy="190" r="26"/><path d="M196 300c0-38 20-62 44-62s44 24 44 62z"/><circle cx="360" cy="190" r="26"/><path d="M316 300c0-38 20-62 44-62s44 24 44 62z"/><circle cx="300" cy="170" r="30"/><path d="M250 310c0-44 22-70 50-70s50 26 50 70z"/><path d="M270 152h60l-30-18z" fill="rgba(255,215,100,.95)"/></g>',
    trophy: '<g fill="rgba(255,215,100,.95)"><path d="M250 150h100v50a50 50 0 0 1-100 0z"/><path d="M250 162h-28a28 28 0 0 0 28 40zM350 162h28a28 28 0 0 1-28 40z" fill="none" stroke="rgba(255,215,100,.95)" stroke-width="10"/><rect x="290" y="248" width="20" height="34"/><rect x="262" y="282" width="76" height="18" rx="4"/></g>',
    teacher: '<g fill="rgba(255,255,255,.92)"><circle cx="300" cy="180" r="44"/><path d="M220 330c0-60 36-96 80-96s80 36 80 96z"/><path d="M262 150c10-24 66-24 76 0z" fill="rgba(255,255,255,.6)"/></g>',
    lantern: '<g fill="rgba(255,215,100,.95)"><rect x="296" y="120" width="8" height="30"/><path d="M270 150h60l10 20h-80z"/><path d="M262 170h76v100a38 38 0 0 1-76 0z" opacity=".85"/><circle cx="300" cy="225" r="14" fill="#fff"/></g>'
  };

  function pattern(c) {
    return `<pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30 0l8 22 22 8-22 8-8 22-8-22L0 30l22-8z" fill="none" stroke="${c}" stroke-opacity=".18" stroke-width="1.2"/></pattern>`;
  }

  window.Art = {
    make(seed, icon, label, w = 600, h = 400) {
      const p = palettes[Math.abs(seed) % palettes.length];
      const ic = icons[icon] || icons.mosque;
      const txt = label ? `<text x="300" y="370" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-size="26" font-weight="600" fill="rgba(255,255,255,.95)">${label}</text>` : '';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient>${pattern(p[2])}</defs><rect width="600" height="400" fill="url(#g)"/><rect width="600" height="400" fill="url(#p)"/><circle cx="300" cy="225" r="150" fill="rgba(255,255,255,.06)"/>${ic}${txt}</svg>`;
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    },
    hero(seed) {
      const p = palettes[seed % palettes.length];
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient><pattern id="p" width="90" height="90" patternUnits="userSpaceOnUse"><path d="M45 0l12 33 33 12-33 12-12 33-12-33L0 45l33-12z" fill="none" stroke="${p[2]}" stroke-opacity=".16" stroke-width="1.5"/></pattern></defs><rect width="1600" height="700" fill="url(#g)"/><rect width="1600" height="700" fill="url(#p)"/><g fill="rgba(0,0,0,.18)" transform="translate(980 170)"><path d="M300 60c-90 40-130 110-130 200h260c0-90-40-160-130-200z"/><rect x="150" y="260" width="300" height="270"/><rect x="40" y="140" width="34" height="390"/><rect x="526" y="140" width="34" height="390"/><path d="M57 70l20 70h-40zM543 70l20 70h-40z"/><circle cx="300" cy="40" r="14"/></g></svg>`;
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
  };
})();
