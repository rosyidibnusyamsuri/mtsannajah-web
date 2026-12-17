/* Dasbor admin — berbicara dengan Apps Script lewat /api (Worker) */
(function () {
  'use strict';
  var C = window.PORTAL || {};
  var API = C.api || '/api';
  var TOKEN_KEY = 'portal_token';
  var items = [];
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tgl(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? (+m[3]) + ' ' + BULAN[+m[2] - 1] + ' ' + m[1] : ''; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function getToken() { try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { if (t) sessionStorage.setItem(TOKEN_KEY, t); else sessionStorage.removeItem(TOKEN_KEY); } catch (e) { /* abaikan */ } }

  function toast(t, err) {
    var el = $('#toast'); el.textContent = t; el.className = 'toast tampil' + (err ? ' err' : '');
    clearTimeout(toast.tm); toast.tm = setTimeout(function () { el.className = 'toast' + (err ? ' err' : ''); }, 2800);
  }
  function show(el, msg) { el.textContent = msg; el.hidden = !msg; }

  function call(body) {
    body.token = getToken();
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.code === 'auth') { setToken(''); layar(false); throw new Error(d.error); }
        if (!d.ok) throw new Error(d.error || 'Terjadi kesalahan');
        return d;
      });
  }

  function layar(masuk) {
    $('#layar-masuk').hidden = masuk;
    $('#layar-admin').hidden = !masuk;
    if (!masuk) setTimeout(function () { var s = $('#sandi'); if (s) s.focus(); }, 50);
  }

  /* ---------- masuk / keluar ---------- */
  $('#form-masuk').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = this.querySelector('button'); btn.disabled = true; show($('#galat-masuk'), '');
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'login', password: $('#sandi').value }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok) throw new Error(d.error || 'Gagal masuk');
        setToken(d.token); $('#sandi').value = ''; layar(true); muat();
      })
      .catch(function (err) { show($('#galat-masuk'), err.message); })
      .then(function () { btn.disabled = false; });
  });
  $('#btn-keluar').addEventListener('click', function () {
    call({ action: 'logout' }).catch(function () { /* abaikan */ }).then(function () { setToken(''); layar(false); });
  });

  /* ---------- daftar ---------- */
  function muat() {
    return call({ action: 'adminList' }).then(function (d) {
      items = d.items;
      var opts = d.labels.map(function (l) { return '<option>' + esc(l) + '</option>'; }).join('');
      $('#b-label').innerHTML = opts; $('#e-label').innerHTML = opts;
      $('#tautan-folder').href = d.folderUrl;
      render(d.domain);
    }).catch(function (err) { toast(err.message, true); });
  }

  function render(domain) {
    var tb = $('#tbody');
    if (!items.length) { tb.innerHTML = '<tr><td colspan="6" style="padding:34px;text-align:center;color:#777">Belum ada informasi. Klik “+ Informasi baru” untuk memulai.</td></tr>'; return; }
    tb.innerHTML = items.map(function (it) {
      var lihat = it.status === 'terbit' ? '<a href="/info/' + esc(it.slug) + '" target="_blank">Lihat</a>' : '';
      return '<tr data-id="' + esc(it.id) + '">' +
        '<td class="jdl">' + esc(it.title) + '<small>' + (it.synced ? 'Terakhir sinkron ' + esc(it.updated) : 'Belum disinkronkan') + '</small></td>' +
        '<td>' + esc(it.label) + '</td><td>' + esc(tgl(it.date)) + '</td>' +
        '<td><span class="lencana ' + esc(it.status) + '">' + (it.status === 'terbit' ? 'Terbit' : 'Draf') + '</span>' + (it.pinned ? '<span class="lencana pin">Penting</span>' : '') + '</td>' +
        '<td>' + (Number(it.views) || 0) + '</td>' +
        '<td><div class="aksi"><a href="' + esc(it.docUrl) + '" target="_blank" rel="noopener">Edit Dokumen</a>' +
        '<button data-a="sync" type="button">Sinkron</button><button data-a="edit" type="button">Pengaturan</button>' + lihat +
        '<button class="bahaya" data-a="hapus" type="button">Hapus</button></div></td></tr>';
    }).join('');
  }

  function cari(id) { return items.filter(function (x) { return x.id === id; })[0]; }

  $('#tbody').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var id = b.closest('tr').getAttribute('data-id'), it = cari(id), a = b.getAttribute('data-a');
    if (a === 'sync') {
      b.disabled = true; b.textContent = '…';
      call({ action: 'sync', id: id }).then(function () { toast('Tersinkron dari Google Dokumen'); return muat(); })
        .catch(function (err) { toast(err.message, true); b.disabled = false; b.textContent = 'Sinkron'; });
    } else if (a === 'edit') {
      $('#e-id').value = it.id; $('#e-judul').value = it.title; $('#e-label').value = it.label; $('#e-tgl').value = it.date;
      $('#e-ringkas').value = it.excerpt || ''; $('#e-lampiran').value = it.lampiran || '';
      $('#e-status').value = it.status; $('#e-pin').checked = !!it.pinned;
      show($('#galat-edit'), ''); $('#modal-edit').classList.add('buka');
    } else if (a === 'hapus') {
      if (!confirm('Hapus “' + it.title + '” dari web?\n\nKlik OK untuk melanjutkan.')) return;
      var trash = confirm('Pindahkan juga Google Dokumen-nya ke tempat sampah Drive?\n\nOK = ya, Batal = biarkan dokumen tetap ada.');
      call({ action: 'remove', id: id, trash: trash }).then(function () { toast('Dihapus'); return muat(); })
        .catch(function (err) { toast(err.message, true); });
    }
  });

  /* ---------- modal ---------- */
  function tutup() { document.querySelectorAll('.modal-latar').forEach(function (m) { m.classList.remove('buka'); }); }
  document.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-tutup') || e.target.classList.contains('modal-latar')) tutup();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });

  $('#btn-baru').addEventListener('click', function () {
    $('#b-judul').value = ''; $('#b-tgl').value = today(); show($('#galat-baru'), '');
    $('#modal-baru').classList.add('buka'); setTimeout(function () { $('#b-judul').focus(); }, 50);
  });

  $('#form-baru').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = this.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Membuat…';
    var win = window.open('', '_blank');           // dibuka dulu agar tidak diblokir popup
    call({ action: 'create', title: $('#b-judul').value, label: $('#b-label').value, date: $('#b-tgl').value })
      .then(function (d) {
        if (win) win.location.href = d.docUrl; else toast('Dokumen dibuat — klik “Edit Dokumen” pada baris baru');
        tutup(); toast('Dokumen dibuat sebagai draf'); return muat();
      })
      .catch(function (err) { if (win) win.close(); show($('#galat-baru'), err.message); })
      .then(function () { btn.disabled = false; btn.textContent = 'Buat dan buka Dokumen'; });
  });

  $('#form-edit').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = this.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Menyimpan…';
    call({
      action: 'save', id: $('#e-id').value, title: $('#e-judul').value, label: $('#e-label').value, date: $('#e-tgl').value,
      excerpt: $('#e-ringkas').value, lampiran: $('#e-lampiran').value, status: $('#e-status').value, pinned: $('#e-pin').checked
    }).then(function () { tutup(); toast('Tersimpan'); return muat(); })
      .catch(function (err) { show($('#galat-edit'), err.message); })
      .then(function () { btn.disabled = false; btn.textContent = 'Simpan'; });
  });

  /* ---------- impor & sinkron semua ---------- */
  $('#btn-scan').addEventListener('click', function () {
    var b = this; b.disabled = true;
    call({ action: 'scan' }).then(function (d) { toast(d.added ? d.added + ' dokumen baru didaftarkan sebagai draf' : 'Tidak ada dokumen baru'); return muat(); })
      .catch(function (err) { toast(err.message, true); }).then(function () { b.disabled = false; });
  });

  $('#btn-sync-semua').addEventListener('click', function () {
    var b = this, list = items.filter(function (x) { return x.status === 'terbit'; });
    if (!list.length) { toast('Belum ada informasi yang terbit'); return; }
    b.disabled = true;
    var bar = $('#progres'), fill = bar.querySelector('i'), n = 0, gagal = 0;
    bar.classList.add('aktif'); fill.style.width = '0';
    (function next() {
      if (n >= list.length) {
        bar.classList.remove('aktif'); b.disabled = false;
        toast(gagal ? 'Selesai, ' + gagal + ' gagal' : 'Semua informasi tersinkron', !!gagal); muat(); return;
      }
      call({ action: 'sync', id: list[n].id }).catch(function () { gagal++; }).then(function () {
        n++; fill.style.width = Math.round(n / list.length * 100) + '%'; next();
      });
    })();
  });

  /* ---------- mulai ---------- */
  if (getToken()) { layar(true); muat(); } else { layar(false); }
})();
