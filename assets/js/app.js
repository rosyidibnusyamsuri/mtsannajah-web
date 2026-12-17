/* Portal MTs An-Najah — skrip utama (beranda, daftar informasi, elemen bersama) */
(function () {
  'use strict';
  var C = window.PORTAL || {};
  var API = C.api || '/api';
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

  /* ---------- ikon ---------- */
  var I = {
    surat: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>',
    kegiatan: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pengumuman: '<path d="M4 10v4a1 1 0 001 1h2l5 4V5L7 9H5a1 1 0 00-1 1z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
    prestasi: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
    akademik: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M9 7h6"/>',
    dokumen: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    kalender: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    mata: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    cari: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    telp: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
    lokasi: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    surel: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>',
    jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wa: '<path d="M3 21l1.6-4.8A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4.2-1.1z"/><path d="M9 9c0 3 3 6 6 6l1.2-1.6-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/>'
  };
  function ikon(name, size) {
    var s = size || 24;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[name] || I.dokumen) + '</svg>';
  }
  var LABEL_IKON = { 'Surat Edaran': 'surat', 'Info Kegiatan': 'kegiatan', 'Pengumuman': 'pengumuman', 'Prestasi': 'prestasi', 'Akademik': 'akademik' };
  function ikonLabel(l, size) { return ikon(LABEL_IKON[l] || 'dokumen', size); }
  window.PortalUI = { esc: esc, tgl: tgl, ikon: ikon, ikonLabel: ikonLabel, $: $, $$: $$ };

  /* ---------- API ---------- */
  function api(params) {
    var qs = Object.keys(params).filter(function (k) { return params[k] !== '' && params[k] != null; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(API + (API.indexOf('?') > -1 ? '&' : '?') + qs).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      if (!d.ok) throw new Error(d.error || 'Gagal memuat data');
      return d;
    });
  }
  window.PortalAPI = api;

  function foto(url, w) { return url ? url + '=w' + w : ''; }

  function kartu(it) {
    var up = document.body.getAttribute('data-page') === 'artikel' ? '../' : '';
    var href = up + 'info/' + encodeURIComponent(it.slug);
    var img = it.cover
      ? '<img src="' + esc(foto(it.cover, 800)) + '" alt="" loading="lazy" decoding="async">'
      : '<div class="kartu-ph">' + ikonLabel(it.label, 46) + '</div>';
    return '<a class="kartu" href="' + href + '">' +
      '<div class="kartu-foto">' + img + (it.pinned ? '<span class="kartu-pin">Penting</span>' : '') + '</div>' +
      '<div class="kartu-isi"><span class="chip">' + esc(it.label) + '</span>' +
      '<h3>' + esc(it.title) + '</h3>' +
      (it.excerpt ? '<p>' + esc(it.excerpt) + '</p>' : '') +
      '<div class="meta"><span>' + ikon('kalender', 14) + esc(tgl(it.date)) + '</span>' +
      '<span>' + ikon('mata', 14) + (Number(it.views) || 0) + ' dibaca</span></div></div></a>';
  }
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
  window.PortalCard = { kartu: kartu, skeleton: skeleton, kosong: kosong };

  /* ---------- elemen bersama ---------- */
  function isiKonfigurasi() {
    $$('[data-cfg]').forEach(function (el) {
      var v = C[el.getAttribute('data-cfg')];
      if (v) el.textContent = v; else if (el.hasAttribute('data-hide-empty')) el.hidden = true;
    });
    var wa = $('[data-wa]');
    $$('[data-wa]').forEach(function (a) {
      if (C.whatsapp) a.href = 'https://wa.me/' + C.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent('Assalamu\'alaikum, saya wali santri ' + (C.nama || '') + '. ');
      else a.hidden = true;
    });
    var f = $('#footer-kontak');
    if (f) {
      var rows = [];
      if (C.alamat) rows.push([ 'lokasi', esc(C.alamat) ]); else if (C.lokasi) rows.push([ 'lokasi', esc(C.lokasi) ]);
      if (C.telepon) rows.push([ 'telp', '<a href="tel:' + esc(C.telepon.replace(/[^\d+]/g, '')) + '">' + esc(C.telepon) + '</a>' ]);
      if (C.whatsapp) rows.push([ 'wa', '<a href="https://wa.me/' + esc(C.whatsapp.replace(/\D/g, '')) + '" target="_blank" rel="noopener">WhatsApp ' + esc('+' + C.whatsapp.replace(/\D/g, '')) + '</a>' ]);
      if (C.email) rows.push([ 'surel', '<a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a>' ]);
      if (C.jamLayanan) rows.push([ 'jam', esc(C.jamLayanan) ]);
      if (C.instagram) rows.push([ 'kegiatan', '<a href="' + esc(C.instagram) + '" target="_blank" rel="noopener">Instagram</a>' ]);
      if (C.youtube) rows.push([ 'kegiatan', '<a href="' + esc(C.youtube) + '" target="_blank" rel="noopener">YouTube</a>' ]);
      f.innerHTML = rows.map(function (r) { return '<li>' + ikon(r[0], 18) + '<span>' + r[1] + '</span></li>'; }).join('');
    }
    var y = $('#tahun'); if (y) y.textContent = new Date().getFullYear();
  }

  function navigasi() {
    var t = $('.nav-toggle'), n = $('.nav');
    if (!t || !n) return;
    t.addEventListener('click', function () {
      var open = n.classList.toggle('buka');
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    n.addEventListener('click', function (e) { if (e.target.tagName === 'A') { n.classList.remove('buka'); t.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- BERANDA ---------- */
  function beranda() {
    var gridBaru = $('#kabar-baru');
    var panel = $('#panel-surat');
    var banner = $('#penting');
    var kat = $('#kategori');

    if (kat) {
      kat.innerHTML = (C.labels || []).map(function (l) {
        return '<a class="kategori" href="informasi?label=' + encodeURIComponent(l) + '"><span class="ikon">' + ikonLabel(l, 26) + '</span>' +
          '<span>' + esc(l) + '<small>' + esc((C.labelDeskripsi || {})[l] || '') + '</small></span></a>';
      }).join('');
    }
    if (gridBaru) gridBaru.innerHTML = skeleton(6);

    api({ action: 'list', limit: 6 }).then(function (d) {
      gridBaru.innerHTML = d.items.length ? d.items.map(kartu).join('') :
        kosong('Belum ada informasi', 'Informasi dan surat edaran terbaru akan tampil di sini.');
    }).catch(function () {
      gridBaru.innerHTML = kosong('Informasi belum dapat dimuat', 'Silakan muat ulang halaman beberapa saat lagi.');
    });

    api({ action: 'list', label: 'Surat Edaran', limit: 4 }).then(function (d) {
      if (!panel) return;
      panel.innerHTML = d.items.length ? d.items.map(function (it) {
        return '<li><a href="info/' + encodeURIComponent(it.slug) + '"><strong>' + esc(it.title) + '</strong>' +
          '<small>' + esc(tgl(it.date)) + '</small>' + ikon('panah', 18) + '</a></li>';
      }).join('') : '<li><p class="panel-kosong">Belum ada surat edaran yang diterbitkan.</p></li>';
    }).catch(function () {
      if (panel) panel.innerHTML = '<li><p class="panel-kosong">Daftar belum dapat dimuat.</p></li>';
    });

    api({ action: 'list', pinned: 1, limit: 1 }).then(function (d) {
      if (!banner || !d.items.length) return;
      var it = d.items[0];
      banner.hidden = false;
      banner.innerHTML = '<div class="wadah"><a href="info/' + encodeURIComponent(it.slug) + '"><span class="tanda">Penting</span>' +
        '<span class="judul">' + esc(it.title) + '</span>' + ikon('panah', 18) + '</a></div>';
    }).catch(function () { /* abaikan */ });
  }

  /* ---------- DAFTAR INFORMASI ---------- */
  function daftar() {
    var grid = $('#daftar'), chips = $('#chips'), cari = $('#cari'), info = $('#hasil-info'), lebih = $('#lebih');
    var state = { label: '', q: '', page: 1 };
    var sp = new URLSearchParams(location.search);
    if (C.labels && C.labels.indexOf(sp.get('label')) > -1) state.label = sp.get('label');
    if (sp.get('q')) { state.q = sp.get('q'); cari.value = state.q; }

    function renderChips() {
      var all = [''].concat(C.labels || []);
      chips.innerHTML = all.map(function (l) {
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
        var html = d.items.map(kartu).join('');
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

  document.addEventListener('DOMContentLoaded', function () {
    isiKonfigurasi();
    navigasi();
    var page = document.body.getAttribute('data-page');
    if (page === 'beranda') beranda();
    if (page === 'informasi') daftar();
  });
})();
