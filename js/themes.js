const animePool = [
  'https://cdn.waifu.im/7649.jpg',
  'https://cdn.waifu.im/7407.jpg',
  'https://cdn.waifu.im/6536.jpg',
  'https://cdn.waifu.im/7812.jpg',
  'https://cdn.waifu.im/4352.jpeg'
];
let animeIdx = Number(localStorage.getItem('riichi_anime_idx') || 0);
let activeLayer = 0;

function makeAnimeFelt(url, idx) {
  const posX = (idx % 2 === 0) ? '78%' : '22%';
  return `radial-gradient(circle at ${posX} 26%, rgba(6,14,22,0.02) 0%, rgba(4,10,16,0.38) 88%), url("${url}") ${posX} 22% / 132% auto no-repeat`;
}

const THEMES = [
  { name: 'Изумруд', sw: '#183d46', felt: 'radial-gradient(circle at 50% 45%, #183d46 0%, #0d242a 70%, #071418 100%)', comp: 'linear-gradient(145deg, rgba(11,28,34,0.45), rgba(19,44,53,0.52))' },
  { name: 'Сапфир', sw: '#1e3a8a', felt: 'radial-gradient(circle at 50% 45%, #1e3a8a 0%, #0f172a 72%, #060b16 100%)', comp: 'linear-gradient(145deg, rgba(15,23,42,0.45), rgba(30,41,59,0.52))' },
  { name: 'Император', sw: '#7f1d1d', felt: 'radial-gradient(circle at 50% 45%, #6b1616 0%, #380a0a 72%, #1a0404 100%)', comp: 'linear-gradient(145deg, rgba(43,8,8,0.45), rgba(69,10,10,0.52))' },
  { name: 'Сакура', sw: '#581c87', felt: 'radial-gradient(circle at 50% 45%, #4c1d95 0%, #2e1065 70%, #13052b 100%)', comp: 'linear-gradient(145deg, rgba(30,11,54,0.45), rgba(59,7,100,0.52))' },
  { name: 'Нефрит', sw: '#15803d', felt: 'radial-gradient(circle at 50% 45%, #166534 0%, #0f3f22 70%, #062111 100%)', comp: 'linear-gradient(145deg, rgba(7,38,20,0.45), rgba(20,83,45,0.52))' },
  { name: 'Обсидиан', sw: '#27272a', felt: 'radial-gradient(circle at 50% 45%, #27272a 0%, #18181b 70%, #09090b 100%)', comp: 'linear-gradient(145deg, rgba(18,18,21,0.45), rgba(39,39,42,0.52))' },
  { name: 'Татами', sw: '#78350f', felt: 'radial-gradient(circle at 50% 45%, #613d1c 0%, #3d240e 72%, #1f1105 100%)', comp: 'linear-gradient(145deg, rgba(41,22,7,0.45), rgba(66,32,6,0.52))' },
  { name: 'Бездна', sw: '#0e7490', felt: 'radial-gradient(circle at 50% 45%, #0e7490 0%, #164e63 68%, #08232e 100%)', comp: 'linear-gradient(145deg, rgba(8,47,73,0.45), rgba(12,74,110,0.52))' },
  { name: '🔥 Хот', sw: '#ec4899', felt: makeAnimeFelt(animePool[0], 0), comp: 'linear-gradient(145deg, rgba(10,22,32,0.34), rgba(16,34,48,0.40))' }
];
let curTheme = 0;

function crossfadeToFelt(feltCSS) {
  const layerA = document.getElementById('bg-fade-a'), layerB = document.getElementById('bg-fade-b');
  const nextL = activeLayer === 0 ? layerB : layerA;
  const currL = activeLayer === 0 ? layerA : layerB;
  nextL.style.background = feltCSS;
  requestAnimationFrame(() => { nextL.style.opacity = '1'; currL.style.opacity = '0'; });
  activeLayer = 1 - activeLayer;
}

function transitionToAnimeArt(nextIndex) {
  if (!animePool.length) return;
  animeIdx = (nextIndex + animePool.length) % animePool.length;
  localStorage.setItem('riichi_anime_idx', animeIdx);
  const url = animePool[animeIdx];
  const img = new Image();
  img.onload = () => {
    const felt = makeAnimeFelt(url, animeIdx);
    THEMES[8].felt = felt;
    if (curTheme === 8) crossfadeToFelt(felt);
    const nxt = new Image();
    nxt.src = animePool[(animeIdx + 1) % animePool.length];
  };
  img.onerror = () => {
    animePool.splice(animeIdx, 1);
    if (animePool.length) transitionToAnimeArt(animeIdx);
  };
  img.src = url;
}

let requestedArt=false;
function requestThemeImages() {
  if(requestedArt) return;
  requestedArt=true;
  const urls = [
    'https://danbooru.donmai.us/posts.json?tags=mahjong_soul+swimsuit+rating:sensitive&limit=30',
    'https://danbooru.donmai.us/posts.json?tags=azur_lane+bikini+cleavage+rating:sensitive&limit=30',
    'https://danbooru.donmai.us/posts.json?tags=large_breasts+bikini+cleavage+solo+rating:sensitive&limit=30'
  ];
  Promise.all(urls.map(u => fetch(u).then(r => r.ok ? r.json() : []).catch(() => []))).then(lists => {
    const found = [];
    lists.flat().forEach(p => {
      if (p && p.image_height >= p.image_width * 0.85) {
        const hd = p.file_url || p.large_file_url;
        if (hd && /\.(jpg|jpeg|png|webp)$/i.test(hd)) found.push(hd);
      }
    });
    found.sort(() => Math.random() - 0.5);
    found.forEach(u => { if (!animePool.includes(u)) animePool.unshift(u); });
    if (curTheme === 8 && found.length) transitionToAnimeArt(0);
  });
}

function renderThemeLists() {
  const chipsHTML = THEMES.map((t, i) =>
    `<button class="th-chip ${i === curTheme ? 'active' : ''}" style="background:${t.sw}" data-th="${i}">${t.name}</button>`
  ).join('');
  const menuGrid = document.getElementById('theme-menu-grid');
  if (menuGrid) menuGrid.innerHTML = chipsHTML;
  const pop = document.getElementById('theme-pop');
  if (pop) {
    pop.innerHTML = `
      <div class="tp-title"><span>Выберите оформление стола:</span><span style="color:#94a3b8;font-weight:500;">Авто 13с для 🔥</span></div>
      <div class="tp-grid">${chipsHTML}</div>
    `;
  }
}

function applyTheme(idx) {
  curTheme = (idx + THEMES.length) % THEMES.length;
  const th = THEMES[curTheme];
  document.documentElement.style.setProperty('--comp-bg', th.comp);
  if (curTheme === 8) { requestThemeImages(); transitionToAnimeArt(animeIdx); }
  else crossfadeToFelt(th.felt);
  renderThemeLists();
}

setInterval(() => {
  if (curTheme === 8 && document.getElementById('main-menu').classList.contains('hide')) {
    transitionToAnimeArt(animeIdx + 1);
  }
}, 13000);
