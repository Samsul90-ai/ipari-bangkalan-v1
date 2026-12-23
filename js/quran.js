const QURAN_CACHE = 'ipari_quran_v4';
const JUZ_START = [
  [1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],
  [9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],
  [29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]
];

export function initQuran({ S, $, $$, esc, safeUrl, ICONS, svgIc, toast, pauseBgm }) {
  S.quran = {
    listMode: 'surah',
    surahList: JSON.parse(localStorage.getItem(QURAN_CACHE) || 'null'),
    activeSurah: null,
    activeJuz: null,
    juzAyahs: null,
    qari: '05',
    mode: 'lengkap',
    fontSize: 28
  };
  S.audio = { playlist: [], currentIndex: 0, isPlaying: false, title: '' };

  let currentAyahs = [];
  let currentTitle = '';
  let currentIsJuz = false;

  const audioEl = $('#global-audio');
  const playerUI = $('#audio-player');

  function viewAlQuran() {
    $('#app').innerHTML = `
      <div class="fade-in">
        <div class="quran-header">
          <div><h1>Al-Qur'an Digital</h1><p class="text-muted">Terjemahan Kemenag & Audio Murottal</p></div>
          <div class="segmented-control" id="q-tabs">
            <button class="${S.quran.listMode === 'surah' ? 'active' : ''}" data-qtab="surah">Per Surat</button>
            <button class="${S.quran.listMode === 'juz' ? 'active' : ''}" data-qtab="juz">Per Juz</button>
          </div>
        </div>
        <div id="q-content">
          <div class="skeleton" style="height:56px; margin-bottom:14px;"></div>
          <div class="skeleton" style="height:80px; margin-bottom:10px;"></div>
          <div class="skeleton" style="height:80px;"></div>
        </div>
      </div>`;
    $$('#q-tabs button').forEach(b => {
      b.onclick = () => {
        S.quran.listMode = b.dataset.qtab;
        $$('#q-tabs button').forEach(x => x.classList.toggle('active', x === b));
        loadQuranContent();
      };
    });
    loadQuranContent();
  }

  async function loadQuranContent() {
    const container = $('#q-content');
    if (!container) return;
    container.innerHTML = '<div class="skeleton" style="height:56px; margin-bottom:14px;"></div><div class="skeleton" style="height:80px;"></div>';
    if (S.quran.listMode === 'juz') {
      container.innerHTML = `<div class="list-grid">${Array.from({length: 30}, (_, i) => `
        <div class="list-item" data-qaction="open-juz" data-val="${i+1}">
          <div class="av-box" style="width:42px; height:42px;">${i+1}</div>
          <div class="item-info"><div class="item-title">Juz ${i+1}</div></div>
        </div>`).join('')}</div>`;
      return;
    }
    if (!S.quran.surahList) {
      try {
        const res = await fetch('https://equran.id/api/v2/surat');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const json = await res.json();
        if (json.code === 200) {
          S.quran.surahList = json.data;
          localStorage.setItem(QURAN_CACHE, JSON.stringify(json.data));
        } else throw new Error('API Error');
      } catch (e) {
        container.innerHTML = `<div class="social-card" style="color:var(--danger);">Gagal memuat daftar surat.</div>`;
        return;
      }
    }
    container.innerHTML = `
      <div style="margin-bottom:14px; position:relative;">
        <input type="search" id="q-search" class="search-bar" placeholder="Cari surat...">
        <svg style="position:absolute; left:14px; top:13px; color:var(--txt-muted);" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${ICONS.search}</svg>
      </div>
      <div class="surah-grid" id="surah-grid">
        ${S.quran.surahList.map(s => `
          <div class="surah-card" data-qaction="open-surah" data-val="${Number(s.nomor)}">
            <div class="surah-num">${Number(s.nomor)}</div>
            <div class="item-info"><div class="item-title">${esc(s.namaLatin)}</div><div class="item-sub">${esc(s.arti)} • ${Number(s.jumlahAyat)} Ayat</div></div>
            <div class="surah-arab">${esc(s.nama)}</div>
          </div>`).join('')}
      </div>`;
    $('#q-search').oninput = (e) => {
      const q = e.target.value.toLowerCase();
      $$('.surah-card').forEach(c => { c.style.display = c.innerText.toLowerCase().includes(q) ? 'flex' : 'none'; });
    };
  }

  async function openSurah(nomor) {
    const container = $('#q-content');
    if (!container) return;
    container.innerHTML = '<div class="skeleton" style="height:380px;"></div>';
    try {
      const res = await fetch(`https://equran.id/api/v2/surat/${Number(nomor)}`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      if (json.code === 200) {
        S.quran.activeSurah = json.data;
        S.quran.activeJuz = null;
        renderQuranReader(false);
      } else throw new Error('API Error');
    } catch (e) {
      container.innerHTML = `<div style="color:var(--danger); padding:20px;">Gagal memuat surat.</div>`;
    }
  }

  async function openJuz(nomor) {
    const container = $('#q-content');
    if (!container) return;
    container.innerHTML = '<div class="skeleton" style="height:380px;"></div>';
    const juzNum = Number(nomor);
    const start = JUZ_START[juzNum - 1];
    const end = juzNum < 30 ? JUZ_START[juzNum] : [114, 6];
    try {
      let ayahs = [];
      for (let i = start[0]; i <= end[0]; i++) {
        const res = await fetch(`https://equran.id/api/v2/surat/${i}`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const json = await res.json();
        if (json.code === 200) {
          const s = json.data;
          const from = (i === start[0]) ? start[1] : 1;
          const to = (i === end[0]) ? end[1] : s.ayat.length;
          s.ayat.forEach(a => {
            if (a.nomorAyat >= from && a.nomorAyat <= to) ayahs.push({ ...a, surahName: s.namaLatin });
          });
        }
      }
      S.quran.activeJuz = juzNum;
      S.quran.juzAyahs = ayahs;
      S.quran.activeSurah = null;
      renderQuranReader(true);
    } catch (e) {
      container.innerHTML = `<div style="color:var(--danger); padding:20px;">Gagal memuat Juz.</div>`;
    }
  }

  function renderQuranReader(isJuz = false) {
    const q = S.quran;
    const container = $('#q-content');
    if (!container) return;
    currentIsJuz = isJuz;
    currentAyahs = isJuz ? (q.juzAyahs || []) : (q.activeSurah?.ayat || []);
    currentTitle = isJuz ? `Juz ${q.activeJuz}` : (q.activeSurah?.namaLatin || '');

    S.audio.playlist = currentAyahs
      .map(a => ({ url: safeUrl(a.audio ? a.audio[q.qari] : ''), ayah: a.nomorAyat }))
      .filter(a => a.url);

    container.innerHTML = `
      <div class="reader-topbar">
        <button class="icon-btn" data-qaction="back-list" aria-label="Kembali">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div style="font-weight:800; font-size:15px;">${esc(currentTitle)}</div>
        <div class="reader-actions">
          <div class="segmented-control" style="padding:3px;">
            <button class="${q.mode === 'lengkap' ? 'active' : ''}" data-qaction="set-mode" data-val="lengkap">Lengkap</button>
            <button class="${q.mode === 'arab' ? 'active' : ''}" data-qaction="set-mode" data-val="arab">Arab Saja</button>
          </div>
          <select id="qari-select" class="chip-btn" style="padding:6px 12px;">
            <option value="01" ${q.qari==='01'?'selected':''}>Al-Juhany</option>
            <option value="02" ${q.qari==='02'?'selected':''}>Al-Qasim</option>
            <option value="03" ${q.qari==='03'?'selected':''}>As-Sudais</option>
            <option value="04" ${q.qari==='04'?'selected':''}>Al-Dossari</option>
            <option value="05" ${q.qari==='05'?'selected':''}>Misyari Rasyid</option>
          </select>
        </div>
      </div>
      <div class="${q.mode === 'arab' ? 'arab-only-mode' : ''}" id="ayah-container">
        ${currentAyahs.map((a, index) => `
          <div class="ayah-block" id="ayah-${Number(a.nomorAyat)}">
            <div class="ayah-text" data-ayah="${Number(a.nomorAyat)}" style="font-size:${q.fontSize}px">${esc(a.teksArab)}</div>
            ${q.mode === 'lengkap' ? `
              <div class="ayah-latin">${esc(a.teksLatin)}</div>
              <div class="ayah-trans">${esc(a.teksIndonesia)}</div>
              <div class="ayah-tools" style="margin-top:14px; display:flex; gap:8px;">
                ${a.audio && a.audio[q.qari] ? `<button class="chip-btn" data-qaction="play-ayah" data-idx="${index}" style="padding:6px 12px; font-size:12px;">${svgIc('play', 12)}<span>Putar</span></button>` : ''}
                <button class="chip-btn" data-qaction="copy-ayah" data-idx="${index}" style="padding:6px 12px; font-size:12px;">${svgIc('copy', 12)}<span>Salin</span></button>
              </div>` : ''}
          </div>`).join('')}
      </div>
      <div style="position:fixed; bottom:96px; right:16px; display:flex; flex-direction:column; gap:8px; z-index:90;">
        <button class="icon-btn" data-qaction="font-delta" data-val="2" style="width:42px; height:42px; box-shadow:var(--shadow-card); font-weight:800; background:var(--surface);">A+</button>
        <button class="icon-btn" data-qaction="font-delta" data-val="-2" style="width:42px; height:42px; box-shadow:var(--shadow-card); font-weight:800; background:var(--surface);">A-</button>
      </div>`;
    $('#qari-select').onchange = (e) => { q.qari = e.target.value; audioStop(); renderQuranReader(isJuz); };
  }

  function setQuranMode(mode) { S.quran.mode = mode; renderQuranReader(S.quran.activeJuz !== null); }
  function changeFontSize(delta) {
    S.quran.fontSize = Math.max(20, Math.min(48, S.quran.fontSize + delta));
    $$('.ayah-text').forEach(el => el.style.fontSize = S.quran.fontSize + 'px');
  }
  function copyAyah(idx) {
    const a = currentAyahs[idx];
    if (!a) return;
    const surah = currentIsJuz ? a.surahName : (S.quran.activeSurah?.namaLatin || '');
    navigator.clipboard?.writeText(`${a.teksArab}\n\n"${a.teksIndonesia}"\n(QS. ${surah}: ${a.nomorAyat})`)
      .then(() => toast(`QS. ${surah}: ${a.nomorAyat} berhasil disalin`))
      .catch(() => toast('Gagal menyalin ayat'));
  }

  function playAudio(index) { S.audio.title = currentTitle; S.audio.currentIndex = index; playFromIndex(index); }
  function playFromIndex(index) {
    const track = S.audio.playlist[index];
    if (!track || !track.url) { toast('Audio tidak tersedia, lanjut...'); return audioNext(); }
    pauseBgm();
    audioEl.src = track.url;
    audioEl.play().then(() => { S.audio.isPlaying = true; updatePlayerUI(); playerUI.classList.add('show'); })
      .catch(() => { toast('Gagal memutar audio.'); S.audio.isPlaying = false; updatePlayerUI(); });
  }
  function audioToggle() {
    if (!audioEl.src) return;
    if (S.audio.isPlaying) audioEl.pause();
    else { pauseBgm(); audioEl.play(); }
    S.audio.isPlaying = !S.audio.isPlaying;
    updatePlayerUI();
  }
  function audioNext() {
    const nextIdx = S.audio.currentIndex + 1;
    if (nextIdx >= S.audio.playlist.length) { audioStop(); return; }
    S.audio.currentIndex = nextIdx;
    playFromIndex(nextIdx);
  }
  function audioPrev() {
    const prevIdx = S.audio.currentIndex - 1;
    if (prevIdx < 0) return;
    S.audio.currentIndex = prevIdx;
    playFromIndex(prevIdx);
  }
  function audioStop() {
    audioEl.pause(); audioEl.currentTime = 0; audioEl.src = '';
    S.audio.isPlaying = false;
    playerUI.classList.remove('show');
  }
  function updatePlayerUI() {
    const track = S.audio.playlist[S.audio.currentIndex];
    if (!track) return;
    $('#audio-title').textContent = S.audio.title;
    $('#audio-subtitle').textContent = `Ayat ${track.ayah}`;
    $('#audio-play-icon').innerHTML = S.audio.isPlaying
      ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'
      : '<path d="M8 5v14l11-7z"/>';
  }

  $('#app')?.addEventListener('click', (e) => {
    const el = e.target.closest('[data-qaction]');
    if (!el) return;
    const act = el.dataset.qaction;
    if (act === 'open-juz') openJuz(el.dataset.val);
    else if (act === 'open-surah') openSurah(el.dataset.val);
    else if (act === 'back-list') loadQuranContent();
    else if (act === 'set-mode') setQuranMode(el.dataset.val);
    else if (act === 'play-ayah') playAudio(Number(el.dataset.idx));
    else if (act === 'copy-ayah') copyAyah(Number(el.dataset.idx));
    else if (act === 'font-delta') changeFontSize(Number(el.dataset.val));
  });

  playerUI?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-audio]');
    if (!btn) return;
    const act = btn.dataset.audio;
    if (act === 'prev') audioPrev();
    else if (act === 'toggle') audioToggle();
    else if (act === 'next') audioNext();
    else if (act === 'stop') audioStop();
  });

  audioEl.addEventListener('ended', audioNext);
  audioEl.addEventListener('error', () => { if (S.audio.isPlaying) { toast('File audio rusak, lanjut...'); audioNext(); } });

  return { viewAlQuran, audioStop };
}
