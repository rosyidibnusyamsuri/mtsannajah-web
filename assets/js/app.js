/* Portal MTs An-Najah — skrip utama: kerangka halaman (ticker, header, menu, footer),
   mode gelap, penghitung pengunjung, beranda, dan daftar informasi. */
(function () {
  'use strict';
  var C = window.PORTAL || {};
  var API = C.api || '/api';
  var BODY = document.body;
  var PAGE = BODY.getAttribute('data-page') || '';
  var B = BODY.getAttribute('data-base') || '';
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tgl(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    return m ? (+m[3]) + ' ' + BULAN[+m[2] - 1] + ' ' + m[1] : '';
  }
  function num(n) { try { return Number(n || 0).toLocaleString('id-ID'); } catch (e) { return String(n || 0); } }

  /* ---------- ikon ---------- */
  var I = {
    surat: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>',
    kegiatan: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pengumuman: '<path d="M4 10v4a1 1 0 001 1h2l5 4V5L7 9H5a1 1 0 00-1 1z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
    prestasi: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
    akademik: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M9 7h6"/>',
    dokumen: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    unduh: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/>',
    panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    kalender: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    mata: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    cari: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    telp: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
    lokasi: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    surel: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>',
    jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wa: '<path d="M3 21l1.6-4.8A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4.2-1.1z"/><path d="M9 9c0 3 3 6 6 6l1.2-1.6-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/>',
    bulan: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
    matahari: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    bintang: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'
  };
  function ikon(name, size) {
    var s = size || 24;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[name] || I.dokumen) + '</svg>';
  }
  var LABEL_IKON = { 'Surat Edaran': 'surat', 'Info Kegiatan': 'kegiatan', 'Pengumuman': 'pengumuman', 'Prestasi': 'prestasi', 'Akademik': 'akademik' };
  function ikonLabel(l, size) { return ikon(LABEL_IKON[l] || 'dokumen', size); }

  /* ---------- API ---------- */
  function api(params) {
    var qs = Object.keys(params).filter(function (k) { return params[k] !== '' && params[k] != null; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(API + (API.indexOf('?') > -1 ? '&' : '?') + qs, params.action === 'hit' ? { cache: 'no-store' } : undefined).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!d.ok) throw new Error(d.error || ('HTTP ' + r.status));
        return d;
      });
    });
  }

  /* ---------- kartu berita (foto selalu tampil utuh) ---------- */
  function fotoBox(url, w, cls) {
    return '<div class="' + cls + ' foto-utuh" style="--bg-foto:url(\'' + esc(url + '=w80') + '\')"><img src="' + esc(url + '=w' + w) + '" alt="" loading="lazy" decoding="async"></div>';
  }
  function kartu(it, unggul) {
    var href = B + 'info/' + encodeURIComponent(it.slug);
    var foto = it.cover ? fotoBox(it.cover, unggul ? 1200 : 800, 'kartu-foto')
      : '<div class="kartu-foto"><div class="kartu-ph">' + ikonLabel(it.label, 46) + '</div></div>';
    var lamp = (it.lampiran && it.lampiran.length) ? '<span class="kartu-unduh">' + ikon('unduh', 12) + ' Unduh</span>' : '';
    var pin = it.pinned ? '<span class="kartu-pin">Penting</span>' : '';
    var f = foto.replace(/<\/div>$/, pin + lamp + '</div>');
    return '<a class="kartu' + (unggul ? ' kartu-unggul' : '') + '" href="' + href + '">' + f +
      '<div class="kartu-isi"><span class="rubrik">' + esc(it.label) + '</span>' +
      '<h3>' + esc(it.title) + '</h3>' +
      (it.excerpt ? '<p>' + tebal(it.excerpt) + '</p>' : '') +
      '<div class="meta"><span>' + ikon('kalender', 14) + esc(tgl(it.date)) + '</span>' +
      '<span>' + ikon('mata', 14) + num(it.views) + ' dilihat</span></div></div></a>';
  }
  function tebal(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*\*/g, ''); }
  function skeleton(n) {
    var h = '';
    for (var i = 0; i < n; i++) {
      h += '<div class="kartu kartu-skel" aria-hidden="true"><div class="kartu-foto"></div><div class="kartu-isi">' +
        '<div class="bar" style="width:30%"></div><div class="bar" style="width:90%"></div><div class="bar" style="width:70%"></div></div></div>';
    }
    return h;
  }
  function kosong(judul, teks) {
    return '<div class="kosong">' + ikon('dokumen', 44) + '<strong>' + esc(judul) + '</strong>' + esc(teks) + '</div>';
  }
  function miniList(items) {
    return items.map(function (it) {
      var th = it.cover ? '<div class="foto-utuh" style="--bg-foto:url(\'' + esc(it.cover + '=w80') + '\')"><img src="' + esc(it.cover + '=w200') + '" alt="" loading="lazy"></div>'
        : '<div class="foto-utuh" style="display:grid;place-items:center;color:var(--g600)">' + ikonLabel(it.label, 26) + '</div>';
      return '<li><a href="' + B + 'info/' + encodeURIComponent(it.slug) + '">' + th + '<span><strong>' + esc(it.title) + '</strong><small>' + esc(tgl(it.date)) + '</small></span></a></li>';
    }).join('');
  }
  window.PortalUI = { esc: esc, tgl: tgl, num: num, ikon: ikon, ikonLabel: ikonLabel, $: $, $$: $$, base: B, api: api, kartu: kartu, miniList: miniList };

  /* ---------- tema gelap/terang ---------- */
  function setTema(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('mts_theme', t); } catch (e) { /* abaikan */ }
  }

  /* ---------- kerangka halaman ---------- */
  function kerangkaAtas() {
    var sp = new URLSearchParams(location.search), lab = sp.get('label');
    var nav = [{ h: B || './', t: 'Beranda', on: PAGE === 'beranda' },
      { h: B + 'informasi', t: 'Semua Informasi', on: PAGE === 'informasi' && !lab }];
    (C.labels || []).forEach(function (l) {
      nav.push({ h: B + 'informasi?label=' + encodeURIComponent(l), t: l, on: PAGE === 'informasi' && lab === l });
    });
    nav.push({ h: (B || './') + '#tentang', t: 'Tentang', on: false }, { h: (B || './') + '#kontak', t: 'Kontak', on: false });
    var navHtml = nav.map(function (n) {
      return '<a href="' + n.h + '"' + (n.on ? ' aria-current="page"' : '') + '>' + esc(n.t) + '</a>';
    }).join('');
    var html =
      '<a class="lewati" href="#isi">Lewati ke konten</a>' +
      '<div class="ticker" id="ticker" hidden><div class="wadah"><span class="ticker-label">Info Terbaru</span><div class="ticker-jalur"><div class="ticker-isi" id="ticker-isi"></div></div></div></div>' +
      '<header class="situs-header"><div class="wadah">' +
      '<a class="merek" href="' + (B || './') + '" aria-label="Beranda ' + esc(C.nama || '') + '">' +
      '<img src="' + B + 'assets/img/logo.png" alt="" width="48" height="48" onerror="this.onerror=null;this.src=\'' + B + 'assets/img/logo.svg\'">' +
      '<span class="merek-teks"><strong>' + esc(C.nama || 'MTs An-Najah') + '</strong><small>' + esc(C.naungan || '') + '</small></span></a>' +
      '<div class="tajuk-aksi">' +
      '<button class="ikon-btn" type="button" id="btn-cari" aria-label="Cari informasi">' + ikon('cari', 20) + '</button>' +
      '<button class="ikon-btn" type="button" id="btn-tema" aria-label="Ganti mode terang atau gelap"><span class="bulan">' + ikon('bulan', 20) + '</span><span class="matahari">' + ikon('matahari', 20) + '</span></button>' +
      '</div></div></header>' +
      '<nav class="bar-kategori" aria-label="Menu utama"><div class="wadah">' + navHtml + '</div></nav>' +
      '<div class="cari-lapisan" id="cari-lapisan"><form action="' + B + 'informasi" method="get" role="search">' +
      '<label class="sr-only" for="cari-q">Cari informasi</label><input id="cari-q" name="q" type="search" placeholder="Cari surat edaran, kegiatan, pengumuman…" autocomplete="off" maxlength="100">' +
      '<button type="submit">Cari</button></form></div>';
    BODY.insertAdjacentHTML('afterbegin', html);

    $('#btn-tema').addEventListener('click', function () {
      setTema(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
    var lap = $('#cari-lapisan');
    $('#btn-cari').addEventListener('click', function () { lap.classList.add('buka'); setTimeout(function () { $('#cari-q').focus(); }, 30); });
    lap.addEventListener('click', function (e) { if (e.target === lap) lap.classList.remove('buka'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lap.classList.remove('buka'); });
  }

  function kerangkaBawah() {
    var rows = [];
    if (C.alamat) rows.push(['lokasi', esc(C.alamat)]); else if (C.lokasi) rows.push(['lokasi', esc(C.lokasi)]);
    if (C.telepon) rows.push(['telp', '<a href="tel:' + esc(C.telepon.replace(/[^\d+]/g, '')) + '">' + esc(C.telepon) + '</a>']);
    if (C.whatsapp) rows.push(['wa', '<a href="https://wa.me/' + esc(C.whatsapp.replace(/\D/g, '')) + '" target="_blank" rel="noopener">WhatsApp +' + esc(C.whatsapp.replace(/\D/g, '')) + '</a>']);
    if (C.email) rows.push(['surel', '<a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a>']);
    if (C.jamLayanan) rows.push(['jam', esc(C.jamLayanan)]);
    if (C.instagram) rows.push(['kegiatan', '<a href="' + esc(C.instagram) + '" target="_blank" rel="noopener">Instagram</a>']);
    if (C.youtube) rows.push(['kegiatan', '<a href="' + esc(C.youtube) + '" target="_blank" rel="noopener">YouTube</a>']);
    var kontak = rows.map(function (r) { return '<li>' + ikon(r[0], 18) + '<span>' + r[1] + '</span></li>'; }).join('');
    var home = B || './';
    var html =
      '<footer class="situs-footer" id="kontak"><div class="wadah"><div class="footer-grid">' +
      '<div><div class="footer-merek"><img src="' + B + 'assets/img/logo.png" alt="" width="52" height="52" onerror="this.onerror=null;this.src=\'' + B + 'assets/img/logo.svg\'">' +
      '<div><strong>' + esc(C.namaLengkap || '') + '</strong><small>' + esc(C.naungan || '') + '</small></div></div>' +
      '<p>Portal informasi resmi untuk wali santri: surat edaran, pengumuman, dan dokumentasi kegiatan.</p>' +
      '<div class="footer-pengunjung" aria-live="polite"><span>Pengunjung hari ini <b data-st="today">–</b></span><span>Bulan ini <b data-st="month">–</b></span><span>Total <b data-st="total">–</b></span></div></div>' +
      '<div><h4>Navigasi</h4><ul class="footer-daftar"><li><a href="' + home + '">Beranda</a></li><li><a href="' + B + 'informasi">Semua informasi</a></li>' +
      '<li><a href="' + B + 'informasi?label=Surat%20Edaran">Surat edaran</a></li><li><a href="' + B + 'informasi?label=Pengumuman">Pengumuman</a></li></ul></div>' +
      '<div><h4>Kontak</h4><ul class="footer-kontak">' + kontak + '</ul></div></div>' +
      '<div class="footer-bawah"><span>© ' + new Date().getFullYear() + ' ' + esc(C.namaLengkap || '') + '. Hak cipta dilindungi.</span><span>mtsannajahpebayuran.my.id</span></div></div></footer>' +
      '<button class="ke-atas" id="ke-atas" type="button" aria-label="Kembali ke atas"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15l7-7 7 7"/></svg></button>' +
      '<button class="fab-ai" id="fab-ai" type="button" aria-label="Tanya asisten AI">' + ikon('bintang', 20) + '<span>Tanya AI</span></button>';
    // bersihkan footer/tombol sisa (mis. dari halaman lama yang masih tersimpan di cache) agar tidak ganda
    Array.prototype.slice.call(document.querySelectorAll('footer, #ke-atas, #fab-ai')).forEach(function (el) { el.parentNode.removeChild(el); });
    BODY.insertAdjacentHTML('beforeend', html);
    var up = $('#ke-atas');
    up.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    window.addEventListener('scroll', function () { up.classList.toggle('tampil', (window.pageYOffset || 0) > 500); }, { passive: true });
    $('#fab-ai').addEventListener('click', function () { if (window.PortalAsisten) window.PortalAsisten.open(); });
  }

  function isiStatistik(d) {
    ['today', 'month', 'total'].forEach(function (k) {
      $$('[data-st="' + k + '"]').forEach(function (el) { if (d[k] != null) el.textContent = num(d[k]); });
    });
  }

  function spark(days) {
    var max = 1;
    days.forEach(function (x) { if (x.n > max) max = x.n; });
    var w = 300, h = 70, step = w / Math.max(1, days.length - 1);
    var pts = days.map(function (x, i) { return (i * step).toFixed(1) + ',' + (h - 6 - (x.n / max) * (h - 14)).toFixed(1); });
    return '<svg viewBox="0 0 ' + w + ' ' + (h + 4) + '" preserveAspectRatio="none" role="img" aria-label="Grafik pengunjung 30 hari terakhir">' +
      '<polygon points="0,' + h + ' ' + pts.join(' ') + ' ' + w + ',' + h + '" fill="rgba(184,146,58,.22)"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#b8923a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  }

  /* ---------- hitung kunjungan: setiap halaman dibuka, termasuk muat ulang ---------- */
  function hitung() {
    var art = $('#artikel');
    var slug = art ? art.getAttribute('data-slug') : '';
    api({ action: 'hit', slug: slug || '' }).then(function (d) {
      isiStatistik(d);
      if (d.views != null) $$('[data-views]').forEach(function (el) { el.textContent = num(d.views); });
    }).catch(function () {
      api({ action: 'stats' }).then(isiStatistik).catch(function () { /* abaikan */ });
    });
  }

  function ticker() {
    var t = $('#ticker'), box = $('#ticker-isi');
    if (!t) return;
    api({ action: 'list', limit: 6 }).then(function (d) {
      if (!d.items.length) return;
      var items = d.items.slice().sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0); });
      var h = items.map(function (it) { return '<a href="' + B + 'info/' + encodeURIComponent(it.slug) + '">' + esc(it.title) + '</a>'; }).join('');
      if (box.getAttribute('data-h') !== h) { box.innerHTML = h; box.setAttribute('data-h', h); }
      t.hidden = false;
    }).catch(function () { /* abaikan */ });
  }

  /* ---------- BERANDA ---------- */
  function beranda() {
    var gridBaru = $('#kabar-baru'), panel = $('#panel-surat'), kat = $('#kategori');
    if (kat) {
      kat.innerHTML = (C.labels || []).map(function (l) {
        return '<a class="kategori" href="informasi?label=' + encodeURIComponent(l) + '"><span class="ikon">' + ikonLabel(l, 26) + '</span>' +
          '<span>' + esc(l) + '<small>' + esc((C.labelDeskripsi || {})[l] || '') + '</small></span></a>';
      }).join('');
    }
    gridBaru.innerHTML = skeleton(6);
    api({ action: 'list', limit: 7 }).then(function (d) {
      gridBaru.innerHTML = d.items.length ? d.items.map(function (it, i) { return kartu(it, i === 0); }).join('') :
        kosong('Belum ada informasi', 'Informasi dan surat edaran terbaru akan tampil di sini.');
    }).catch(function () {
      gridBaru.innerHTML = kosong('Informasi belum dapat dimuat', 'Silakan muat ulang halaman beberapa saat lagi.');
    });

    api({ action: 'list', label: 'Surat Edaran', limit: 4 }).then(function (d) {
      panel.innerHTML = d.items.length ? d.items.map(function (it) {
        var f = it.lampiran && it.lampiran[0];
        return '<li><a class="jdl" href="info/' + encodeURIComponent(it.slug) + '"><strong>' + esc(it.title) + '</strong><small>' + esc(tgl(it.date)) + '</small></a>' +
          (f ? '<a class="unduh-mini" href="' + esc(f.url) + '" download title="Unduh surat" aria-label="Unduh ' + esc(it.title) + '">' + ikon('unduh', 18) + '</a>' : '<span></span>') + '</li>';
      }).join('') : '<li><p class="panel-kosong">Belum ada surat edaran yang diterbitkan.</p></li>';
    }).catch(function () { panel.innerHTML = '<li><p class="panel-kosong">Daftar belum dapat dimuat.</p></li>'; });

    api({ action: 'stats' }).then(function (d) {
      isiStatistik(d);
      var g = $('#st-grafik'); if (g && d.days) g.innerHTML = spark(d.days);
    }).catch(function () { /* abaikan */ });

    var form = $('#form-tanya');
    if (form) {
      var inp = $('#tanya-q');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (window.PortalAsisten) window.PortalAsisten.open(inp.value.trim()); inp.value = '';
      });
      var sar = $('#tanya-saran');
      sar.innerHTML = (C.pertanyaanContoh || []).slice(0, 3).map(function (q) { return '<button type="button">' + esc(q) + '</button>'; }).join('');
      sar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && window.PortalAsisten) window.PortalAsisten.open(b.textContent); });
    }
    $$('[data-wa]').forEach(function (a) {
      if (C.whatsapp) a.href = 'https://wa.me/' + C.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent('Assalamu\'alaikum, saya wali santri ' + (C.nama || '') + '. ');
      else a.hidden = true;
    });
    $$('[data-cfg]').forEach(function (el) { var v = C[el.getAttribute('data-cfg')]; if (v) el.textContent = v; });
  }

  /* ---------- DAFTAR INFORMASI ---------- */
  function daftar() {
    var grid = $('#daftar'), chips = $('#chips'), cari = $('#cari'), info = $('#hasil-info'), lebih = $('#lebih');
    var state = { label: '', q: '', page: 1 };
    var sp = new URLSearchParams(location.search);
    if (C.labels && C.labels.indexOf(sp.get('label')) > -1) state.label = sp.get('label');
    if (sp.get('q')) { state.q = sp.get('q'); cari.value = state.q; }

    function renderChips() {
      chips.innerHTML = [''].concat(C.labels || []).map(function (l) {
        return '<button type="button" data-l="' + esc(l) + '" aria-pressed="' + (state.label === l) + '">' + esc(l || 'Semua') + '</button>';
      }).join('');
    }
    function urlSync() {
      var p = new URLSearchParams();
      if (state.label) p.set('label', state.label);
      if (state.q) p.set('q', state.q);
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    }
    var token = 0;
    function muat(tambah) {
      var my = ++token;
      if (!tambah) { grid.innerHTML = skeleton(6); lebih.hidden = true; }
      lebih.querySelector('button').disabled = true;
      api({ action: 'list', label: state.label, q: state.q, page: state.page, limit: 9 }).then(function (d) {
        if (my !== token) return;
        var html = d.items.map(function (it) { return kartu(it); }).join('');
        if (tambah) grid.insertAdjacentHTML('beforeend', html);
        else grid.innerHTML = html || kosong('Tidak ada informasi', state.q || state.label ? 'Coba ubah kata kunci atau pilih kategori lain.' : 'Informasi akan tampil di sini setelah diterbitkan.');
        info.textContent = d.total ? d.total + ' informasi ditemukan' : '';
        lebih.hidden = d.page >= d.pages;
        lebih.querySelector('button').disabled = false;
      }).catch(function () {
        if (my !== token) return;
        if (!tambah) grid.innerHTML = kosong('Informasi belum dapat dimuat', 'Silakan muat ulang halaman beberapa saat lagi.');
        lebih.querySelector('button').disabled = false;
      });
    }
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.label = b.getAttribute('data-l'); state.page = 1; renderChips(); urlSync(); muat(false);
    });
    var tm;
    cari.addEventListener('input', function () {
      clearTimeout(tm);
      tm = setTimeout(function () { state.q = cari.value.trim(); state.page = 1; urlSync(); muat(false); }, 350);
    });
    lebih.querySelector('button').addEventListener('click', function () { state.page++; muat(true); });
    renderChips(); muat(false);
  }

  kerangkaAtas();
  document.addEventListener('DOMContentLoaded', function () {
    kerangkaBawah();
    ticker();
    hitung();
    if (PAGE === 'beranda') beranda();
    if (PAGE === 'informasi') daftar();
    // segarkan otomatis agar perangkat yang sedang terbuka ikut menerima pembaruan dari admin
    var terakhir = Date.now();
    function segarkan() {
      if (document.hidden || Date.now() - terakhir < 45000) return;
      terakhir = Date.now();
      ticker();
      if (PAGE === 'beranda') {
        api({ action: 'list', limit: 7 }).then(function (d) {
          var g = $('#kabar-baru'); if (!g || !d.items.length) return; var h = d.items.map(function (it, i) { return kartu(it, i === 0); }).join(''); if (g.getAttribute('data-h') !== h) { g.innerHTML = h; g.setAttribute('data-h', h); }
        }).catch(function () {});
        api({ action: 'stats' }).then(isiStatistik).catch(function () {});
      }
    }
    setInterval(segarkan, 60000);
    document.addEventListener('visibilitychange', segarkan);
  });
})();
