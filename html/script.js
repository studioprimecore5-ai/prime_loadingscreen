/* Prime Loadingscreen | PrimeCore Studio */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const arr = (v) => (Array.isArray(v) ? v : []);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => { u = String(u || '').trim(); return /^\s*javascript:/i.test(u) ? '' : u; };

  // Used only when previewing in a normal browser (no FiveM handover data)
  const PREVIEW = {
    general: { serverName: 'Prime RP', tagline: 'Preview mode (no server data)', logo: 'assets/logo.svg', accentColor: '#38bdf8',
      statusLabel: 'Players Online', discord: '#', tiktok: '#', youtube: '#', instagram: '#', website: '',
      backgroundType: 'image', backgrounds: [], backgroundVideo: '', videoSound: false, videoVolume: 0.3 },
    music: { enabled: true, shuffle: false, volume: 0.3, tracks: [] },
    keybinds: [{ key: 'F1', action: 'Phone' }, { key: 'F2', action: 'Inventory' }],
    rules: ['Respect all players.', 'No RDM / VDM.'],
    staff: [{ name: 'Owner', role: 'Owner', avatar: '' }],
    news: [{ title: 'Welcome!', date: '2026-11-15', body: 'This is a preview.' }],
    tips: ['Press F1 to open the phone.'],
  };

  // In-game preview: the editor loads this page in an iframe and provides the data
  let previewData = null;
  try { if (window.parent !== window) previewData = window.parent.PRIME_PREVIEW_DATA || null; } catch (e) { /* not same origin */ }
  const isPreview = !!previewData;
  const handover = previewData || window.nuiHandoverData || {};

  // Data source: 1) FiveM handover (live, from server)  2) ../data.json  3) built-in preview
  const hasHandover = handover.lsConfig && Object.keys(handover.lsConfig).length;
  if (hasHandover) boot(handover.lsConfig, isPreview ? 'editor-preview' : 'handover');
  else fetch('../data.json').then((r) => r.json()).then((d) => boot(d, 'data.json')).catch(() => boot(PREVIEW, 'preview'));

  function boot(raw, source) {
  console.log('[Prime] Loading screen data source: ' + source);
  const general = Object.assign({}, PREVIEW.general, raw.general || {});
  const music = Object.assign({}, PREVIEW.music, raw.music || {});

  /* ================= Accent color ================= */
  const hex = /^#?([0-9a-f]{6})$/i.exec(String(general.accentColor || '').trim());
  if (hex) {
    const n = parseInt(hex[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const mix = (c) => Math.round(c + (255 - c) * 0.45);
    const root = document.documentElement.style;
    root.setProperty('--accent', `rgb(${r},${g},${b})`);
    root.setProperty('--accent-2', `rgb(${mix(r)},${mix(g)},${mix(b)})`);
    root.setProperty('--accent-glow', `rgba(${r},${g},${b},.45)`);
    root.setProperty('--accent-soft', `rgba(${r},${g},${b},.55)`);
  }

  /* ================= Top left ================= */
  document.title = general.serverName || 'Loading';
  $('#serverName').textContent = general.serverName || '';
  $('#tagline').textContent = general.tagline || '';
  $('#wServer').textContent = general.serverName || '';
  $('#logo').setAttribute('src', safeUrl(general.logo));
  $('#statusLabel').textContent = (general.statusLabel || 'Players Online') + ':';
  if (handover.players != null) $('#players').textContent = `${handover.players}/${handover.maxPlayers ?? '?'}`;
  else $('#players').textContent = '-';
  const pname = handover.playerName || 'Player';
  $('#pName').textContent = pname;
  $('#pAvatar').textContent = pname.trim().charAt(0).toUpperCase() || '?';

  /* ================= Socials ================= */
  const ICONS = {
    discord: '<svg viewBox="0 0 24 24"><path d="M8 6.5a14 14 0 0 1 8 0M7 17.5a14 14 0 0 0 10 0"/><path d="M8.5 6 7 4.5C5 5 3.8 5.8 3 6.5 1.6 9.5 1.2 12.6 1.6 16c1.5 1.3 3.4 2.2 5.4 2.6l1.2-2M15.5 6 17 4.5c2 .5 3.2 1.3 4 2 1.4 3 1.8 6.1 1.4 9.5-1.5 1.3-3.4 2.2-5.4 2.6l-1.2-2"/><circle cx="9" cy="12.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="12.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.2 4.4 5 4.7"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9v6l5-3z" fill="currentColor"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/></svg>',
    website: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  };
  $('#socials').innerHTML = Object.keys(ICONS)
    .filter((k) => general[k])
    .map((k) => `<a class="glass" href="${esc(safeUrl(general[k]))}" title="${k}">${ICONS[k]}</a>`).join('');

  const toast = (msg) => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800); };
  // Links can't open from the loading screen browser - copy to clipboard instead
  $('#socials').addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault();
    const t = document.createElement('textarea'); t.value = a.getAttribute('href');
    document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    toast(`${a.title} link copied!`);
  });

  /* ================= Background ================= */
  const bgs = arr(general.backgrounds).map(safeUrl).filter(Boolean);
  const layers = [$('#bgA'), $('#bgB')];
  const video = $('#bgVideo');
  const videoUrl = safeUrl(general.backgroundVideo);
  const mode = general.backgroundType || 'image';

  const startImages = () => {
    if (!bgs.length || mode === 'gradient') { layers[0].classList.add('default'); return; }
    let bi = 0, li = 0;
    const showBg = () => {
      const el = layers[li];
      el.style.backgroundImage = `url("${bgs[bi].replace(/"/g, '%22')}")`;
      el.classList.add('show'); layers[1 - li].classList.remove('show');
      li = 1 - li; bi = (bi + 1) % bgs.length;
    };
    showBg();
    if (bgs.length > 1) setInterval(showBg, 9000);
  };

  // Video candidates: the configured URL, the same name with the other extension,
  // and finally videos/background.webm / .mp4 (so just dropping a file in works).
  const candidates = [];
  const addCand = (u) => { if (u && !candidates.includes(u)) candidates.push(u); };
  if (mode === 'video' || (mode === 'image' && !bgs.length)) {
    if (videoUrl) {
      addCand(videoUrl);
      if (/\.mp4$/i.test(videoUrl)) addCand(videoUrl.replace(/\.mp4$/i, '.webm'));
      if (/\.webm$/i.test(videoUrl)) addCand(videoUrl.replace(/\.webm$/i, '.mp4'));
    }
    addCand('videos/background.webm');
    addCand('videos/background.mp4');
  }

  if (candidates.length) {
    let ci = -1, done = false;
    video.muted = !general.videoSound;
    video.volume = Math.max(0, Math.min(1, Number(general.videoVolume) || 0.3));
    const tryNext = () => {
      if (done) return;
      ci++;
      if (ci >= candidates.length) {            // nothing worked -> images / gradient
        done = true;
        console.log('[Prime] No playable background video found, using images/gradient');
        video.removeAttribute('src'); video.load();
        startImages();
        return;
      }
      console.log('[Prime] Trying background video: ' + candidates[ci]);
      video.src = candidates[ci];
      video.load();
      video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
    };
    video.addEventListener('playing', () => { done = true; video.classList.add('show'); console.log('[Prime] Playing: ' + video.currentSrc); });
    video.addEventListener('error', tryNext);
    tryNext();
  } else {
    startImages();
  }

  /* ================= Panels (modal) ================= */
  const keybinds = arr(raw.keybinds), rules = arr(raw.rules), staff = arr(raw.staff), news = arr(raw.news);
  const empty = (t) => `<p class="empty">${t}</p>`;
  const PANELS = {
    keybinds: ['Keybinds', () => keybinds.length
      ? `<div class="keys">${keybinds.map((k) => `<div class="key-row"><kbd>${esc(k.key)}</kbd><span>${esc(k.action)}</span></div>`).join('')}</div>`
      : empty('No keybinds listed.')],
    rules: ['Server Rules', () => rules.length
      ? `<ol class="rules">${rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ol>` : empty('No rules listed.')],
    staff: ['Staff Team', () => staff.length
      ? `<div class="staff">${staff.map((s) => {
          const av = safeUrl(s.avatar)
            ? `<img class="avatar" src="${esc(safeUrl(s.avatar))}" alt="">`
            : `<div class="avatar">${esc((s.name || '?').charAt(0).toUpperCase())}</div>`;
          return `<div class="staff-card">${av}<div><b>${esc(s.name)}</b><small>${esc(s.role)}</small></div></div>`;
        }).join('')}</div>` : empty('No staff listed.')],
    news: ['Latest News', () => news.length
      ? news.map((n) => `<article class="news-item"><time>${esc(n.date)}</time><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p></article>`).join('')
      : empty('No news yet.')],
  };
  let openPanel = null;
  const closeModal = () => { $('#modal').classList.remove('open'); openPanel = null; document.querySelectorAll('.icon-btn').forEach((b) => b.classList.remove('active')); };
  const openModal = (key) => {
    if (openPanel === key) return closeModal();
    const [title, body] = PANELS[key];
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = body();
    $('#modalBody').scrollTop = 0;
    $('#modal').classList.add('open');
    openPanel = key;
    document.querySelectorAll('.icon-btn').forEach((b) => b.classList.toggle('active', b.dataset.panel === key));
  };
  $('#menu').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) openModal(b.dataset.panel); });
  $('#modalClose').onclick = closeModal;
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keyup', (e) => {
    if (e.key !== 'Escape') return;
    if (openPanel) closeModal();
    else if (isPreview) window.parent.postMessage({ action: 'closePreview' }, '*');
  });

  /* ================= Tips ================= */
  const tips = arr(raw.tips);
  if (!tips.length) $('#tipBox').style.display = 'none';
  else {
    let ti = 0;
    $('#tip').textContent = tips[0];
    if (tips.length > 1) setInterval(() => {
      $('#tipBox').classList.add('hide');
      setTimeout(() => { ti = (ti + 1) % tips.length; $('#tip').textContent = tips[ti]; $('#tipBox').classList.remove('hide'); }, 400);
    }, 7000);
  }

  /* ================= Progress ================= */
  let maxProgress = 0;
  const setProgress = (f) => {
    const p = Math.max(maxProgress, Math.min(100, Math.round((f || 0) * 100)));
    maxProgress = p;
    $('#bar').style.width = p + '%';
    $('#percent').textContent = p + '%';
  };
  const setStatus = (t) => { if (t) $('#status').textContent = t; };

  /* ================= Music ================= */
  const audio = new Audio();
  const tracks = arr(music.tracks).filter((t) => t && t.url);
  let idx = 0, errors = 0, seeking = false;
  const fill = (el) => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');
  const fmt = (s) => (isFinite(s) ? `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '00:00');
  const PLAY = '<path d="M8 5v14l11-7z"/>', PAUSE = '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>';
  const VOL = '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>';
  const MUTED = '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>';

  audio.volume = Math.max(0, Math.min(1, Number(music.volume) || 0.3));
  $('#volume').value = Math.round(audio.volume * 100); fill($('#volume')); fill($('#seek'));

  if (music.shuffle) {
    for (let i = tracks.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tracks[i], tracks[j]] = [tracks[j], tracks[i]]; }
  }

  const updatePlayer = () => {
    const t = tracks[idx];
    $('#trackTitle').textContent = t ? (t.title || 'Unknown track') : 'No music';
    $('#trackArtist').textContent = t ? (t.artist || '') : '';
    $('#playIcon').innerHTML = audio.paused ? PLAY : PAUSE;
    $('#volIcon').innerHTML = audio.muted || audio.volume === 0 ? MUTED : VOL;
    const cover = $('#cover'), img = t && safeUrl(t.cover);
    cover.style.backgroundImage = img ? `url("${img.replace(/"/g, '%22')}")` : '';
    cover.classList.toggle('has-img', !!img);
  };
  // FiveM's nui:// does not support range requests, so a normal <audio src> cannot seek
  // (it jumps back to 00:00). Load the whole file into memory as a Blob -> seeking works.
  const blobCache = {};
  const resolveSrc = (url) => {
    if (blobCache[url]) return Promise.resolve(blobCache[url]);
    return fetch(url)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then((b) => (blobCache[url] = URL.createObjectURL(b)))
      .catch(() => url);   // file:// preview or blocked external link -> play directly
  };
  let playToken = 0;
  const play = (i) => {
    if (!tracks.length) return;
    idx = (i + tracks.length) % tracks.length;
    const token = ++playToken;
    updatePlayer();
    resolveSrc(safeUrl(tracks[idx].url)).then((src) => {
      if (token !== playToken) return;   // user skipped again meanwhile
      audio.src = src;
      startPlayback();
    });
  };
  const startPlayback = () => {
    audio.play().catch(() => {
      // Autoplay blocked (normal browsers) -> start on first click / key press
      const unlock = () => { audio.play().catch(() => {}); document.removeEventListener('click', unlock); document.removeEventListener('keydown', unlock); };
      document.addEventListener('click', unlock); document.addEventListener('keydown', unlock);
    });
    updatePlayer();
  };

  const startMusic = () => {
    $('#player').classList.remove('hidden');
    audio.addEventListener('ended', () => play(idx + 1));
    audio.addEventListener('playing', () => { errors = 0; updatePlayer(); });
    audio.addEventListener('pause', updatePlayer);
    audio.addEventListener('error', () => { if (++errors < tracks.length) setTimeout(() => play(idx + 1), 400); });
    audio.addEventListener('loadedmetadata', () => ($('#dur').textContent = fmt(audio.duration)));
    audio.addEventListener('timeupdate', () => {
      $('#cur').textContent = fmt(audio.currentTime);
      if (!seeking && audio.duration) { $('#seek').value = (audio.currentTime / audio.duration) * 1000; fill($('#seek')); }
    });
    $('#seek').addEventListener('input', (e) => { seeking = true; fill(e.target); });
    $('#seek').addEventListener('change', (e) => { if (audio.duration) audio.currentTime = (e.target.value / 1000) * audio.duration; seeking = false; });
    $('#prev').onclick = () => play(idx - 1);
    $('#next').onclick = () => play(idx + 1);
    $('#play').onclick = () => (audio.paused ? audio.play().catch(() => {}) : audio.pause());
    $('#mute').onclick = () => { audio.muted = !audio.muted; updatePlayer(); };
    $('#volume').oninput = (e) => { audio.volume = e.target.value / 100; audio.muted = false; fill(e.target); updatePlayer(); };
    play(0);
  };

  // Browser preview (no server data): find mp3 files in html/music automatically
  const probeMusic = () => {
    const names = [];
    for (let i = 0; i <= 9; i++) ['music', 'track', 'song'].forEach((n) => names.push(`music/${n}${i}.mp3`));
    return Promise.all(names.map((url) => new Promise((res) => {
      const a = new Audio(); a.preload = 'metadata';
      a.onloadedmetadata = () => res(url); a.onerror = () => res(null);
      a.src = url;
    }))).then((found) => found.filter(Boolean));
  };

  if (!music.enabled) $('#player').classList.add('hidden');
  else if (tracks.length) startMusic();
  else if (source !== 'handover') {
    $('#player').classList.add('hidden');
    probeMusic().then((found) => {
      console.log('[Prime] Preview: found music files: ' + (found.join(', ') || 'none'));
      if (!found.length) return;
      found.forEach((url, i) => tracks.push({ title: url.split('/').pop().replace(/\.mp3$/i, ''), artist: 'Preview', url }));
      startMusic();
    });
  } else $('#player').classList.add('hidden');

  const fadeOut = () => {
    document.body.classList.add('fade');
    const start = audio.volume, vStart = video.volume;
    let step = 0;
    const iv = setInterval(() => {
      step++;
      audio.volume = Math.max(0, start * (1 - step / 10));
      video.volume = Math.max(0, vStart * (1 - step / 10));
      if (step >= 10) { clearInterval(iv); audio.pause(); video.pause(); }
    }, 100);
  };

  /* ================= FiveM events ================= */
  const handlers = {
    loadProgress: (d) => setProgress(d.loadFraction),
    startInitFunctionOrder: (d) => setStatus(`Initializing ${d.type || ''}...`),
    startDataFileEntries: () => setStatus('Loading game data...'),
    performMapLoadFunction: () => setStatus('Loading map...'),
    onLogLine: (d) => setStatus(d.message),
  };
  window.addEventListener('message', (e) => {
    let d = e.data;
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch { return; } }
    if (!d) return;
    if (d.action === 'fadeOut') return fadeOut();
    if (handlers[d.eventName]) handlers[d.eventName](d);
  });

  /* ================= Fake loading (in-game preview only) ================= */
  if (isPreview) {
    const steps = ['Connecting...', 'Downloading assets...', 'Loading game data...', 'Initializing scripts...', 'Loading map...', 'Spawning...'];
    let f = 0;
    const tick = () => {
      f += Math.random() * 0.025 + 0.005;
      if (f >= 1) { setProgress(1); setStatus('Done!'); setTimeout(() => { maxProgress = 0; f = 0; setProgress(0); tick(); }, 2500); return; }
      setProgress(f);
      setStatus(steps[Math.min(steps.length - 1, Math.floor(f * steps.length))]);
      setTimeout(tick, 250);
    };
    tick();
  }
  }
})();
