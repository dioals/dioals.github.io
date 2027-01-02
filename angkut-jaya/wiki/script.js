// Map cards, filters and search of the player wiki (Q461). Pages work without it; this only adds the shortcuts.
(() => {
  const root = document.body.dataset.akar, $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)];

  const card = $('.kartu');
  if (card) {
    const pins = $$('.pin'), scroll = $('.geser');
    let open = null;
    const close = () => { card.hidden = true; if (open) { open.setAttribute('aria-expanded', 'false'); open.focus(); } open = null; };
    pins.forEach(pin => pin.onclick = () => {
      if (open) open.setAttribute('aria-expanded', 'false');
      open = pin; pin.setAttribute('aria-expanded', 'true');
      $('h2', card).textContent = $('b', pin).textContent; $('p', card).textContent = pin.dataset.teks;
      const img = $('img', card); img.hidden = !pin.dataset.foto; if (pin.dataset.foto) img.src = `${root}foto/${pin.dataset.foto}.webp`;
      card.hidden = false;
    });
    $('button', card).onclick = close;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(); });
    $$('[data-saring]').forEach(chip => chip.onclick = () => {
      $$('[data-saring]').forEach(c => c.setAttribute('aria-pressed', c === chip));
      const kind = chip.dataset.saring;
      pins.forEach(p => { p.hidden = kind !== 'semua' && p.dataset.jenis !== kind; p.classList.toggle('sebut', kind !== 'semua'); });
      if (open && open.hidden) { card.hidden = true; open = null; }
    });
    scroll.scrollLeft = (scroll.scrollWidth - scroll.clientWidth) / 2;
  }

  const box = $('dialog'), field = $('input', box), list = $('#hasil');
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const show = () => {
    const words = plain(field.value).split(/\s+/).filter(Boolean);
    list.replaceChildren();
    if (!words.length || !window.CARI) return;
    const hits = window.CARI.map(item => {
      const title = plain(item[1]), all = title + ' ' + plain(item[2]);
      return [words.every(w => all.includes(w)) ? (words.every(w => title.includes(w)) ? 2 : 1) + title.startsWith(words[0]) : 0, item];
    }).filter(h => h[0]).sort((a, b) => b[0] - a[0]).slice(0, 12);
    if (!hits.length) { const li = document.createElement('li'), p = document.createElement('p'); p.textContent = list.dataset.kosong; li.append(p); list.append(li); return; }
    for (const [, [url, title, text, photo]] of hits) {
      const li = document.createElement('li'), a = document.createElement('a'), div = document.createElement('div'), b = document.createElement('b');
      a.href = root + url; b.textContent = title; div.append(b, text);
      if (photo) { const img = new Image(88, 59); img.alt = ''; img.src = `${root}foto/${photo}.webp`; a.append(img); }
      a.onclick = () => box.close();
      a.append(div); li.append(a); list.append(li);
    }
  };
  const start = () => {
    if (!window.CARI) { const s = document.createElement('script'); s.src = root + document.body.dataset.indeks; s.onload = show; document.head.append(s); }
    box.showModal(); field.select();
  };
  $('.cari-buka').onclick = start;
  document.addEventListener('keydown', e => { if (e.key === '/' && !box.open && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); start(); } });
  field.oninput = show;
  box.onclick = e => { if (e.target === box) box.close(); };
})();
