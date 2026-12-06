/* Prime Loadingscreen | PrimeCore Studio */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const arr = (v) => (Array.isArray(v) ? v : []);
  const RES = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'prime_loadingscreen';
  const post = (name, body = {}) =>
    fetch(`https://${RES}/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {});

  let state = null;
  let meta = {};
  let tab = 'general';

  const normalize = (d) => {
    d = d || {};
    const g = d.general || {}, m = d.music || {};
    return {
      general: {
        serverName: g.serverName || '', tagline: g.tagline || '', logo: g.logo || '',
        accentColor: g.accentColor || '#38bdf8', statusLabel: g.statusLabel || '', discord: g.discord || '',
        tiktok: g.tiktok || '', youtube: g.youtube || '', instagram: g.instagram || '', website: g.website || '',
        backgrounds: arr(g.backgrounds),
        backgroundType: ['image', 'video', 'gradient'].includes(g.backgroundType) ? g.backgroundType : 'image',
        backgroundVideo: g.backgroundVideo || '',
        videoSound: !!g.videoSound,
        videoVolume: typeof g.videoVolume === 'number' ? g.videoVolume : 0.3,
      },
      music: { enabled: m.enabled !== false, shuffle: !!m.shuffle, volume: typeof m.volume === 'number' ? m.volume : 0.3, tracks: arr(m.tracks) },
      keybinds: arr(d.keybinds), rules: arr(d.rules), staff: arr(d.staff), news: arr(d.news), tips: arr(d.tips),
    };
  };

  /* ---------- small DOM helpers ---------- */
  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k in e) e[k] = v;
      else e.setAttribute(k, v);
    });
    kids.flat().forEach((k) => k != null && e.append(k));
    return e;
  };

  const field = (label, obj, key, type = 'text', placeholder = '') => {
    const input = type === 'textarea'
      ? el('textarea', { value: obj[key] || '', placeholder, oninput: (e) => (obj[key] = e.target.value) })
      : el('input', { type, value: obj[key] || '', placeholder, oninput: (e) => (obj[key] = e.target.value) });
    return el('div', { class: 'field' }, el('label', { textContent: label }), input);
  };

  const itemTools = (list, i) => el('div', { class: 'tools' },
    el('button', { class: 'btn small', textContent: '▲', title: 'Move up', onclick: () => { if (i > 0) { [list[i - 1], list[i]] = [list[i], list[i - 1]]; render(); } } }),
    el('button', { class: 'btn small', textContent: '▼', title: 'Move down', onclick: () => { if (i < list.length - 1) { [list[i + 1], list[i]] = [list[i], list[i + 1]]; render(); } } }),
    el('button', { class: 'btn small danger', textContent: '✕', title: 'Remove', onclick: () => { list.splice(i, 1); render(); } }),
  );

  // list of plain strings (rules, tips, background URLs)
  const stringList = (title, hint, list, placeholder) => [
    el('h3', { textContent: title }),
    hint ? el('p', { class: 'hint', textContent: hint }) : null,
    ...list.map((v, i) => el('div', { class: 'row' },
      el('input', { type: 'text', value: v, placeholder, oninput: (e) => (list[i] = e.target.value) }),
      itemTools(list, i))),
    el('button', { class: 'btn', textContent: '+ Add', onclick: () => { list.push(''); render(); } }),
  ];

  // list of objects (staff, news, tracks)
  const objectList = (title, hint, list, fields, blank, label) => [
    el('h3', { textContent: title }),
    hint ? el('p', { class: 'hint', textContent: hint }) : null,
    ...list.map((obj, i) => el('div', { class: 'item' },
      el('div', { class: 'item-head' }, el('span', { textContent: `${label} #${i + 1}` }), itemTools(list, i)),
      el('div', { class: fields.length > 1 ? 'grid2' : '' },
        fields.filter((f) => f.type !== 'textarea').map((f) => field(f.label, obj, f.key, f.type, f.placeholder))),
      fields.filter((f) => f.type === 'textarea').map((f) => field(f.label, obj, f.key, 'textarea', f.placeholder)))),
    el('button', { class: 'btn', textContent: `+ Add ${label}`, onclick: () => { list.push({ ...blank }); render(); } }),
  ];

  const videoFields = (g) => {
    const volLabel = el('span', { textContent: Math.round(g.videoVolume * 100) + '%' });
    return [
      field('Video URL (videos/background.mp4 or https://...mp4 / .webm)', g, 'backgroundVideo', 'text', 'videos/background.mp4'),
      el('div', { class: 'field inline' },
        el('input', { type: 'checkbox', checked: g.videoSound, onchange: (e) => { g.videoSound = e.target.checked; render(); } }),
        el('label', { textContent: 'Play video sound (turn off Music if you use this)' })),
      g.videoSound ? el('div', { class: 'field inline' }, el('label', { textContent: 'Video volume' }),
        el('input', { type: 'range', min: 0, max: 100, value: Math.round(g.videoVolume * 100),
          oninput: (e) => { g.videoVolume = e.target.value / 100; volLabel.textContent = e.target.value + '%'; } }), volLabel) : null,
    ];
  };

  /* ---------- tabs ---------- */
  const views = {
    general: () => {
      const g = state.general;
      return [
        el('h3', { textContent: 'General' }),
        el('div', { class: 'grid2' },
          field('Server name', g, 'serverName'),
          field('Tagline', g, 'tagline'),
          field('Logo (assets/logo.png or https://...)', g, 'logo'),
          field('Status label (e.g. FiveM Public)', g, 'statusLabel', 'text', 'Players Online')),
        el('h3', { textContent: 'Social links' }),
        el('p', { class: 'hint', textContent: 'Leave empty to hide the icon. Players can click an icon to copy the link.' }),
        el('div', { class: 'grid2' },
          field('Discord', g, 'discord', 'text', 'https://discord.gg/...'),
          field('TikTok', g, 'tiktok', 'text', 'https://tiktok.com/@...'),
          field('YouTube', g, 'youtube', 'text', 'https://youtube.com/@...'),
          field('Instagram', g, 'instagram', 'text', 'https://instagram.com/...'),
          field('Website', g, 'website')),
        el('div', { class: 'field inline' }, el('label', { textContent: 'Accent color' }),
          el('input', { type: 'color', value: g.accentColor, oninput: (e) => (g.accentColor = e.target.value) })),
        el('h3', { textContent: 'Background' }),
        el('div', { class: 'seg' }, ['image', 'video', 'gradient'].map((t) =>
          el('button', { class: 'btn' + (g.backgroundType === t ? ' primary' : ''), textContent: t[0].toUpperCase() + t.slice(1),
            onclick: () => { g.backgroundType = t; render(); } }))),
        ...(g.backgroundType === 'video' ? videoFields(g) : []),
        ...(g.backgroundType !== 'gradient'
          ? stringList(g.backgroundType === 'video' ? 'Fallback images' : 'Background images',
              g.backgroundType === 'video'
                ? 'Shown only if the video fails to load. Empty = animated gradient.'
                : 'Image URLs (https://...jpg) or files in html/assets. More than one = slideshow. Empty = animated gradient.',
              g.backgrounds, 'https://i.imgur.com/xxxx.jpg')
          : [el('p', { class: 'hint', textContent: 'Animated gradient using the accent color.' })]),
      ];
    },
    music: () => {
      const m = state.music;
      const volLabel = el('span', { textContent: Math.round(m.volume * 100) + '%' });
      return [
        el('h3', { textContent: 'Music settings' }),
        el('div', { class: 'field inline' },
          el('input', { type: 'checkbox', checked: m.enabled, onchange: (e) => (m.enabled = e.target.checked) }), el('label', { textContent: 'Music enabled' }),
          el('input', { type: 'checkbox', checked: m.shuffle, onchange: (e) => (m.shuffle = e.target.checked) }), el('label', { textContent: 'Shuffle' })),
        el('div', { class: 'field inline' }, el('label', { textContent: 'Default volume' }),
          el('input', { type: 'range', min: 0, max: 100, value: Math.round(m.volume * 100),
            oninput: (e) => { m.volume = e.target.value / 100; volLabel.textContent = e.target.value + '%'; } }), volLabel),
        ...objectList('Tracks', 'URL: music/song.mp3 (file in html/music) or a direct https:// link to an .mp3/.ogg file.', m.tracks,
          [{ key: 'title', label: 'Title' }, { key: 'artist', label: 'Artist' }, { key: 'url', label: 'URL', placeholder: 'music/song.mp3' },
           { key: 'cover', label: 'Cover image (optional)', placeholder: 'https://...jpg' }],
          { title: '', artist: '', url: '', cover: '' }, 'Track'),
      ];
    },
    keybinds: () => objectList('Keybinds', 'Shown when players click the keyboard icon.', state.keybinds,
      [{ key: 'key', label: 'Key', placeholder: 'F1' }, { key: 'action', label: 'Action', placeholder: 'Open phone' }],
      { key: '', action: '' }, 'Key'),
    rules: () => stringList('Rules', 'Shown as a numbered list.', state.rules, 'e.g. No RDM'),
    staff: () => objectList('Staff', 'Avatar is optional (image URL). If empty, the first letter of the name is shown.', state.staff,
      [{ key: 'name', label: 'Name' }, { key: 'role', label: 'Role', placeholder: 'Admin' }, { key: 'avatar', label: 'Avatar URL' }],
      { name: '', role: '', avatar: '' }, 'Member'),
    news: () => objectList('News', 'Newest first - use ▲ to move items up.', state.news,
      [{ key: 'title', label: 'Title' }, { key: 'date', label: 'Date', placeholder: '2026-11-15' }, { key: 'body', label: 'Text', type: 'textarea' }],
      { title: '', date: new Date().toISOString().slice(0, 10), body: '' }, 'Post'),
    tips: () => stringList('Tips', 'Rotate at the bottom left of the screen.', state.tips, 'e.g. Press F1 to open the phone'),
  };

  const render = () => {
    const c = $('#content');
    const scroll = c.scrollTop;
    c.replaceChildren(...views[tab]().filter(Boolean));
    c.scrollTop = scroll;
  };

  /* ---------- open / close / save ---------- */
  const toast = (msg, ok = true) => {
    const t = $('#toast');
    t.textContent = msg; t.classList.toggle('err', !ok); t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2500);
  };
  const close = () => { $('#editor').classList.remove('open'); post('close'); };

  $('#nav').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    tab = b.dataset.tab;
    document.querySelectorAll('#nav button').forEach((x) => x.classList.toggle('active', x === b));
    $('#content').scrollTop = 0;
    render();
  });
  $('#saveBtn').onclick = () => { post('save', state); toast('Saving...'); };
  $('#closeBtn').onclick = close;
  /* ---------- in-game preview ---------- */
  const openPreview = () => {
    // the loading screen page reads this from window.parent
    window.PRIME_PREVIEW_DATA = {
      lsConfig: JSON.parse(JSON.stringify(state)),
      playerName: meta.playerName || 'Player',
      players: meta.players ?? 1,
      maxPlayers: meta.maxPlayers ?? 48,
    };
    $('#editor').classList.remove('open');
    $('#preview').classList.add('open');
    $('#previewFrame').src = 'index.html?preview=' + Date.now();
  };
  const closePreview = () => {
    $('#previewFrame').src = 'about:blank';   // stops music / video
    $('#preview').classList.remove('open');
    $('#editor').classList.add('open');
  };
  $('#previewBtn').onclick = openPreview;
  $('#previewClose').onclick = closePreview;
  $('#previewSave').onclick = () => { post('save', state); toast('Saving...'); };

  document.addEventListener('keyup', (e) => {
    if (e.key !== 'Escape') return;
    if ($('#preview').classList.contains('open')) closePreview();
    else if ($('#editor').classList.contains('open')) close();
  });

  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.action === 'closePreview') { closePreview(); return; }
    if (d.action === 'open') {
      state = normalize(d.data);
      meta = d.meta || {};
      $('#editor').classList.add('open');
      render();
    } else if (d.action === 'saved') {
      toast(d.msg, d.ok);
    }
  });
})();
