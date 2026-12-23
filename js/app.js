import { initQuran } from './quran.js?v=2';

const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbyGv9ebmYZmyN-xHCxkFOrs1AfuQ3usOSpMlHx_1YCP3R09grid1RACl3umc7Ub5TrOKg/exec';
const CACHE_KEY = 'ipari_data_v15';
const THEME_KEY = 'ipari_theme';
const LIKES_KEY = 'ipari_social_likes';
const SAVES_KEY = 'ipari_social_saves';
const FRIENDS_KEY = 'ipari_social_friends';
const YOUTUBE_FALLBACK_URL = '';

const OFFICIAL_TRACKS = [
  { id: 'ipari', title: 'Lagu IPARI', subtitle: 'Mars & Hymne Resmi IPARI', url: './lagu-ipari.mp3', file: 'Lagu-IPARI.mp3' },
  { id: 'kemenag', title: 'Mars Kementerian Agama', subtitle: 'Kementerian Agama RI', url: './lagu-kemenag.mp3', file: 'Lagu-Kemenag.mp3' },
  { id: 'indonesia', title: 'Indonesia Raya', subtitle: 'Lagu Kebangsaan Indonesia', url: './indonesia-raya.mp3', file: 'Indonesia-Raya.mp3' }
];

const TIM_IT_IDS = ['IPARI-BKL-074','IPARI-BKL-053','IPARI-BKL-005','IPARI-BKL-022','IPARI-BKL-050','IPARI-BKL-011','IPARI-BKL-004'];

const S = {
  data: null,
  route: 'beranda',
  theme: localStorage.getItem(THEME_KEY) || 'light',
  memberMode: 'struktur',
  memberKua: 'semua',
  kegiatanFilter: 'semua',
  unduhanCat: 'semua',
  likes: JSON.parse(localStorage.getItem(LIKES_KEY) || '{}'),
  saves: JSON.parse(localStorage.getItem(SAVES_KEY) || '{}'),
  friends: JSON.parse(localStorage.getItem(FRIENDS_KEY) || '[]'),
  sp: { index: 0, playing: false }
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = str => String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formatRp = num => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num || 0);
const initials = name => String(name || '?').trim().split(/\s+/).slice(0,2).map(w => w[0] || '').join('').toUpperCase() || '?';
const shortName = name => String(name || '').split(',')[0].trim();

function safeUrl(raw, { allowRelative = false, allowTel = false } = {}) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (allowRelative && (s.startsWith('./') || s.startsWith('/')) && !s.startsWith('//')) return s;
  if (allowTel && /^tel:[+\d\s().-]+$/i.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
  } catch (e) {}
  return '';
}

const getKValue = (obj, keywords) => {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return '';
  const keys = Object.keys(obj);
  for (const k of keywords) {
    const found = keys.find(key => key.toLowerCase().includes(k.toLowerCase()));
    if (found && obj[found] !== undefined && obj[found] !== null && obj[found] !== '') return obj[found];
  }
  return '';
};

const VERIFIED_SVG = `<svg class="verified-badge" viewBox="0 0 24 24" fill="currentColor" aria-label="Terverifikasi"><path d="M12 2l2.39 1.98 3.09-.24.84 2.98 2.68 1.56-.97 2.94 1.37 2.78-2.36 2.02-.38 3.07-3.03.65-1.92 2.43L12 20.9l-2.71 1.27-1.92-2.43-3.03-.65-.38-3.07L1.6 14l1.37-2.78-.97-2.94 2.68-1.56.84-2.98 3.09.24L12 2zm-1.2 13.1l5.2-5.2-1.4-1.4-3.8 3.8-1.8-1.8-1.4 1.4 3.2 3.2z"/></svg>`;

const ICONS = {
  users: '<circle cx="9" cy="8" r="3"/><path d="M2.5 20c1-3.4 3.6-5 6.5-5s5.5 1.6 6.5 5"/><circle cx="17" cy="9" r="2.4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  wallet: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  download: '<path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  book: '<path d="M4 4h9a3 3 0 0 1 3 3v14H7a3 3 0 0 1-3-3z"/><path d="M20 4h-4a3 3 0 0 0-3 3v14h4a3 3 0 0 0 3-3z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  share: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  layers: '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  prev: '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/>',
  next: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
};
const svgIc = (name, size = 14) => `<svg width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">${ICONS[name] || ''}</svg>`;

let _toastTimer = null;
function toast(msg) {
  document.querySelectorAll('.toast-pill').forEach(el => el.remove());
  clearTimeout(_toastTimer);
  const t = document.createElement('div');
  t.className = 'toast-pill';
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  _toastTimer = setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 260); }, 2500);
}

// ==================== SPOTIFY WIDGET ====================
const bgmEl = $('#bgm-audio');
bgmEl.volume = 0.25;

function pauseBgm() {
  if (!bgmEl.paused) { bgmEl.pause(); S.sp.playing = false; syncSpotifyUI(); }
}

const quranMod = initQuran({ S, $, $$, esc, safeUrl, ICONS, svgIc, toast, pauseBgm });

function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}
function getActiveTrack() { return OFFICIAL_TRACKS[S.sp.index] || OFFICIAL_TRACKS[0]; }

function syncSpotifyUI() {
  const card = $('#sp-card'), track = getActiveTrack(), playing = S.sp.playing && !bgmEl.paused;
  if (card) card.classList.toggle('playing', playing);
  if ($('#sp-title')) $('#sp-title').textContent = track.title;
  if ($('#sp-sub')) $('#sp-sub').textContent = track.subtitle;
  if ($('#sp-dl')) { $('#sp-dl').href = track.url; $('#sp-dl').setAttribute('download', track.file); }
  if ($('#sp-play-icon')) $('#sp-play-icon').innerHTML = playing ? ICONS.pause : ICONS.play;
  if ($('#sp-cur')) $('#sp-cur').textContent = fmtTime(bgmEl.currentTime);
  if ($('#sp-dur')) $('#sp-dur').textContent = fmtTime(bgmEl.duration);
  if ($('#sp-seek') && bgmEl.duration > 0) $('#sp-seek').value = Math.round((bgmEl.currentTime / bgmEl.duration) * 100);
  $$('.sp-track-row').forEach((row, i) => row.classList.toggle('active', i === S.sp.index));
  $$('[data-unduh-play]').forEach(btn => {
    const active = playing && Number(btn.dataset.unduhPlay) === S.sp.index;
    btn.innerHTML = `${svgIc(active ? 'pause' : 'play', 13)}<span>${active ? 'Jeda' : 'Putar'}</span>`;
  });
}

function spSelect(idx, autoPlay = true) {
  S.sp.index = (idx + OFFICIAL_TRACKS.length) % OFFICIAL_TRACKS.length;
  const track = getActiveTrack();
  if (bgmEl.dataset.src !== track.url) { bgmEl.dataset.src = track.url; bgmEl.src = track.url; }
  if (autoPlay) {
    if (S.audio.isPlaying) quranMod.audioStop();
    bgmEl.play().then(() => { S.sp.playing = true; syncSpotifyUI(); })
      .catch(() => { S.sp.playing = false; syncSpotifyUI(); toast(`File ${track.url.replace('./','')} belum tersedia`); });
  } else syncSpotifyUI();
}
function spToggle() {
  const track = getActiveTrack();
  if (bgmEl.dataset.src !== track.url) { spSelect(S.sp.index, true); return; }
  if (S.sp.playing && !bgmEl.paused) { bgmEl.pause(); S.sp.playing = false; syncSpotifyUI(); }
  else {
    if (S.audio.isPlaying) quranMod.audioStop();
    bgmEl.play().then(() => { S.sp.playing = true; syncSpotifyUI(); })
      .catch(() => { S.sp.playing = false; syncSpotifyUI(); toast(`File ${track.url.replace('./','')} belum tersedia`); });
  }
}
const spPrev = () => spSelect(S.sp.index - 1, true);
const spNext = () => spSelect(S.sp.index + 1, true);

bgmEl.addEventListener('timeupdate', syncSpotifyUI);
bgmEl.addEventListener('loadedmetadata', syncSpotifyUI);
bgmEl.addEventListener('ended', spNext);
bgmEl.addEventListener('error', () => { S.sp.playing = false; syncSpotifyUI(); });

function spotifyWidgetHTML() {
  const track = getActiveTrack(), playing = S.sp.playing && !bgmEl.paused;
  return `
    <article class="spotify-card ${playing ? 'playing' : ''}" id="sp-card">
      <div class="sp-top">
        <img src="https://drive.google.com/thumbnail?id=1Q8-v_by8l2iXl4pKhAUyztSoiakhjVGS&sz=w192" class="sp-art" alt="IPARI" referrerpolicy="no-referrer">
        <div class="sp-meta">
          <div class="sp-badge"><span class="sp-eq"><i></i><i></i><i></i></span><span>Audio Resmi IPARI</span></div>
          <div class="sp-title" id="sp-title">${esc(track.title)}</div>
          <div class="sp-sub" id="sp-sub">${esc(track.subtitle)}</div>
        </div>
        <a id="sp-dl" href="${esc(track.url)}" download="${esc(track.file)}" target="_blank" rel="noopener" class="sp-dl-btn" title="Unduh MP3">${svgIc('download', 17)}</a>
      </div>
      <div class="sp-progress-wrap">
        <span class="sp-time" id="sp-cur">${fmtTime(bgmEl.currentTime)}</span>
        <input type="range" class="sp-seek" id="sp-seek" min="0" max="100" value="0" aria-label="Posisi lagu">
        <span class="sp-time" id="sp-dur" style="text-align:right;">${fmtTime(bgmEl.duration)}</span>
      </div>
      <div class="sp-controls">
        <button class="sp-ctrl-btn" data-act="sp-prev" title="Sebelumnya">${svgIc('prev', 18)}</button>
        <button class="sp-play-btn" data-act="sp-toggle" title="Putar / Jeda"><svg id="sp-play-icon" width="20" height="20" fill="currentColor" viewBox="0 0 24 24">${playing ? ICONS.pause : ICONS.play}</svg></button>
        <button class="sp-ctrl-btn" data-act="sp-next" title="Berikutnya">${svgIc('next', 18)}</button>
      </div>
      <div class="sp-tracks">
        ${OFFICIAL_TRACKS.map((t, i) => `
          <div class="sp-track-row ${i === S.sp.index ? 'active' : ''}" data-act="sp-select" data-idx="${i}">
            <span class="sp-track-num">${i + 1}</span>
            <div class="sp-track-info"><div class="sp-track-name">${esc(t.title)}</div><div class="sp-track-sub">${esc(t.subtitle)}</div></div>
            <a href="${esc(t.url)}" download="${esc(t.file)}" target="_blank" rel="noopener" class="sp-track-dl" title="Unduh ${esc(t.title)}">${svgIc('download', 13)}</a>
          </div>
        `).join('')}
      </div>
    </article>`;
}

// ==================== AVATAR & COVER HELPERS ====================
function memberAvatarHTML(id, name, spreadsheetFoto = '', cls = '', style = '') {
  const cleanId = String(id || '').trim();
  const githubSrc = cleanId ? `./foto/${encodeURIComponent(cleanId)}.webp` : '';
  const fbSrc = TIM_IT_IDS.includes(cleanId) ? '' : safeUrl(spreadsheetFoto, { allowRelative: true });
  let imgTag = '';
  if (githubSrc) {
    imgTag = `<img src="${esc(githubSrc)}" data-av="1" data-fb="${esc(fbSrc)}" referrerpolicy="no-referrer" alt="${esc(shortName(name))}" loading="lazy">`;
  } else if (fbSrc) {
    imgTag = `<img src="${esc(fbSrc)}" data-av="1" referrerpolicy="no-referrer" alt="${esc(shortName(name))}" loading="lazy">`;
  }
  return `<div class="av-box ${cls}" style="${style}"><span>${esc(initials(name))}</span>${imgTag}</div>`;
}

function normalizeDriveImage(raw) {
  const s = String(raw || '').trim();
  const m = s.match(/\/d\/([A-Za-z0-9_-]+)/) || s.match(/[?&]id=([A-Za-z0-9_-]+)/);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`;
  return safeUrl(s, { allowRelative: true });
}
function getGalleryCover(profil, keys, fallbackPath) {
  const fromSheet = getKValue(profil, keys);
  const url = fromSheet ? normalizeDriveImage(fromSheet) : '';
  return url || fallbackPath;
}

// ==================== INTERAKSI SOSIAL ====================
function toggleLike(postId, btn) {
  const active = !S.likes[postId];
  S.likes[postId] = active;
  localStorage.setItem(LIKES_KEY, JSON.stringify(S.likes));
  btn.classList.toggle('liked', active);
  const countEl = btn.querySelector('.like-count');
  if (countEl) countEl.textContent = Number(btn.dataset.base || 0) + (active ? 1 : 0);
}

function toggleSave(itemId, btn, title, route) {
  const exists = !!S.saves[itemId];
  if (exists) { delete S.saves[itemId]; toast(`${title} dihapus dari Tersimpan`); }
  else { S.saves[itemId] = { id: itemId, title, route, ts: Date.now() }; toast(`${title} disimpan ke Tersimpan`); }
  localStorage.setItem(SAVES_KEY, JSON.stringify(S.saves));
  if (btn) { btn.classList.toggle('saved', !exists); if (btn.classList.contains('react-btn')) btn.classList.toggle('bookmarked', !exists); }
}

function openSavedAction(id, route) {
  if (id === 'post-iuran') return openIuran();
  if (route === 'rutan' || route === 'polres') return openBinrohtal(route);
  if (route) navigate(route);
}

function shareText(text) {
  if (navigator.share) navigator.share({ title: 'MyIPARI (@iparibangkalan)', text, url: location.href }).catch(() => {});
  else navigator.clipboard?.writeText(`${text}\n${location.href}`).then(() => toast('Info disalin ke clipboard'));
}

function toggleFriend(memberId, name) {
  const exists = S.friends.includes(memberId);
  S.friends = exists ? S.friends.filter(id => id !== memberId) : [...S.friends, memberId];
  localStorage.setItem(FRIENDS_KEY, JSON.stringify(S.friends));
  toast(exists ? `${shortName(name)} dihapus dari Teman Saya` : `${shortName(name)} ditambahkan ke Teman Saya`);
  $$('[data-friend-btn]').forEach(b => {
    if (b.dataset.friendBtn === memberId) {
      b.classList.toggle('following', !exists);
      b.textContent = !exists ? 'Teman ✓' : '+ Teman';
    }
  });
  if (S.route === 'cari' && S.memberMode === 'teman') renderDirectory('#cari-list', '#cari-search', '#cari-kua-select', '#cari-count');
}

function openQuranTab(mode) { S.quran.listMode = mode; navigate('alquran'); }
function goDirectory(mode) { S.memberMode = mode; navigate('cari'); }
function navigate(route) { location.hash = route; }

// ==================== INIT, THEME, FETCH, ROUTER ====================
function setTheme(t) {
  S.theme = t;
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem(THEME_KEY, t);
  document.querySelector('meta[name="theme-color"]').content = t === 'dark' ? '#080a0f' : '#ffffff';
  $('#theme-icon').innerHTML = t === 'dark'
    ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
    : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
}

async function fetchData(force = false) {
  if (!force) {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) { try { S.data = JSON.parse(cached); render(); } catch(e) {} }
  }
  try {
    const res = await fetch(GAS_API_URL + (force ? '?action=refresh' : ''));
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = JSON.parse(await res.text());
    const fetchedData = json.data || json;
    if (!fetchedData.profil) throw new Error("Format data profil tidak ditemukan.");
    S.data = fetchedData;
    localStorage.setItem(CACHE_KEY, JSON.stringify(S.data));
    render();
    if (force) toast('Feed @iparibangkalan diperbarui');
  } catch (e) {
    if (!S.data) {
      $('#app').innerHTML = `<div class="social-card" style="text-align:center; padding:28px;"><h3 style="color:var(--danger); margin-bottom:8px;">Gagal Memuat Data</h3><p class="text-muted">${esc(e.message)}</p><button class="post-pill-btn" style="margin-top:16px;" data-act="reload">Muat Ulang</button></div>`;
    } else if (force) toast('Gagal menyegarkan data');
  }
}

function render() {
  try {
    $$('#bottom-nav [data-go]').forEach(el => el.classList.toggle('active', el.dataset.go === S.route));
    if (S.route === 'alquran') { quranMod.viewAlQuran(); return; }
    if (S.route === 'surat') { viewSurat(); return; }
    if (!S.data) return;
    window.scrollTo(0, 0);
    const routes = { beranda: viewBeranda, cari: viewCari, profil: viewProfil, pengurus: viewPengurus, kua: viewKUA, kegiatan: viewKegiatan, unduhan: viewUnduhan };
    (routes[S.route] || viewBeranda)();
  } catch (err) {
    $('#app').innerHTML = `<div class="social-card" style="text-align:center; padding:24px;"><h3 style="color:var(--danger); margin-bottom:8px;">Terjadi Kesalahan Tampilan</h3><p class="text-muted">${esc(err.message)}</p><button class="post-pill-btn" style="margin-top:14px;" data-act="reload">Muat Ulang</button></div>`;
  }
}

function bindGlobalEvents() {
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.classList.contains('bg-photo')) { img.style.display = 'none'; return; }
    if (img.dataset.av === '1') {
      const fb = safeUrl(img.dataset.fb, { allowRelative: true });
      if (!img.dataset.fbTried && fb) { img.dataset.fbTried = '1'; img.src = fb; }
      else img.remove();
    }
  }, true);

  document.body.addEventListener('click', (e) => {
    if (e.target.closest('a.sp-track-dl')) return;

    const actEl = e.target.closest('[data-act]');
    if (actEl) {
      const act = actEl.dataset.act;
      if (act === 'sp-prev') spPrev();
      else if (act === 'sp-toggle') spToggle();
      else if (act === 'sp-next') spNext();
      else if (act === 'sp-select') spSelect(Number(actEl.dataset.idx), true);
      else if (act === 'unduh-play') {
        const idx = Number(actEl.dataset.idx);
        if (S.sp.playing && !bgmEl.paused && S.sp.index === idx) spToggle();
        else spSelect(idx, true);
      }
      else if (act === 'open-keuangan') openKeuangan();
      else if (act === 'open-binrohtal') openBinrohtal(actEl.dataset.loc || 'semua', actEl.dataset.focus === '1');
      else if (act === 'open-iuran') openIuran(actEl.dataset.focus === '1');
      else if (act === 'open-member') openMember(actEl.dataset.id);
      else if (act === 'open-kua') openKUA(actEl.dataset.id);
      else if (act === 'open-bidang') openBidang(actEl.dataset.id);
      else if (act === 'toggle-like') toggleLike(actEl.dataset.id, actEl);
      else if (act === 'toggle-save') toggleSave(actEl.dataset.id, actEl, actEl.dataset.title, actEl.dataset.route);
      else if (act === 'remove-saved') { toggleSave(actEl.dataset.id, null, actEl.dataset.title, actEl.dataset.route); viewProfil(); }
      else if (act === 'open-saved') openSavedAction(actEl.dataset.id, actEl.dataset.route);
      else if (act === 'share') shareText(actEl.dataset.text || '');
      else if (act === 'toggle-friend') toggleFriend(actEl.dataset.id, actEl.dataset.name);
      else if (act === 'quran-tab') openQuranTab(actEl.dataset.mode);
      else if (act === 'go-dir') goDirectory(actEl.dataset.mode);
      else if (act === 'copy-text') {
        if (actEl.dataset.text) navigator.clipboard?.writeText(actEl.dataset.text).then(() => toast(actEl.dataset.msg || 'Disalin'));
      }
      else if (act === 'close-modal') $('#modal-overlay').classList.remove('active');
      else if (act === 'reload') location.reload();
      return;
    }

    if (e.target.closest('a')) return;
    const goEl = e.target.closest('[data-go]');
    if (goEl) { e.preventDefault(); navigate(goEl.dataset.go); }
  });
}

function init() {
  setTheme(S.theme);
  bindGlobalEvents();
  $('#btn-theme').onclick = () => setTheme(S.theme === 'dark' ? 'light' : 'dark');
  $('#btn-refresh').onclick = (e) => {
    const svg = e.currentTarget.querySelector('svg');
    svg.style.animation = 'spin 1s linear infinite';
    fetchData(true).finally(() => svg.style.animation = '');
  };
  window.addEventListener('hashchange', () => {
    const r = location.hash.replace('#', '') || 'beranda';
    if (r !== S.route) { S.route = r; render(); }
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }
  S.route = location.hash.replace('#', '') || 'beranda';
  $('#app').innerHTML = `<div class="fade-in"><div class="skeleton" style="height:92px; margin-bottom:14px;"></div><div class="skeleton" style="height:280px; margin-bottom:14px;"></div><div class="skeleton" style="height:180px;"></div></div>`;
  fetchData(false);
}

// ==================== MEDSOS FOOTER ====================
function normalizeSocialUrl(raw) {
  const s = String(raw || '').trim();
  if (/^https?:\/\//i.test(s)) return safeUrl(s);
  return /^(www\.|facebook\.com|fb\.com|instagram\.com|tiktok\.com|youtube\.com|youtu\.be|twitter\.com|x\.com|wa\.me)/i.test(s) ? safeUrl('https://' + s) : '';
}
function renderSocials(p) {
  const socials = [
    { keys: ['facebook', 'fb'], icon: '<path d="M12 2.04C6.5 2.04 2 6.53 2 12.06C2 17.06 5.66 21.21 10.44 21.96V14.96H7.9V12.06H10.44V9.85C10.44 7.34 11.93 5.96 14.22 5.96C15.31 5.96 16.45 6.15 16.45 6.15V8.62H15.19C13.95 8.62 13.56 9.39 13.56 10.18V12.06H16.34L15.89 14.96H13.56V21.96A10 10 0 0 0 22 12.06C22 6.53 17.5 2.04 12 2.04Z"/>', color: 'social-fb', name: 'Facebook' },
    { keys: ['instagram', 'ig'], icon: '<path d="M7.8 2H16.2C19.4 2 22 4.6 22 7.8V16.2C22 19.4 19.4 22 16.2 22H7.8C4.6 22 2 19.4 2 16.2V7.8C2 4.6 4.6 2 7.8 2M7.6 4C5.6 4 4 5.6 4 7.6V16.4C4 18.4 5.6 20 7.6 20H16.4C18.4 20 20 18.4 20 16.4V7.6C20 5.6 18.4 4 16.4 4H7.6M17.25 5.5C17.94 5.5 18.5 6.06 18.5 6.75C18.5 7.44 17.94 8 17.25 8C16.56 8 16 7.44 16 6.75C16 6.06 16.56 5.5 17.25 5.5M12 7C14.76 7 17 9.24 17 12C17 14.76 14.76 17 12 17C9.24 17 7 14.76 7 12C7 9.24 9.24 7 12 7M12 9C10.34 9 9 10.34 9 12C9 13.66 10.34 15 12 15C13.66 15 15 13.66 15 12C15 10.34 13.66 9 12 9Z"/>', color: 'social-ig', name: 'Instagram' },
    { keys: ['tiktok'], icon: '<path d="M12.5 2H15.5V6.5C16.8 5.8 18.3 5.8 20 6.5V9.5C19 9 17.8 8.8 16.5 9.2V15.5C16.5 19 14 21 10.5 21C7.5 21 5 18.8 5 15.5C5 12 8 10.5 11 11V14C10 13.5 8.5 14 8.5 15.5C8.5 17 9.5 18 11 18C12.5 18 13.5 17 13.5 15.5V2Z"/>', color: 'social-tt', name: 'TikTok' },
    { keys: ['youtube', 'yt'], fallback: YOUTUBE_FALLBACK_URL, icon: '<path d="M21.58 7.19c-.23-.86-.91-1.54-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42c-.86.23-1.54.91-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81c.23.86.91 1.54 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42c.86-.23 1.54-.91 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81zM10 15V9l5.2 3-5.2 3z"/>', color: 'social-yt', name: 'YouTube' },
    { keys: ['twitter', 'x'], icon: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>', color: 'social-tw', name: 'Twitter' },
    { keys: ['whatsapp', 'wa'], icon: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>', color: 'social-wa', name: 'WhatsApp' },
    { keys: ['website', 'web'], icon: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>', color: 'social-web', name: 'Website' }
  ];
  const entries = Object.entries(p || {});
  return socials.map(s => {
    const found = entries.find(([k]) => s.keys.some(a => k.trim().toLowerCase() === a || k.trim().toLowerCase().includes(a)));
    const url = normalizeSocialUrl((found && found[1]) || s.fallback || '');
    return url ? `<a href="${esc(url)}" target="_blank" rel="noopener" class="social-icon ${s.color}" title="${s.name}" aria-label="${s.name}"><svg width="19" height="19" fill="currentColor" viewBox="0 0 24 24">${s.icon}</svg></a>` : '';
  }).join('');
}

// ==================== DIREKTORI & STORIES ====================
function getStrukturOrderMap() {
  const pengurus = Array.isArray(S.data?.pengurus) ? S.data.pengurus : [];
  const bidangList = Array.isArray(S.data?.bidang) ? S.data.bidang : [];
  const map = new Map();
  pengurus.forEach((p, idx) => {
    if (!p || !p.idAnggota || map.has(p.idAnggota)) return;
    const isInti = p.bidang === 'INTI', isDewan = p.bidang === 'DEWAN', bObj = bidangList.find(b => b.id === p.bidang);
    map.set(p.idAnggota, { rank: isInti ? 0 : (isDewan ? 1 : 2), idx, jabatan: p.jabatan || '', bidangLabel: isInti ? 'Pengurus Inti' : (isDewan ? 'Dewan' : (bObj ? bObj.id : (p.bidang || 'Bidang'))) });
  });
  return map;
}

function getOrderedMembersForStories() {
  const anggota = Array.isArray(S.data?.anggota) ? S.data.anggota : [];
  const sMap = getStrukturOrderMap();
  return [...anggota].sort((a, b) => (sMap.has(a.id) ? 0 : 1) - (sMap.has(b.id) ? 0 : 1) || (a.foto ? 0 : 1) - (b.foto ? 0 : 1) || (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' }));
}

function threadRowHTML(m, strukturInfo = null) {
  const isFriend = S.friends.includes(m.id);
  const roleText = strukturInfo?.jabatan || m.pengurusJabatan || m.kua || m.jabatan || '-';
  const tag = strukturInfo ? `<span class="role-tag">${esc(strukturInfo.bidangLabel)}</span>` : '';
  const waHref = safeUrl(m.waLink);
  return `
    <div class="thread-row">
      ${memberAvatarHTML(m.id, m.nama, m.foto, '', 'width:42px; height:42px; font-size:13px;')}
      <div class="thread-info" data-act="open-member" data-id="${esc(m.id)}">
        <div class="thread-name"><span>${esc(shortName(m.nama))}</span>${strukturInfo ? VERIFIED_SVG : ''}</div>
        <div class="thread-sub">${tag} ${esc(roleText)}</div>
      </div>
      <button class="post-pill-btn ${isFriend ? 'following' : 'soft'}" data-friend-btn="${esc(m.id)}" data-act="toggle-friend" data-id="${esc(m.id)}" data-name="${esc(m.nama)}">${isFriend ? 'Teman ✓' : '+ Teman'}</button>
      ${waHref ? `<a href="${esc(waHref)}" target="_blank" rel="noopener" class="wa-circle" title="WhatsApp">${svgIc('phone', 14)}</a>` : ''}
    </div>`;
}

function renderDirectory(containerSel, searchSel, kuaSel, countSel) {
  const container = $(containerSel), kuaSelect = $(kuaSel), countEl = $(countSel);
  if (!container) return;
  const anggota = Array.isArray(S.data?.anggota) ? S.data.anggota : [];
  const q = ($(searchSel)?.value || '').trim().toLowerCase();
  const sMap = getStrukturOrderMap();
  const isInStruktur = m => sMap.has(m.id) || Boolean(m.pengurusBidang || m.pengurusJabatan);
  const getStrukturInfo = m => sMap.get(m.id) || (m.pengurusBidang || m.pengurusJabatan ? { rank: m.pengurusBidang === 'INTI' ? 0 : (m.pengurusBidang === 'DEWAN' ? 1 : 2), idx: 999, jabatan: m.pengurusJabatan || m.jabatan, bidangLabel: m.pengurusBidang || 'Struktur' } : null);
  const matchQuery = m => !q || `${m.nama} ${m.jabatan} ${m.pengurusJabatan} ${m.kua} ${m.nip}`.toLowerCase().includes(q);
  if (kuaSelect) kuaSelect.style.display = S.memberMode === 'kecamatan' ? 'block' : 'none';

  let html = '', total = 0;
  if (S.memberMode === 'struktur') {
    const strukturList = anggota.filter(m => isInStruktur(m) && matchQuery(m)).sort((a, b) => {
      const sa = getStrukturInfo(a), sb = getStrukturInfo(b);
      return (sa.rank - sb.rank) || (sa.idx - sb.idx) || (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' });
    });
    if (q) {
      const others = anggota.filter(m => !isInStruktur(m) && matchQuery(m)).sort((a, b) => (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' }));
      total = strukturList.length + others.length;
      if (strukturList.length) html += `<div class="group-divider">Struktur & Bidang (${strukturList.length})</div>` + strukturList.map(m => threadRowHTML(m, getStrukturInfo(m))).join('');
      if (others.length) html += `<div class="group-divider">Penyuluh Lainnya (${others.length})</div>` + others.map(m => threadRowHTML(m, null)).join('');
    } else {
      total = strukturList.length;
      if (strukturList.length) html += `<div class="group-divider">Struktur & Bidang (${strukturList.length})</div>` + strukturList.map(m => threadRowHTML(m, getStrukturInfo(m))).join('');
    }
  } else if (S.memberMode === 'kecamatan') {
    const filtered = anggota.filter(m => (S.memberKua === 'semua' || (m.kua || 'Lainnya') === S.memberKua) && matchQuery(m));
    total = filtered.length;
    const groups = new Map();
    filtered.forEach(m => { const k = m.kua || 'Lainnya'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); });
    [...groups.keys()].sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' })).forEach(kuaName => {
      const list = groups.get(kuaName).sort((a, b) => (isInStruktur(a) ? 0 : 1) - (isInStruktur(b) ? 0 : 1) || (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' }));
      html += `<div class="group-divider">${esc(kuaName)} (${list.length})</div>` + list.map(m => threadRowHTML(m, getStrukturInfo(m))).join('');
    });
  } else if (S.memberMode === 'teman') {
    const friendList = anggota.filter(m => S.friends.includes(m.id) && matchQuery(m)).sort((a, b) => (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' }));
    total = friendList.length;
    html += friendList.map(m => threadRowHTML(m, getStrukturInfo(m))).join('');
  } else {
    const allSorted = anggota.filter(matchQuery).sort((a, b) => (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' }));
    total = allSorted.length;
    html += allSorted.map(m => threadRowHTML(m, getStrukturInfo(m))).join('');
  }
  if (countEl) countEl.textContent = `${total} orang`;
  container.innerHTML = html || `<div class="text-muted" style="text-align:center; padding:24px;">${S.memberMode === 'teman' ? 'Belum ada teman tersimpan.' : 'Penyuluh tidak ditemukan.'}</div>`;
}

function storiesStripHTML() {
  const members = getOrderedMembersForStories().slice(0, 22);
  return `
    <section class="stories-wrap" aria-label="Stories Penyuluh">
      <div class="stories-strip">
        <div class="story-item" data-go="profil">
          <div class="story-ring"><div class="av-box story-avatar-inner" style="background:#fff; padding:4px;"><img src="https://drive.google.com/thumbnail?id=1Q8-v_by8l2iXl4pKhAUyztSoiakhjVGS&sz=w192" alt="iparibangkalan" referrerpolicy="no-referrer" style="position:static;"></div><span class="story-badge-plus">+</span></div>
          <div class="story-name">iparibangkalan</div>
        </div>
        ${members.map((m, i) => `<div class="story-item" data-act="open-member" data-id="${esc(m.id)}"><div class="story-ring ${i < 10 ? '' : 'plain'}">${memberAvatarHTML(m.id, m.nama, m.foto, 'story-avatar-inner', 'width:100%; height:100%; font-size:15px;')}</div><div class="story-name">${esc(shortName(m.nama).split(' ')[0])}</div></div>`).join('')}
        <div class="story-item" data-go="cari"><div class="story-ring all"><div class="av-box story-avatar-inner" style="background:var(--surface-soft); color:var(--accent); border:none;">${svgIc('arrowRight', 22)}</div></div><div class="story-name" style="color:var(--accent);">Semua</div></div>
      </div>
    </section>`;
}

function footerHTML(p, anggota) {
  const timMembers = anggota.filter(a => TIM_IT_IDS.includes(a.id));
  const timHtml = timMembers.length ? `<div style="margin-top: 20px;"><div class="text-muted" style="text-align:center; font-size:11px; font-weight:800; letter-spacing:0.8px; text-transform:uppercase; margin-bottom:4px;">TIM IT MYIPARI</div><div class="marquee-wrapper"><div class="marquee-track">${[...timMembers, ...timMembers].map(m => `<div class="tim-card-mini" data-act="open-member" data-id="${esc(m.id)}">${memberAvatarHTML(m.id, m.nama, m.foto, '', 'width:38px; height:38px; font-size:12px;')}<div class="info"><h5>${esc(shortName(m.nama))}</h5><p>${esc(m.id === 'IPARI-BKL-074' ? 'Ketua Tim IT' : 'Anggota Tim IT')}</p></div></div>`).join('')}</div></div></div>` : '';
  return `${timHtml}<footer class="bottom-footer"><div><img src="https://drive.google.com/thumbnail?id=1Q8-v_by8l2iXl4pKhAUyztSoiakhjVGS&sz=w400" class="footer-logo" alt="Logo" referrerpolicy="no-referrer"><div class="footer-text"><h4>${esc(p['Footer Credit'] || 'Developed by TIM-IT MyIPARI Kemenag Bangkalan')}</h4><p>${esc(p['Footer Hak Cipta'] || '© 2026 PD IPARI Kabupaten Bangkalan')}<br>Jl. Sukarno Hatta 9-a Mlajah Bangkalan 69116 Telp. 031-3096386 / Seksi Bimas Islam Kantor Kemenag Kab. Bangkalan CP. 08175096663</p></div></div><div class="footer-social">${renderSocials(p)}</div></footer>`;
}

// ==================== BERANDA ====================
function viewBeranda() {
  const p = S.data.profil || {}, stats = S.data.stats || { anggota: 0, kua: 0, kegiatan: 0 };
  const anggota = Array.isArray(S.data.anggota) ? S.data.anggota : [], pengurus = Array.isArray(S.data.pengurus) ? S.data.pengurus : [];
  const bidang = Array.isArray(S.data.bidang) ? S.data.bidang : [], unduhan = Array.isArray(S.data.unduhan) ? S.data.unduhan : [];
  const iuran = Array.isArray(S.data.iuran) ? S.data.iuran : [], kegiatan = Array.isArray(S.data.kegiatan) ? S.data.kegiatan : [];
  const jadwalRutin = Array.isArray(S.data.jadwalRutin) ? S.data.jadwalRutin : [];
  const rutanList = jadwalRutin.filter(j => String(j.lokasi || '').toLowerCase().includes('rutan'));
  const polresList = jadwalRutin.filter(j => String(j.lokasi || '').toLowerCase().includes('polres'));
  const nextRutan = rutanList[0], nextPolres = polresList[0];
  const maskot = safeUrl(p['Maskot'], { allowRelative: true }) || 'https://bahriasyiq.ac.id/wp-content/uploads/2026/11/@kuabangkalan.png';

  let saldo = 0, totalMasuk = 0, totalKeluar = 0;
  const keuangan = Array.isArray(S.data.keuangan) ? S.data.keuangan : [];
  keuangan.forEach(k => {
    let rawNominal = getKValue(k, ['jumlah', 'nominal', 'jumlah (rp)']) || 0;
    if (typeof rawNominal === 'string') rawNominal = Number(rawNominal.replace(/[^0-9.-]+/g,""));
    const nominal = Number(rawNominal) || 0, jenis = (getKValue(k, ['jenis', 'jenis (pemasukan iuran / pemasukan lain / pengeluaran)']) || '').toLowerCase();
    if (jenis.includes('pemasukan')) { saldo += nominal; totalMasuk += nominal; } else if (jenis.includes('pengeluaran')) { saldo -= nominal; totalKeluar += nominal; }
  });

  const MONTHS_KEYS = ['jan','feb','mar','apr','mei','jun','jul','ags','sep','okt','nov','des'];
  let totalCheck = 0;
  iuran.forEach(r => { const b = r.bulan || {}; MONTHS_KEYS.forEach(k => { if (b[k]) totalCheck++; }); });
  const iuranPct = iuran.length ? Math.round((totalCheck / (iuran.length * 12)) * 100) : 0;

  const stackHTML = getOrderedMembersForStories().slice(0, 3).map(m => memberAvatarHTML(m.id, m.nama, m.foto, '', '')).join('');
  const heroLiked = !!S.likes['post-hero'], iuranLiked = !!S.likes['post-iuran'], agendaLiked = !!S.likes['post-agenda'];
  const suggestedFriends = getOrderedMembersForStories().slice(0, 12), upcomingAgendas = kegiatan.slice(0, 3);
  const covers = {
    alquran: getGalleryCover(p, ['cover alquran', 'gambar alquran'], './alquran.jpg'),
    pengurus: getGalleryCover(p, ['cover pengurus', 'gambar pengurus'], './pengurus.jpg'),
    kua: getGalleryCover(p, ['cover kua', 'gambar kua'], './kua.jpg'),
    kegiatan: getGalleryCover(p, ['cover kegiatan', 'gambar kegiatan'], './kegiatan.jpg'),
    unduhan: getGalleryCover(p, ['cover unduhan', 'gambar unduhan'], './unduhan.jpg'),
    surat: getGalleryCover(p, ['cover surat', 'gambar surat'], './surat.jpg')
  };

  const today = new Date(), days = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'], months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  let calHTML = '';
  for (let i = -3; i <= 3; i++) {
    const d = new Date(today); d.setDate(today.getDate() + i);
    calHTML += `<div class="cal-day ${i === 0 ? 'active' : ''}"><span>${days[d.getDay()]}</span><span class="date">${d.getDate()}</span></div>`;
  }

  $('#app').innerHTML = `
    <div class="fade-in">
      ${storiesStripHTML()}
      <div class="feed-stack">
        <article class="social-card">
          <div class="post-header">
            <img style="width:40px; height:40px; border-radius:50%; object-fit:contain; background:#fff; padding:3px; border:1px solid var(--border-hair);" src="https://drive.google.com/thumbnail?id=1Q8-v_by8l2iXl4pKhAUyztSoiakhjVGS&sz=w192" alt="iparibangkalan" referrerpolicy="no-referrer">
            <div class="post-author" data-go="profil" style="cursor:pointer;">
              <div class="post-author-row"><span>iparibangkalan</span>${VERIFIED_SVG}</div>
              <div class="post-sub">Portal Resmi PD IPARI Kab. Bangkalan • Aktif</div>
            </div>
            <button class="post-pill-btn soft" data-go="profil">Profil</button>
          </div>
          <div class="hero-media">
            <img src="${esc(maskot)}" class="hero-mascot" alt="Maskot" referrerpolicy="no-referrer">
            <div><h1>Assalamu'alaikum,<br>Penyuluh Agama</h1><p>${esc(p['Judul Sambutan'] || 'Portal resmi PD IPARI Kabupaten Bangkalan. Silaturahmi, jadwal, dan layanan digital dalam satu genggaman.')}</p></div>
            <div class="hero-chip-row">
              <button class="hero-chip solid" data-go="kegiatan">${svgIc('calendar', 14)}<span>Lihat Agenda</span></button>
              <button class="hero-chip" data-go="alquran">${svgIc('book', 14)}<span>Baca Al-Qur'an</span></button>
            </div>
          </div>
          <div class="micro-stats-bar">
            <div class="micro-stat" data-go="cari"><span class="micro-stat-val">${anggota.length} Penyuluh</span><span class="micro-stat-lbl">Direktori Aktif</span></div>
            <div class="micro-stat" data-go="kua"><span class="micro-stat-val">${stats.kua} KUA</span><span class="micro-stat-lbl">Tempat Tugas</span></div>
            <div class="micro-stat" data-go="kegiatan"><span class="micro-stat-val">${kegiatan.length} Agenda</span><span class="micro-stat-lbl">Jadwal Kegiatan</span></div>
            <div class="micro-stat" data-act="open-keuangan"><span class="micro-stat-val" style="color:var(--success);">${formatRp(saldo)}</span><span class="micro-stat-lbl">Saldo Kas</span></div>
          </div>
          <div class="card-quick-pills">
            <button class="quick-pill primary" data-go="cari">${svgIc('users')}<span>Cari Teman</span></button>
            <button class="quick-pill" data-act="open-binrohtal" data-loc="rutan">${svgIc('shield')}<span>Rutan</span></button>
            <button class="quick-pill" data-act="open-binrohtal" data-loc="polres">${svgIc('shield')}<span>Polres</span></button>
            <button class="quick-pill" data-act="open-iuran">${svgIc('wallet')}<span>Iuran 2027</span></button>
            <button class="quick-pill" data-go="unduhan">${svgIc('download')}<span>Unduh MP3</span></button>
          </div>
          <div class="post-actions">
            <div class="action-icons">
              <button class="react-btn ${heroLiked ? 'liked' : ''}" data-base="142" data-act="toggle-like" data-id="post-hero">${svgIc('heart', 19)}<span class="like-count">${142 + (heroLiked ? 1 : 0)}</span></button>
              <button class="react-btn" data-go="kegiatan">${svgIc('calendar', 19)}<span>${kegiatan.length} Agenda</span></button>
              <button class="react-btn" data-act="share" data-text="Portal Digital PD IPARI Kab. Bangkalan (@iparibangkalan)">${svgIc('share', 19)}</button>
            </div>
            <div class="mini-stack"><div class="mini-avatars">${stackHTML}</div><span>@iparibangkalan</span></div>
          </div>
        </article>

        ${spotifyWidgetHTML()}

        <article class="social-card">
          <div class="post-header">
            <div class="av-box" style="width:40px; height:40px; font-size:13px;">IP</div>
            <div class="post-author"><div class="post-author-row"><span>iparibangkalan</span>${VERIFIED_SVG}</div><div class="post-sub">Update Layanan: Binrohtal, Iuran 2027 & Buku Kas</div></div>
            <button class="post-pill-btn" data-act="open-iuran">Iuran 2027</button>
          </div>
          <div class="status-cards-grid">
            <div class="service-detail-card">
              <div class="sdc-banner sb-rutan" data-act="open-binrohtal" data-loc="rutan"><div class="sb-top"><span class="sb-tag">Binrohtal Rutan</span><span>${rutanList.length} Jadwal ↗</span></div><div><div class="sb-title">Jadwal Rutan</div><div class="sb-desc">Pembinaan rohani warga binaan</div></div></div>
              <div class="sdc-meta">${nextRutan ? `Terdekat: <strong>${esc(nextRutan.tanggal)}</strong><br>Petugas: <strong>${esc(nextRutan.petugas || '-')}</strong>` : 'Belum ada jadwal Rutan tercatat.'}</div>
              <div class="card-quick-pills" style="margin-top:0;"><button class="quick-pill primary" data-act="open-binrohtal" data-loc="rutan">${svgIc('shield')}<span>Lihat Semua</span></button><button class="quick-pill" data-act="open-binrohtal" data-loc="rutan" data-focus="1">${svgIc('search')}<span>Cari Petugas</span></button></div>
            </div>
            <div class="service-detail-card">
              <div class="sdc-banner sb-polres" data-act="open-binrohtal" data-loc="polres"><div class="sb-top"><span class="sb-tag">Binrohtal Polres</span><span>${polresList.length} Jadwal ↗</span></div><div><div class="sb-title">Jadwal Polres</div><div class="sb-desc">Pembinaan rohani & mental Polres</div></div></div>
              <div class="sdc-meta">${nextPolres ? `Terdekat: <strong>${esc(nextPolres.tanggal)}</strong><br>Petugas: <strong>${esc(nextPolres.petugas || '-')}</strong>` : 'Belum ada jadwal Polres tercatat.'}</div>
              <div class="card-quick-pills" style="margin-top:0;"><button class="quick-pill primary" data-act="open-binrohtal" data-loc="polres">${svgIc('shield')}<span>Lihat Semua</span></button><button class="quick-pill" data-act="open-binrohtal" data-loc="polres" data-focus="1">${svgIc('search')}<span>Cari Petugas</span></button></div>
            </div>
            <div class="service-detail-card">
              <div class="sdc-banner sb-iuran" data-act="open-iuran"><div class="sb-top"><span class="sb-tag">Update Iuran 2027</span><span>${iuranPct}% ↗</span></div><div><div class="sb-title">Rekap Iuran 2027</div><div class="sb-desc">${iuran.length} anggota terdata (Jan–Des)</div><div class="progress-track"><div class="progress-fill" style="width:${iuranPct}%;"></div></div></div></div>
              <div class="sdc-meta">Cek status centang bulanan per anggota sepanjang tahun 2027.</div>
              <div class="card-quick-pills" style="margin-top:0;"><button class="quick-pill primary" data-act="open-iuran">${svgIc('wallet')}<span>Buka Tabel</span></button><button class="quick-pill" data-act="open-iuran" data-focus="1">${svgIc('search')}<span>Cari Nama</span></button></div>
            </div>
            <div class="service-detail-card">
              <div class="sdc-banner sb-keuangan" data-act="open-keuangan"><div class="sb-top"><span class="sb-tag">Kas Organisasi</span><span>${keuangan.length} Transaksi ↗</span></div><div><div class="sb-title">${formatRp(saldo)}</div><div class="sb-desc">Saldo kas aktif PD IPARI</div></div></div>
              <div class="sdc-meta">Masuk: <strong style="color:var(--success);">+${formatRp(totalMasuk)}</strong><br>Keluar: <strong style="color:var(--danger);">-${formatRp(totalKeluar)}</strong></div>
              <div class="card-quick-pills" style="margin-top:0;"><button class="quick-pill primary" data-act="open-keuangan">${svgIc('wallet')}<span>Buku Kas</span></button><button class="quick-pill" data-act="share" data-text="${esc(`Update Saldo Kas PD IPARI Bangkalan: ${formatRp(saldo)}`)}">${svgIc('share')}<span>Bagikan</span></button></div>
            </div>
          </div>
          <div class="post-actions">
            <div class="action-icons">
              <button class="react-btn ${iuranLiked ? 'liked' : ''}" data-base="89" data-act="toggle-like" data-id="post-iuran">${svgIc('heart', 19)}<span class="like-count">${89 + (iuranLiked ? 1 : 0)}</span></button>
              <button class="react-btn ${S.saves['post-iuran'] ? 'bookmarked' : ''}" data-act="toggle-save" data-id="post-iuran" data-title="Update Iuran 2027" data-route="beranda">${svgIc('bookmark', 19)}</button>
            </div>
            <span class="text-muted" style="font-size:11.5px;">Transparansi & Jadwal Rutin</span>
          </div>
        </article>

        <article class="social-card">
          <div class="post-header">
            <div class="av-box" style="width:40px; height:40px; background:linear-gradient(135deg,#ea580c,#f59e0b);">${svgIc('calendar', 18)}</div>
            <div class="post-author"><div class="post-author-row"><span>Agenda iparibangkalan</span>${VERIFIED_SVG}</div><div class="post-sub">${months[today.getMonth()]} ${today.getFullYear()} • ${kegiatan.length} agenda</div></div>
            <button class="post-pill-btn soft" data-go="kegiatan">Semua</button>
          </div>
          <div class="calendar-strip">${calHTML}</div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${upcomingAgendas.length ? upcomingAgendas.map(x => `<div class="agenda-feed-item"><div class="agenda-date-box">${svgIc('calendar', 18)}</div><div style="flex:1; min-width:0;"><div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:2px;"><span style="font-weight:700; font-size:13.5px;">${esc(x.nama)}</span><span class="badge-pill badge-polres" style="font-size:10px;">${esc(x.kategori || 'Umum')}</span></div><div class="text-muted" style="font-size:12px;">${esc(x.tanggal || '-')} ${x.waktu ? `• ${esc(x.waktu)}` : ''} • ${esc(x.lokasi || '-')}</div></div></div>`).join('') : '<div class="text-muted">Belum ada agenda kegiatan.</div>'}
          </div>
          <div class="card-quick-pills">
            <button class="quick-pill primary" data-go="kegiatan">${svgIc('calendar')}<span>Semua Agenda</span></button>
            <button class="quick-pill" data-act="open-binrohtal" data-loc="rutan">${svgIc('shield')}<span>Jadwal Rutan</span></button>
            <button class="quick-pill" data-act="open-binrohtal" data-loc="polres">${svgIc('shield')}<span>Jadwal Polres</span></button>
          </div>
          <div class="post-actions">
            <div class="action-icons">
              <button class="react-btn ${agendaLiked ? 'liked' : ''}" data-base="52" data-act="toggle-like" data-id="post-agenda">${svgIc('heart', 19)}<span class="like-count">${52 + (agendaLiked ? 1 : 0)}</span></button>
              <button class="react-btn" data-act="share" data-text="${esc(`Agenda Kegiatan PD IPARI Kab. Bangkalan (${kegiatan.length} agenda)`)}">${svgIc('share', 19)}</button>
            </div>
            <span class="text-muted" style="font-size:11.5px;">Update Jadwal Resmi</span>
          </div>
        </article>

        <article class="social-card">
          <div class="section-row"><div><h3>Galeri Fitur @iparibangkalan</h3><p class="text-muted" style="font-size:12px;">Pintasan cepat layanan & arsip digital</p></div><button class="post-pill-btn soft" data-go="unduhan">Unduhan</button></div>
          <div class="gallery-grid">
            <div class="gallery-card-wrap">
              <div class="gallery-card" style="background:linear-gradient(135deg,#0284c7,#1d4ed8); --gc-overlay:linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(29,78,216,0.38) 50%, rgba(15,23,42,0.90) 100%);" data-go="alquran">
                <img src="${esc(covers.alquran)}" class="bg-photo" alt="Al-Qur'an Digital" loading="lazy">
                <svg class="gc-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">${ICONS.book}</svg>
                <div class="gc-top"><div class="gc-handle"><span>@alquran</span></div><span class="gc-count">30 Juz</span></div>
                <div><div class="gc-title">Al-Qur'an Digital</div><div class="gc-sub">Mushaf & 5 Qari</div></div>
              </div>
              <div class="gc-footer-actions"><div class="gc-mini-pills"><button class="gc-pill-btn" data-act="quran-tab" data-mode="surah">${svgIc('book', 12)}<span>Surat</span></button><button class="gc-pill-btn" data-act="quran-tab" data-mode="juz">${svgIc('layers', 12)}<span>Juz</span></button></div><button class="gc-save-btn ${S.saves['gc-quran'] ? 'saved' : ''}" data-act="toggle-save" data-id="gc-quran" data-title="Al-Qur'an Digital" data-route="alquran" title="Simpan">${svgIc('bookmark', 13)}</button></div>
            </div>
            <div class="gallery-card-wrap">
              <div class="gallery-card" style="background:linear-gradient(135deg,#4f46e5,#7c3aed); --gc-overlay:linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(109,40,217,0.38) 50%, rgba(15,23,42,0.90) 100%);" data-go="pengurus">
                <img src="${esc(covers.pengurus)}" class="bg-photo" alt="Pengurus" loading="lazy">
                <svg class="gc-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">${ICONS.users}</svg>
                <div class="gc-top"><div class="gc-handle"><span>@pengurus</span></div><span class="gc-count">${bidang.length} Bidang</span></div>
                <div><div class="gc-title">Pengurus & Bidang</div><div class="gc-sub">${pengurus.length} Posisi & Tupoksi</div></div>
              </div>
              <div class="gc-footer-actions"><div class="gc-mini-pills"><button class="gc-pill-btn" data-go="pengurus">${svgIc('layers', 12)}<span>Struktur</span></button><button class="gc-pill-btn" data-go="cari">${svgIc('search', 12)}<span>Cari</span></button></div><button class="gc-save-btn ${S.saves['gc-pengurus'] ? 'saved' : ''}" data-act="toggle-save" data-id="gc-pengurus" data-title="Pengurus & Bidang" data-route="pengurus" title="Simpan">${svgIc('bookmark', 13)}</button></div>
            </div>
            <div class="gallery-card-wrap">
              <div class="gallery-card" style="background:linear-gradient(135deg,#0d9488,#059669); --gc-overlay:linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(13,148,136,0.40) 50%, rgba(15,23,42,0.90) 100%);" data-go="kua">
                <img src="${esc(covers.kua)}" class="bg-photo" alt="Tempat Tugas" loading="lazy">
                <svg class="gc-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">${ICONS.pin}</svg>
                <div class="gc-top"><div class="gc-handle"><span>@kua.bangkalan</span></div><span class="gc-count">${stats.kua} Unit</span></div>
                <div><div class="gc-title">Tempat Tugas</div><div class="gc-sub">Sebaran KUA Kec. Bangkalan</div></div>
              </div>
              <div class="gc-footer-actions"><div class="gc-mini-pills"><button class="gc-pill-btn" data-go="kua">${svgIc('pin', 12)}<span>KUA</span></button><button class="gc-pill-btn" data-act="go-dir" data-mode="kecamatan">${svgIc('search', 12)}<span>Filter</span></button></div><button class="gc-save-btn ${S.saves['gc-kua'] ? 'saved' : ''}" data-act="toggle-save" data-id="gc-kua" data-title="Tempat Tugas" data-route="kua" title="Simpan">${svgIc('bookmark', 13)}</button></div>
            </div>
            <div class="gallery-card-wrap">
              <div class="gallery-card" style="background:linear-gradient(135deg,#ea580c,#f59e0b); --gc-overlay:linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(234,88,12,0.38) 50%, rgba(15,23,42,0.90) 100%);" data-go="kegiatan">
                <img src="${esc(covers.kegiatan)}" class="bg-photo" alt="Agenda Kegiatan" loading="lazy">
                <svg class="gc-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">${ICONS.calendar}</svg>
                <div class="gc-top"><div class="gc-handle"><span>@agenda</span></div><span class="gc-count">${kegiatan.length} Acara</span></div>
                <div><div class="gc-title">Agenda Kegiatan</div><div class="gc-sub">Rakor, Rapat & Binrohtal</div></div>
              </div>
              <div class="gc-footer-actions"><div class="gc-mini-pills"><button class="gc-pill-btn" data-go="kegiatan">${svgIc('calendar', 12)}<span>Semua</span></button><button class="gc-pill-btn" data-act="open-binrohtal" data-loc="rutan">${svgIc('shield', 12)}<span>Rutan</span></button></div><button class="gc-save-btn ${S.saves['gc-kegiatan'] ? 'saved' : ''}" data-act="toggle-save" data-id="gc-kegiatan" data-title="Agenda Kegiatan" data-route="kegiatan" title="Simpan">${svgIc('bookmark', 13)}</button></div>
            </div>
            <div class="gallery-card-wrap">
              <div class="gallery-card" style="background:linear-gradient(135deg,#0891b2,#2563eb); --gc-overlay:linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(8,145,178,0.40) 50%, rgba(15,23,42,0.90) 100%);" data-go="unduhan">
                <img src="${esc(covers.unduhan)}" class="bg-photo" alt="Pusat Unduhan" loading="lazy">
                <svg class="gc-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">${ICONS.download}</svg>
                <div class="gc-top"><div class="gc-handle"><span>@arsip.mp3</span></div><span class="gc-count">${unduhan.length + 3} File</span></div>
                <div><div class="gc-title">Pusat Unduhan</div><div class="gc-sub">SK, Dokumen & 3 MP3</div></div>
              </div>
              <div class="gc-footer-actions"><div class="gc-mini-pills"><button class="gc-pill-btn" data-act="sp-select" data-idx="0">${svgIc('music', 12)}<span>Audio</span></button><button class="gc-pill-btn" data-go="unduhan">${svgIc('download', 12)}<span>MP3</span></button></div><button class="gc-save-btn ${S.saves['gc-unduhan'] ? 'saved' : ''}" data-act="toggle-save" data-id="gc-unduhan" data-title="Pusat Unduhan" data-route="unduhan" title="Simpan">${svgIc('bookmark', 13)}</button></div>
            </div>
            <div class="gallery-card-wrap">
              <div class="gallery-card" style="background:linear-gradient(135deg,#475569,#1e293b); --gc-overlay:linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(51,65,85,0.42) 50%, rgba(15,23,42,0.92) 100%);" data-go="surat">
                <img src="${esc(covers.surat)}" class="bg-photo" alt="Surat Otomatis" loading="lazy">
                <svg class="gc-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
                <div class="gc-top"><div class="gc-handle"><span>@surat</span></div><span class="gc-count">Info</span></div>
                <div><div class="gc-title">Surat Otomatis</div><div class="gc-sub">Status: Maintenance</div></div>
              </div>
              <div class="gc-footer-actions"><div class="gc-mini-pills"><button class="gc-pill-btn" data-go="surat">${svgIc('eye', 12)}<span>Status</span></button><button class="gc-pill-btn" data-go="profil">${svgIc('phone', 12)}<span>Kontak</span></button></div><button class="gc-save-btn ${S.saves['gc-surat'] ? 'saved' : ''}" data-act="toggle-save" data-id="gc-surat" data-title="Surat Otomatis" data-route="surat" title="Simpan">${svgIc('bookmark', 13)}</button></div>
            </div>
          </div>
        </article>

        <article class="social-card">
          <div class="section-row"><div><h3>Tambah Teman Penyuluh</h3><p class="text-muted" style="font-size:12px;">${S.friends.length} teman tersimpan • Ketuk foto untuk profil</p></div><button class="post-pill-btn soft" data-go="cari">Cari Semua</button></div>
          <div class="friends-scroll">
            ${suggestedFriends.map(m => {
              const isFriend = S.friends.includes(m.id);
              return `<div class="friend-card"><div data-act="open-member" data-id="${esc(m.id)}" style="cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">${memberAvatarHTML(m.id, m.nama, m.foto, '', 'width:56px; height:56px; font-size:18px;')}<div class="friend-name">${esc(shortName(m.nama))}</div><div class="friend-role">${esc(m.kua || m.pengurusJabatan || m.jabatan || '-')}</div></div><button class="post-pill-btn ${isFriend ? 'following' : ''}" style="width:100%;" data-friend-btn="${esc(m.id)}" data-act="toggle-friend" data-id="${esc(m.id)}" data-name="${esc(m.nama)}">${isFriend ? 'Teman ✓' : '+ Teman'}</button></div>`;
            }).join('')}
          </div>
          <div class="card-quick-pills">
            <button class="quick-pill primary" data-act="go-dir" data-mode="struktur">${svgIc('layers')}<span>Struktur & Bidang</span></button>
            <button class="quick-pill" data-act="go-dir" data-mode="kecamatan">${svgIc('pin')}<span>Per Kecamatan</span></button>
            <button class="quick-pill" data-act="go-dir" data-mode="abjad">${svgIc('users')}<span>Abjad (Semua)</span></button>
            <button class="quick-pill" data-act="go-dir" data-mode="teman">${svgIc('heart')}<span>Teman Saya (${S.friends.length})</span></button>
          </div>
        </article>
      </div>
      ${footerHTML(p, anggota)}
    </div>`;

  const seek = $('#sp-seek');
  if (seek) seek.oninput = (e) => { if (bgmEl.duration > 0) bgmEl.currentTime = (Number(e.target.value) / 100) * bgmEl.duration; };
  syncSpotifyUI();
}

// ==================== HALAMAN CARI, MODALS, KUA, KEGIATAN, UNDUHAN, PROFIL ====================
function viewCari() {
  const anggota = Array.isArray(S.data.anggota) ? S.data.anggota : [];
  const kuaList = [...new Set([...(Array.isArray(S.data.kua) ? S.data.kua.map(k => k.nama) : []), ...anggota.map(a => a.kua)].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));
  $('#app').innerHTML = `
    <div class="fade-in"><div class="social-card">
      <div class="section-row" style="margin-bottom:12px;"><div><h2>Cari & Tambah Teman</h2><p class="text-muted" style="font-size:12px;">Struktur & Bidang dulu, ketik untuk cari semua penyuluh</p></div><span class="badge-pill" id="cari-count">0 orang</span></div>
      <div class="search-box" style="margin-bottom:12px;"><input type="search" id="cari-search" placeholder="Cari nama, KUA, NIP, atau jabatan...">${svgIc('search', 17)}</div>
      <div class="filter-pills" id="cari-mode-tabs" style="margin-bottom:12px;">
        <button class="fpill ${S.memberMode === 'struktur' ? 'active' : ''}" data-mmode="struktur">${svgIc('layers')}<span>Struktur</span></button>
        <button class="fpill ${S.memberMode === 'kecamatan' ? 'active' : ''}" data-mmode="kecamatan">${svgIc('pin')}<span>Kecamatan</span></button>
        <button class="fpill ${S.memberMode === 'abjad' ? 'active' : ''}" data-mmode="abjad">${svgIc('users')}<span>Abjad (Semua)</span></button>
        <button class="fpill ${S.memberMode === 'teman' ? 'active' : ''}" data-mmode="teman">${svgIc('heart')}<span>Teman Saya (${S.friends.length})</span></button>
      </div>
      <select id="cari-kua-select" class="kua-select" style="display:${S.memberMode === 'kecamatan' ? 'block' : 'none'}; margin-bottom:12px;">
        <option value="semua" ${S.memberKua === 'semua' ? 'selected' : ''}>Semua Kecamatan (${kuaList.length})</option>
        ${kuaList.map(k => `<option value="${esc(k)}" ${S.memberKua === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}
      </select>
      <div class="thread-list" id="cari-list"></div>
    </div></div>`;
  $('#cari-search').oninput = () => renderDirectory('#cari-list', '#cari-search', '#cari-kua-select', '#cari-count');
  $$('#cari-mode-tabs .fpill').forEach(btn => { btn.onclick = () => { S.memberMode = btn.dataset.mmode; $$('#cari-mode-tabs .fpill').forEach(b => b.classList.toggle('active', b === btn)); renderDirectory('#cari-list', '#cari-search', '#cari-kua-select', '#cari-count'); }; });
  $('#cari-kua-select').onchange = (e) => { S.memberKua = e.target.value; renderDirectory('#cari-list', '#cari-search', '#cari-kua-select', '#cari-count'); };
  renderDirectory('#cari-list', '#cari-search', '#cari-kua-select', '#cari-count');
}

function openModal(html, wide = false) {
  const mc = $('#modal-content');
  mc.classList.toggle('modal-wide', wide);
  mc.innerHTML = `<div class="sheet-handle"></div>` + html;
  $('#modal-overlay').classList.add('active');
}
$('#modal-overlay').onclick = (e) => { if (e.target.id === 'modal-overlay') $('#modal-overlay').classList.remove('active'); };

function openMember(id) {
  const anggota = Array.isArray(S.data.anggota) ? S.data.anggota : [];
  const m = anggota.find(x => x.id === id);
  if (!m) return;
  const sMap = getStrukturOrderMap(), isStruktur = sMap.has(m.id) || Boolean(m.pengurusBidang || m.pengurusJabatan);
  const isFriend = S.friends.includes(m.id), kuaObj = (Array.isArray(S.data.kua) ? S.data.kua : []).find(k => k.nama === m.kua);
  const ttl = [m.tempatLahir, m.tanggalLahir].filter(Boolean).join(', ');
  const waHref = safeUrl(m.waLink);
  const telHref = safeUrl(m.telLink, { allowTel: true });
  openModal(`
    <div class="ig-cover"></div>
    <div style="text-align:center; padding-top:4px;">
      ${memberAvatarHTML(m.id, m.nama, m.foto, '', 'width:84px; height:84px; font-size:28px; border:4px solid var(--surface); margin:0 auto 10px; box-shadow:0 8px 20px rgba(0,0,0,0.14);')}
      <div style="display:inline-flex; align-items:center; gap:6px; justify-content:center;"><h2 style="font-size:18.5px;">${esc(m.nama)}</h2>${isStruktur ? VERIFIED_SVG : ''}</div>
      <p class="text-muted" style="margin-top:2px;">${esc(m.pengurusJabatan || m.jabatan || '-')}</p>
      ${m.spesialisasi ? `<div style="margin-top:6px;"><span class="badge-pill badge-polres">${esc(m.spesialisasi)}</span></div>` : ''}
    </div>
    <div class="ig-stats">
      <div class="ig-stat" ${kuaObj ? `style="cursor:pointer;" data-act="open-kua" data-id="${esc(kuaObj.id)}"` : ''}><div class="ig-stat-v" style="color:${kuaObj ? 'var(--accent)' : 'var(--txt-main)'};">${esc(m.kua || '-')}</div><div class="ig-stat-l">Tempat Tugas${kuaObj ? ' ↗' : ''}</div></div>
      <div class="ig-stat"><div class="ig-stat-v">${esc(m.golongan || '-')}</div><div class="ig-stat-l">Golongan</div></div>
      <div class="ig-stat"><div class="ig-stat-v">${esc(m.status || '-')}</div><div class="ig-stat-l">Status</div></div>
    </div>
    <div style="display:grid; gap:9px; font-size:13px; background:var(--surface-soft); padding:13px 14px; border-radius:var(--radius-lg);">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1px solid var(--border-hair); padding-bottom:7px;"><span class="text-muted">NIP</span><button data-act="copy-text" data-text="${esc(m.nip || '')}" data-msg="NIP disalin" style="font-weight:700; display:inline-flex; align-items:center; gap:5px;"><span>${esc(m.nip || '-')}</span>${m.nip ? svgIc('copy', 12) : ''}</button></div>
      <div style="display:flex; justify-content:space-between; gap:8px; border-bottom:1px solid var(--border-hair); padding-bottom:7px;"><span class="text-muted">Pangkat</span><span style="font-weight:600; text-align:right;">${esc(m.pangkat || '-')}</span></div>
      ${m.pendidikan ? `<div style="display:flex; justify-content:space-between; gap:8px; border-bottom:1px solid var(--border-hair); padding-bottom:7px;"><span class="text-muted">Pendidikan</span><span style="font-weight:600; text-align:right;">${esc(m.pendidikan)}</span></div>` : ''}
      ${ttl ? `<div style="display:flex; justify-content:space-between; gap:8px;"><span class="text-muted">TTL</span><span style="font-weight:600; text-align:right;">${esc(ttl)}</span></div>` : ''}
    </div>
    <div style="display:flex; gap:8px; margin-top:14px;">
      <button class="post-pill-btn ${isFriend ? 'following' : ''}" style="flex:1; justify-content:center; padding:11px;" data-friend-btn="${esc(m.id)}" data-act="toggle-friend" data-id="${esc(m.id)}" data-name="${esc(m.nama)}">${isFriend ? 'Teman ✓' : '+ Teman'}</button>
      ${waHref ? `<a href="${esc(waHref)}" target="_blank" rel="noopener" style="flex:1; padding:11px; border-radius:var(--radius-pill); background:var(--success); color:#fff; text-align:center; font-weight:700; font-size:12.5px;">WhatsApp</a>` : ''}
      ${telHref ? `<a href="${esc(telHref)}" style="padding:11px 14px; border-radius:var(--radius-pill); background:var(--surface-soft); color:var(--txt-main); display:inline-flex; align-items:center; justify-content:center;" title="Telepon">${svgIc('phone', 16)}</a>` : ''}
    </div>`);
}

function openBinrohtal(defaultLoc = 'semua', focusSearch = false) {
  openModal(`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;"><div><h2 style="font-size:19px;">Jadwal Binrohtal</h2><p class="text-muted">Pembinaan Rohani & Mental di Rutan dan Polres Bangkalan</p></div><button data-act="close-modal" style="background:var(--surface-soft); width:32px; height:32px; border-radius:50%; font-weight:bold;">✕</button></div>
    <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; margin-bottom:14px;"><div class="segmented-control" id="binrohtal-tabs"><button class="${defaultLoc === 'semua' ? 'active' : ''}" data-loc="semua">Semua</button><button class="${defaultLoc === 'rutan' ? 'active' : ''}" data-loc="rutan">Rutan</button><button class="${defaultLoc === 'polres' ? 'active' : ''}" data-loc="polres">Polres</button></div><div class="search-box" style="flex:1; min-width:190px;"><input type="search" id="binrohtal-search" placeholder="Cari petugas atau tanggal...">${svgIc('search', 17)}</div></div>
    <div id="binrohtal-list" style="display:flex; flex-direction:column; gap:10px; max-height:58vh; overflow-y:auto;"></div>`, true);
  let activeLoc = defaultLoc;
  const renderList = () => {
    const q = ($('#binrohtal-search')?.value || '').toLowerCase(), list = Array.isArray(S.data?.jadwalRutin) ? S.data.jadwalRutin : [];
    const filtered = list.filter(item => (activeLoc === 'semua' || String(item.lokasi || '').toLowerCase().includes(activeLoc)) && (!q || `${item.tanggal} ${item.lokasi} ${item.petugas} ${item.id}`.toLowerCase().includes(q)));
    $('#binrohtal-list').innerHTML = filtered.length ? filtered.map(j => {
      const lokLower = String(j.lokasi || '').toLowerCase(), badgeCls = lokLower.includes('rutan') ? 'badge-rutan' : (lokLower.includes('polres') ? 'badge-polres' : '');
      return `<div class="list-item" style="justify-content:space-between; flex-wrap:wrap; cursor:default;"><div><div style="display:flex; align-items:center; gap:8px; margin-bottom:5px;"><span class="badge-pill ${badgeCls}">${esc(j.lokasi || '-')}</span>${j.id ? `<span class="text-muted" style="font-size:11px;">#${esc(j.id)}</span>` : ''}</div><div style="font-weight:700; font-size:14px; display:flex; align-items:center; gap:6px;">${svgIc('users', 14)}<span>${esc(j.petugas || 'Belum ditentukan')}</span></div></div><div class="text-muted" style="font-weight:600; font-size:12px; display:flex; align-items:center; gap:5px;">${svgIc('calendar', 13)}<span>${esc(j.tanggal || '-')}</span></div></div>`;
    }).join('') : `<div class="text-muted" style="text-align:center; padding:24px;">Tidak ada jadwal Binrohtal ditemukan.</div>`;
  };
  $$('#binrohtal-tabs button').forEach(btn => { btn.onclick = () => { activeLoc = btn.dataset.loc; $$('#binrohtal-tabs button').forEach(b => b.classList.toggle('active', b === btn)); renderList(); }; });
  $('#binrohtal-search').oninput = renderList; renderList();
  if (focusSearch) setTimeout(() => $('#binrohtal-search')?.focus(), 180);
}

function openIuran(focusSearch = false) {
  const MONTHS = [['jan','Jan'],['feb','Feb'],['mar','Mar'],['apr','Apr'],['mei','Mei'],['jun','Jun'],['jul','Jul'],['ags','Ags'],['sep','Sep'],['okt','Okt'],['nov','Nov'],['des','Des']];
  openModal(`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;"><div><h2 style="font-size:19px;">Update Iuran 2027</h2><p class="text-muted">Status pembayaran iuran bulanan anggota (Januari – Desember)</p></div><button data-act="close-modal" style="background:var(--surface-soft); width:32px; height:32px; border-radius:50%; font-weight:bold;">✕</button></div>
    <div class="search-box" style="margin-bottom:14px;"><input type="search" id="iuran-search" placeholder="Cari nama atau ID anggota...">${svgIc('search', 17)}</div>
    <div style="overflow-x:auto; max-height:58vh; border:1px solid var(--border-hair); border-radius:var(--radius-md);"><table style="width:100%; border-collapse:collapse; font-size:13px;"><thead style="background:var(--surface-soft); position:sticky; top:0; z-index:10;"><tr><th class="sticky-col" style="padding:10px 12px; text-align:left; font-weight:800; min-width:170px;">Nama Anggota</th>${MONTHS.map(([, label]) => `<th style="padding:10px 6px; text-align:center; font-weight:700;">${label}</th>`).join('')}<th style="padding:10px 10px; text-align:center; font-weight:800;">Total</th></tr></thead><tbody id="iuran-tbody"></tbody></table></div>`, true);
  const renderTable = () => {
    const q = ($('#iuran-search')?.value || '').toLowerCase(), data = Array.isArray(S.data?.iuran) ? S.data.iuran : [];
    const filtered = data.filter(r => !q || String(r.nama || '').toLowerCase().includes(q) || String(r.id || '').toLowerCase().includes(q));
    $('#iuran-tbody').innerHTML = filtered.length ? filtered.map(r => {
      const b = r.bulan || {}, countPaid = MONTHS.filter(([k]) => b[k]).length;
      return `<tr style="border-bottom:1px solid var(--border-hair);"><td class="sticky-col" style="padding:10px 12px; font-weight:600;">${esc(r.nama)}</td>${MONTHS.map(([k]) => `<td style="padding:8px 6px; text-align:center;"><span class="iuran-dot ${b[k] ? 'paid' : 'unpaid'}">${b[k] ? '✓' : '·'}</span></td>`).join('')}<td style="padding:8px 10px; text-align:center; font-weight:800; color:var(--accent); white-space:nowrap;">${esc(r.total || `${countPaid} Bln`)}</td></tr>`;
    }).join('') : `<tr><td colspan="14" class="text-muted" style="text-align:center; padding:24px;">Data iuran belum tersedia.</td></tr>`;
  };
  $('#iuran-search').oninput = renderTable; renderTable();
  if (focusSearch) setTimeout(() => $('#iuran-search')?.focus(), 180);
}

function openKeuangan() {
  const keuangan = Array.isArray(S.data.keuangan) ? S.data.keuangan : [];
  let runningSaldo = 0;
  const rows = [...keuangan].sort((a, b) => (new Date(getKValue(a, ['tanggal']) || 0)) - (new Date(getKValue(b, ['tanggal']) || 0))).map((k, index) => {
    let rawNominal = getKValue(k, ['jumlah', 'nominal', 'jumlah (rp)']) || 0;
    if (typeof rawNominal === 'string') rawNominal = Number(rawNominal.replace(/[^0-9.-]+/g,""));
    const nominal = Number(rawNominal) || 0, isMasuk = (getKValue(k, ['jenis', 'jenis (pemasukan iuran / pemasukan lain / pengeluaran)']) || '').toLowerCase().includes('pemasukan');
    runningSaldo += isMasuk ? nominal : -nominal;
    return `<tr style="border-bottom:1px solid var(--border-hair);"><td style="padding:10px 8px; text-align:center; color:var(--txt-muted);">${index + 1}</td><td style="padding:10px 8px; white-space:nowrap;">${esc(getKValue(k, ['tanggal']) || '-')}</td><td style="padding:10px 8px; font-weight:600; min-width:150px;">${esc(getKValue(k, ['uraian', 'keterangan']) || '-')}</td><td style="padding:10px 8px; text-align:right; color:${isMasuk ? 'var(--success)' : 'var(--danger)'}; white-space:nowrap; font-weight:700;">${isMasuk ? '+' : '-'} ${formatRp(nominal)}</td><td style="padding:10px 8px; text-align:right; font-weight:800; white-space:nowrap;">${formatRp(runningSaldo)}</td></tr>`;
  }).join('');
  openModal(`<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;"><div><h2 style="font-size:19px;">Buku Kas Keuangan</h2><p class="text-muted">Detail pemasukan & pengeluaran PD IPARI</p></div><button data-act="close-modal" style="background:var(--surface-soft); width:32px; height:32px; border-radius:50%; font-weight:bold;">✕</button></div><div style="overflow-x:auto; max-height:60vh; border:1px solid var(--border-hair); border-radius:var(--radius-md);"><table style="width:100%; border-collapse:collapse; font-size:13px;"><thead style="background:var(--surface-soft); position:sticky; top:0; z-index:10;"><tr><th style="padding:11px 8px; text-align:center;">No</th><th style="padding:11px 8px; text-align:left;">Tanggal</th><th style="padding:11px 8px; text-align:left;">Keterangan</th><th style="padding:11px 8px; text-align:right;">Nominal</th><th style="padding:11px 8px; text-align:right;">Saldo</th></tr></thead><tbody>${rows || '<tr><td colspan="5" style="text-align:center; padding:20px;" class="text-muted">Belum ada data.</td></tr>'}</tbody></table></div>`, true);
}

function openKUA(id) {
  const k = (Array.isArray(S.data.kua) ? S.data.kua : []).find(x => x.id === id);
  if (!k) return;
  const members = (Array.isArray(S.data.anggota) ? S.data.anggota : []).filter(a => a.kua === k.nama);
  const mapsHref = safeUrl(k.maps);
  openModal(`<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:12px;"><div><h2 style="font-size:19px; margin-bottom:3px;">${esc(k.nama)}</h2><p class="text-muted">${esc(k.alamat || 'Kabupaten Bangkalan')}</p>${k.kepala ? `<p class="text-muted" style="margin-top:4px;">Kepala: <strong style="color:var(--txt-main);">${esc(k.kepala)}</strong></p>` : ''}</div>${mapsHref ? `<a href="${esc(mapsHref)}" target="_blank" rel="noopener" class="post-pill-btn soft">${svgIc('pin', 13)}<span>Peta</span></a>` : ''}</div><div style="font-weight:700; font-size:13.5px; margin-bottom:10px; border-top:1px solid var(--border-hair); padding-top:12px;">Daftar Penyuluh (${members.length})</div><div class="thread-list">${members.map(m => threadRowHTML(m, null)).join('') || '<div class="text-muted">Belum ada data penyuluh.</div>'}</div>`);
}

function viewPengurus() {
  const pengurus = Array.isArray(S.data.pengurus) ? S.data.pengurus : [], bidang = Array.isArray(S.data.bidang) ? S.data.bidang : [];
  const fotoById = new Map((Array.isArray(S.data.anggota) ? S.data.anggota : []).map(a => [a.id, a.foto || '']));
  const inti = pengurus.filter(x => x && x.bidang === 'INTI'), dewan = pengurus.filter(x => x && x.bidang === 'DEWAN');
  let html = `<div class="fade-in"><h1 style="margin-bottom:18px;">Struktur Pengurus</h1>`;
  if (dewan.length) html += `<h3 style="margin-bottom:10px;">Dewan & Pelindung</h3><div class="list-grid" style="margin-bottom:20px;">${dewan.map(x => `<div class="list-item">${memberAvatarHTML(x.idAnggota, x.nama || 'Belum Ditetapkan', fotoById.get(x.idAnggota), '', 'width:44px; height:44px; font-size:14px; background:var(--slate);')}<div class="item-info"><div class="item-title">${esc(x.nama || 'Belum Ditetapkan')}</div><div class="item-sub" style="font-weight:700;">${esc(x.jabatan || '-')}</div></div></div>`).join('')}</div>`;
  if (inti.length) html += `<h3 style="margin-bottom:10px;">Pengurus Inti</h3><div class="list-grid" style="margin-bottom:20px;">${inti.map(x => `<div class="list-item" ${x.idAnggota ? `data-act="open-member" data-id="${esc(x.idAnggota)}"` : ''}>${memberAvatarHTML(x.idAnggota, x.nama || '-', fotoById.get(x.idAnggota), '', 'width:44px; height:44px; font-size:14px;')}<div class="item-info"><div class="item-title" style="display:flex;align-items:center;gap:5px;"><span>${esc(x.nama || '-')}</span>${VERIFIED_SVG}</div><div class="item-sub" style="color:var(--accent); font-weight:700;">${esc(x.jabatan || '-')}</div></div></div>`).join('')}</div>`;
  html += `<h3 style="margin-bottom:10px;">Bidang & Seksi</h3><div class="list-grid">${bidang.length ? bidang.map(x => `<div class="list-item" data-act="open-bidang" data-id="${esc(x.id)}"><div class="av-box" style="width:44px; height:44px; background:var(--purple);">${svgIc('layers', 20)}</div><div class="item-info"><div class="item-title">${esc(x.nama || x.id)}</div><div class="item-sub">${x.jumlah || 0} Anggota • Ketuk untuk Tupoksi</div></div></div>`).join('') : `<div class="text-muted social-card" style="text-align:center;">Data Bidang belum tersedia.</div>`}</div></div>`;
  $('#app').innerHTML = html;
}

function openBidang(id) {
  const b = (Array.isArray(S.data.bidang) ? S.data.bidang : []).find(x => x.id === id);
  if (!b) return;
  const fotoById = new Map((Array.isArray(S.data.anggota) ? S.data.anggota : []).map(a => [a.id, a.foto || '']));
  const members = (Array.isArray(S.data.pengurus) ? S.data.pengurus : []).filter(p => p.bidang === id);
  openModal(`<div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:14px;"><div><span class="badge-pill badge-rutan">${esc(b.id)}</span><h2 style="font-size:19px; margin-top:8px;">${esc(b.nama)}</h2></div><button data-act="close-modal" style="background:var(--surface-soft); width:32px; height:32px; border-radius:50%; font-weight:bold;">✕</button></div><p class="text-muted" style="margin-bottom:16px; line-height:1.55;">${esc(b.tupoksi || 'Tugas pokok dan fungsi bidang belum diisi.')}</p><div style="font-weight:800; font-size:14px; margin-bottom:10px; border-bottom:1px solid var(--border-hair); padding-bottom:6px;">Daftar Anggota (${members.length})</div><div style="display:flex; flex-direction:column; gap:8px;">${members.map(m => `<div class="list-item" style="padding:11px;" ${m.idAnggota ? `data-act="open-member" data-id="${esc(m.idAnggota)}"` : ''}>${memberAvatarHTML(m.idAnggota, m.nama, fotoById.get(m.idAnggota), '', 'width:38px; height:38px; font-size:12px;')}<div class="item-info"><div class="item-title" style="font-size:14px;">${esc(m.nama || '-')}</div><div class="item-sub" style="color:var(--accent); font-weight:700;">${esc(m.jabatan || '-')}</div></div></div>`).join('') || '<div class="text-muted" style="text-align:center; padding:16px;">Belum ada data anggota.</div>'}</div>`);
}

function viewKUA() {
  const kua = Array.isArray(S.data.kua) ? S.data.kua : [], anggota = Array.isArray(S.data.anggota) ? S.data.anggota : [];
  $('#app').innerHTML = `
    <div class="fade-in">
      <div class="section-row" style="margin-bottom:12px;"><div><h1>Tempat Tugas</h1><p class="text-muted">${kua.length} KUA Kecamatan & Unit Kerja</p></div></div>
      <div class="search-box" style="margin-bottom:14px;"><input type="search" id="kua-search" placeholder="Cari KUA, kecamatan, atau kepala KUA...">${svgIc('search', 17)}</div>
      <div class="feed-stack" id="kua-list">
        ${kua.map(x => {
          const members = anggota.filter(a => a.kua === x.nama), stack = members.slice(0, 5).map(m => memberAvatarHTML(m.id, m.nama, m.foto, '', '')).join('');
          const mapsHref = safeUrl(x.maps);
          return `<article class="social-card kua-card-item"><div class="post-header" style="margin-bottom:8px;"><div class="av-box" style="width:42px; height:42px; background:linear-gradient(135deg,#0d9488,#059669);">${svgIc('pin', 19)}</div><div class="post-author" data-act="open-kua" data-id="${esc(x.id)}" style="cursor:pointer;"><div class="post-author-row"><span>${esc(x.nama)}</span></div><div class="post-sub">${esc(x.alamat || 'Kabupaten Bangkalan')}</div></div>${mapsHref ? `<a href="${esc(mapsHref)}" target="_blank" rel="noopener" class="post-pill-btn soft">${svgIc('pin', 13)}<span>Peta</span></a>` : ''}</div>${x.kepala ? `<div class="text-muted" style="font-size:12px; margin-bottom:10px;">Kepala KUA: <strong style="color:var(--txt-main);">${esc(x.kepala)}</strong></div>` : ''}<div class="post-actions" style="margin-top:8px;"><div class="mini-stack" data-act="open-kua" data-id="${esc(x.id)}" style="cursor:pointer;"><div class="mini-avatars">${stack}</div><span>${members.length} Penyuluh</span></div><button class="post-pill-btn" data-act="open-kua" data-id="${esc(x.id)}">Lihat Tim</button></div></article>`;
        }).join('')}
      </div>
    </div>`;
  $('#kua-search').oninput = (e) => { const q = e.target.value.toLowerCase(); $$('#kua-list .kua-card-item').forEach(el => { el.style.display = el.innerText.toLowerCase().includes(q) ? 'block' : 'none'; }); };
}

function viewKegiatan() {
  const kegiatan = Array.isArray(S.data.kegiatan) ? S.data.kegiatan : [];
  $('#app').innerHTML = `
    <div class="fade-in">
      <div class="section-row" style="margin-bottom:12px;"><div><h1>Agenda & Kegiatan</h1><p class="text-muted">${kegiatan.length} agenda tercatat</p></div><div style="display:flex; gap:6px;"><button class="post-pill-btn" style="background:var(--purple);" data-act="open-binrohtal" data-loc="rutan">Rutan</button><button class="post-pill-btn" data-act="open-binrohtal" data-loc="polres">Polres</button></div></div>
      <div class="search-box" style="margin-bottom:10px;"><input type="search" id="keg-search" placeholder="Cari agenda, lokasi, atau penanggung jawab...">${svgIc('search', 17)}</div>
      <div class="filter-pills" id="keg-filters" style="margin-bottom:14px;"><button class="fpill ${S.kegiatanFilter === 'semua' ? 'active' : ''}" data-kf="semua">Semua</button><button class="fpill ${S.kegiatanFilter === 'rencana' ? 'active' : ''}" data-kf="rencana">Rencana</button><button class="fpill ${S.kegiatanFilter === 'selesai' ? 'active' : ''}" data-kf="selesai">Selesai</button></div>
      <div class="feed-stack" id="keg-list"></div>
    </div>`;
  const renderKeg = () => {
    const q = ($('#keg-search')?.value || '').toLowerCase();
    const list = kegiatan.filter(x => (S.kegiatanFilter === 'semua' || String(x.status || 'Rencana').toLowerCase().includes(S.kegiatanFilter)) && (!q || `${x.nama} ${x.kategori} ${x.lokasi} ${x.kecamatan} ${x.pj} ${x.keterangan}`.toLowerCase().includes(q)));
    $('#keg-list').innerHTML = list.length ? list.map((x, idx) => {
      const pid = `keg-${idx}-${(x.nama || '').slice(0,10)}`, liked = !!S.likes[pid], saved = !!S.saves[pid], isDone = /selesai/i.test(x.status || '');
      const shareStr = `Agenda IPARI Bangkalan: ${x.nama || ''} | ${x.tanggal || ''} ${x.waktu || ''} | Lokasi: ${x.lokasi || ''}`;
      return `<article class="social-card"><div class="post-header" style="margin-bottom:10px;"><div class="av-box" style="width:38px; height:38px; background:linear-gradient(135deg,#ea580c,#f59e0b);">${svgIc('calendar', 17)}</div><div class="post-author"><div class="post-author-row"><span>${esc(x.nama)}</span></div><div class="post-sub">${esc(x.tanggal || '-')} ${x.waktu ? `• ${esc(x.waktu)} WIB` : ''}</div></div><span class="badge-pill ${isDone ? 'badge-done' : 'badge-polres'}">${esc(x.status || 'Rencana')}</span></div><div style="display:flex; flex-direction:column; gap:6px; font-size:13px; background:var(--surface-soft); padding:12px; border-radius:var(--radius-md);"><div style="display:flex; align-items:center; gap:6px;">${svgIc('pin', 14)}<span>${esc(x.lokasi || '-')}${x.kecamatan ? ` (${esc(x.kecamatan)})` : ''}</span></div>${x.pj ? `<div style="display:flex; align-items:center; gap:6px;">${svgIc('users', 14)}<span>PJ: <strong>${esc(x.pj)}</strong></span></div>` : ''}${x.keterangan ? `<p class="text-muted" style="font-size:12px; margin-top:2px;">${esc(x.keterangan)}</p>` : ''}</div><div class="post-actions"><div class="action-icons"><button class="react-btn ${liked ? 'liked' : ''}" data-base="12" data-act="toggle-like" data-id="${esc(pid)}">${svgIc('heart', 18)}<span class="like-count">${12 + (liked ? 1 : 0)}</span></button><button class="react-btn ${saved ? 'bookmarked' : ''}" data-act="toggle-save" data-id="${esc(pid)}" data-title="${esc(x.nama)}" data-route="kegiatan">${svgIc('bookmark', 18)}</button><button class="react-btn" data-act="share" data-text="${esc(shareStr)}">${svgIc('share', 18)}</button></div><span class="badge-pill">${esc(x.kategori || 'Umum')}</span></div></article>`;
    }).join('') : `<div class="social-card text-muted" style="text-align:center; padding:24px;">Tidak ada agenda kegiatan ditemukan.</div>`;
  };
  $$('#keg-filters .fpill').forEach(b => { b.onclick = () => { S.kegiatanFilter = b.dataset.kf; $$('#keg-filters .fpill').forEach(x => x.classList.toggle('active', x === b)); renderKeg(); }; });
  $('#keg-search').oninput = renderKeg; renderKeg();
}

function viewUnduhan() {
  const unduhan = Array.isArray(S.data.unduhan) ? S.data.unduhan : [];
  const cats = ['semua', 'Audio MP3', ...new Set(unduhan.map(u => u.kategori).filter(Boolean))];
  $('#app').innerHTML = `
    <div class="fade-in">
      <div class="section-row" style="margin-bottom:12px;"><div><h1>Pusat Unduhan</h1><p class="text-muted">Audio MP3 resmi & dokumen organisasi</p></div></div>
      <div class="search-box" style="margin-bottom:10px;"><input type="search" id="unduh-search" placeholder="Cari lagu atau dokumen SK...">${svgIc('search', 17)}</div>
      <div class="filter-pills" id="unduh-cats" style="margin-bottom:14px;">${cats.map(c => `<button class="fpill ${S.unduhanCat === c ? 'active' : ''}" data-ucat="${esc(c)}">${esc(c === 'semua' ? 'Semua' : c)}</button>`).join('')}</div>
      <div class="feed-stack" id="unduh-list"></div>
    </div>`;
  const renderUnduhan = () => {
    const q = ($('#unduh-search')?.value || '').toLowerCase(), playing = S.sp.playing && !bgmEl.paused;
    let html = '';
    if (S.unduhanCat === 'semua' || S.unduhanCat === 'Audio MP3') {
      OFFICIAL_TRACKS.map((t, i) => ({ ...t, idx: i })).filter(t => !q || `${t.title} ${t.subtitle} mp3 audio`.toLowerCase().includes(q)).forEach(t => {
        const isThis = playing && S.sp.index === t.idx;
        html += `<article class="social-card" style="border:1px solid rgba(37,99,235,0.22);"><div class="post-header" style="margin-bottom:10px;"><div class="av-box" style="width:40px; height:40px; background:linear-gradient(135deg,#12151f,#2563eb);">${svgIc('music', 18)}</div><div class="post-author"><div class="post-author-row"><span>${esc(t.title)}</span></div><div class="post-sub">Audio MP3 • ${esc(t.subtitle)}</div></div><span class="badge-pill badge-polres">MP3</span></div><div style="display:flex; gap:8px;"><button class="chip-btn" style="flex:1;" data-unduh-play="${t.idx}" data-act="unduh-play" data-idx="${t.idx}">${svgIc(isThis ? 'pause' : 'play', 13)}<span>${isThis ? 'Jeda' : 'Putar'}</span></button><a href="${esc(t.url)}" download="${esc(t.file)}" target="_blank" rel="noopener" class="chip-btn" style="flex:1; background:var(--accent); color:#fff;">${svgIc('download', 13)}<span>Unduh MP3</span></a></div></article>`;
      });
    }
    if (S.unduhanCat !== 'Audio MP3') {
      unduhan.filter(x => (S.unduhanCat === 'semua' || x.kategori === S.unduhanCat) && (!q || `${x.judul} ${x.kategori} ${x.deskripsi} ${x.tipe}`.toLowerCase().includes(q))).forEach((x, idx) => {
        const docId = `doc-${idx}-${(x.judul || '').slice(0,12)}`, saved = !!S.saves[docId];
        const lihatHref = safeUrl(x.lihat), unduhHref = safeUrl(x.unduh);
        html += `<article class="social-card"><div class="post-header" style="margin-bottom:8px;"><div class="av-box" style="width:40px; height:40px; background:linear-gradient(135deg,#0d9488,#2563eb);">${svgIc('download', 18)}</div><div class="post-author"><div class="post-author-row"><span>${esc(x.judul)}</span></div><div class="post-sub">${esc(x.kategori || 'Dokumen')}${x.tipe ? ` • ${esc(x.tipe)}` : ''}</div></div><button class="gc-save-btn ${saved ? 'saved' : ''}" data-act="toggle-save" data-id="${esc(docId)}" data-title="${esc(x.judul)}" data-route="unduhan" title="Simpan">${svgIc('bookmark', 14)}</button></div>${x.deskripsi ? `<p class="text-muted" style="font-size:12.5px; margin-bottom:12px;">${esc(x.deskripsi)}</p>` : ''}<div style="display:flex; gap:8px;">${x.siap && lihatHref ? `<a href="${esc(lihatHref)}" target="_blank" rel="noopener" class="chip-btn" style="flex:1;">${svgIc('eye', 13)}<span>Lihat</span></a>` : ''}${x.siap && unduhHref ? `<a href="${esc(unduhHref)}" target="_blank" rel="noopener" class="chip-btn" style="flex:1; background:var(--accent); color:#fff;">${svgIc('download', 13)}<span>Unduh</span></a>` : `<span class="chip-btn" style="flex:1; opacity:0.5;">Segera</span>`}</div></article>`;
      });
    }
    $('#unduh-list').innerHTML = html || `<div class="social-card text-muted" style="text-align:center; padding:24px;">Tidak ada file ditemukan.</div>`;
  };
  $$('#unduh-cats .fpill').forEach(b => { b.onclick = () => { S.unduhanCat = b.dataset.ucat; $$('#unduh-cats .fpill').forEach(x => x.classList.toggle('active', x === b)); renderUnduhan(); }; });
  $('#unduh-search').oninput = renderUnduhan; renderUnduhan();
}

function viewProfil() {
  const p = S.data.profil || {}, misi = [1,2,3,4,5].map(i=>p['Misi '+i]).filter(Boolean);
  const savedItems = Object.values(S.saves || {}), friendMembers = (Array.isArray(S.data.anggota) ? S.data.anggota : []).filter(a => S.friends.includes(a.id));
  $('#app').innerHTML = `
    <div class="fade-in feed-stack">
      <div class="social-card" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
        <div style="display:flex; align-items:center; gap:12px;"><img src="https://drive.google.com/thumbnail?id=1Q8-v_by8l2iXl4pKhAUyztSoiakhjVGS&sz=w192" style="width:54px; height:54px; border-radius:50%; background:#fff; padding:4px; border:1px solid var(--border-hair);" referrerpolicy="no-referrer"><div><div style="display:flex; align-items:center; gap:5px;"><h2>iparibangkalan</h2>${VERIFIED_SVG}</div><p class="text-muted">Portal Resmi PD IPARI Kab. Bangkalan</p></div></div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;"><button class="post-pill-btn soft" data-go="pengurus">Pengurus</button><button class="post-pill-btn soft" data-go="kua">Tempat Tugas</button><button class="post-pill-btn" data-go="unduhan">Unduhan</button></div>
      </div>
      <div class="social-card">
        <div class="section-row" style="margin-bottom:10px;"><h3>Tersimpan (${savedItems.length})</h3><span class="text-muted" style="font-size:12px;">Bookmark kartu & agenda</span></div>
        ${savedItems.length ? `<div style="display:flex; flex-direction:column; gap:8px;">${savedItems.map(item => `<div class="thread-row" style="background:var(--surface-soft);"><div class="av-box" style="width:36px; height:36px; background:var(--accent-soft); color:var(--accent);">${svgIc('bookmark', 16)}</div><div class="thread-info" data-act="open-saved" data-id="${esc(item.id)}" data-route="${esc(item.route)}"><div class="thread-name">${esc(item.title)}</div><div class="thread-sub">Ketuk untuk membuka</div></div><button class="post-pill-btn soft" data-act="remove-saved" data-id="${esc(item.id)}" data-title="${esc(item.title)}" data-route="${esc(item.route)}">Hapus</button></div>`).join('')}</div>` : `<div class="text-muted" style="font-size:12.5px;">Belum ada item disimpan.</div>`}
      </div>
      <div class="social-card">
        <div class="section-row" style="margin-bottom:10px;"><h3>Teman Saya (${friendMembers.length})</h3><button class="post-pill-btn soft" data-act="go-dir" data-mode="teman">Lihat Semua</button></div>
        ${friendMembers.length ? `<div class="friends-scroll">${friendMembers.map(m => `<div class="friend-card" style="flex:0 0 132px; padding:11px 8px;" data-act="open-member" data-id="${esc(m.id)}">${memberAvatarHTML(m.id, m.nama, m.foto, '', 'width:46px; height:46px; font-size:15px;')}<div class="friend-name">${esc(shortName(m.nama))}</div><div class="friend-role">${esc(m.kua || m.jabatan || '-')}</div></div>`).join('')}</div>` : `<div class="text-muted" style="font-size:12.5px;">Belum ada teman ditambahkan.</div>`}
      </div>
      <div class="social-card" style="background:linear-gradient(135deg, #2563eb, #7c3aed); color:#fff;"><div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:1px; opacity:0.85; margin-bottom:6px;">Visi</div><p style="font-size:17px; font-weight:700; line-height:1.4;">${esc(p['Visi'] || '-')}</p></div>
      <div class="social-card"><h3 style="margin-bottom:14px;">Misi Organisasi</h3><ul style="list-style:none; display:flex; flex-direction:column; gap:10px;">${misi.map((m,i)=>`<li style="display:flex; gap:10px; font-size:14px;"><span style="width:24px; height:24px; border-radius:50%; background:var(--accent); color:#fff; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:800; flex-shrink:0;">${i+1}</span><span>${esc(m)}</span></li>`).join('')}</ul></div>
      <div class="social-card"><h3 style="margin-bottom:14px;">Kontak & Sekretariat</h3><div style="display:grid; gap:12px; font-size:14px;"><div><div class="text-muted">Alamat</div><div style="font-weight:600;">${esc(p['Alamat Sekretariat'] || '-')}</div></div><div><div class="text-muted">Email / Telepon</div><div style="font-weight:600;">${esc(p['Email'] || '-')} / ${esc(p['Telepon'] || '-')}</div></div><div><div class="text-muted">Masa Bakti</div><div style="font-weight:600;">${esc(p['Masa Bakti Pengurus'] || '-')}</div></div></div></div>
    </div>`;
}

function viewSurat() {
  $('#app').innerHTML = `<div class="fade-in" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:58vh; text-align:center;"><div class="social-card" style="max-width:420px; padding:32px;"><div style="width:64px; height:64px; border-radius:20px; background:var(--surface-soft); display:flex; align-items:center; justify-content:center; margin:0 auto 18px;"><svg width="32" height="32" fill="none" stroke="var(--warning)" stroke-width="2" viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg></div><h2 style="margin-bottom:8px;">Modul Surat Otomatis</h2><p class="text-muted" style="margin-bottom:20px;">Layanan sedang dalam tahap pemeliharaan.</p><button class="post-pill-btn" style="padding:10px 22px;" data-go="beranda">Kembali ke Beranda</button></div></div>`;
}

init();
