/* Dasbor admin — berbicara dengan Apps Script lewat /api (Worker) */
(function () {
  'use strict';
  var C = window.PORTAL || {};
  var API = C.api || '/api';
  var TOKEN_KEY = 'portal_token';
  var items = [], labels = [], meta = {};
  var cur = null;            // data editor
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tgl(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? (+m[3]) + ' ' + BULAN[+m[2] - 1] + ' ' + m[1] : ''; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function num(n) { return Number(n || 0).toLocaleString('id-ID'); }
  function getToken() { try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { if (t) sessionStorage.setItem(TOKEN_KEY, t); else sessionStorage.removeItem(TOKEN_KEY); } catch (e) { /* abaikan */ } }
  function toast(t, err) {
    var el = $('#toast'); el.textContent = t; el.className = 'toast tampil' + (err ? ' err' : '');
    clearTimeout(toast.tm); toast.tm = setTimeout(function () { el.className = 'toast' + (err ? ' err' : ''); }, 3200);
  }
  function show(el, msg) { el.textContent = msg || ''; el.hidden = !msg; }

  function call(body) {
    body.token = getToken();
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.code === 'auth') { setToken(''); layar(false); throw new Error(d.error); }
        if (!d.ok) throw new Error(d.error || 'Terjadi kesalahan');
        return d;
      }, function () { throw new Error('Tidak dapat terhubung ke server.'); });
  }

  function layar(masuk) {
    $('#layar-masuk').hidden = masuk;
    $('#layar-admin').hidden = !masuk;
    if (!masuk) setTimeout(function () { var s = $('#sandi'); if (s) s.focus(); }, 50);
  }
  function tampilDaftar(d) { $('#v-daftar').hidden = !d; $('#v-edit').hidden = d; window.scrollTo(0, 0); }

  /* ---------- masuk / keluar ---------- */
  $('#form-masuk').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = e.target.querySelector('button'); b.disabled = true; show($('#galat-masuk'), '');
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'login', password: $('#sandi').value }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok) throw new Error(d.error || 'Gagal masuk');
        setToken(d.token); $('#sandi').value = ''; layar(true); muatDaftar();
      })
      .catch(function (er) { show($('#galat-masuk'), er.message); })
      .then(function () { b.disabled = false; });
  });
  $('#btn-keluar').addEventListener('click', function () {
    call({ action: 'logout' }).catch(function () {}).then(function () { setToken(''); layar(false); });
  });

  /* ---------- daftar ---------- */
  function spark(days) {
    if (!days || !days.length) return '';
    var w = 300, h = 46, max = Math.max.apply(null, days.map(function (x) { return x.n || x.v || 0; }).concat([1]));
    var step = w / Math.max(days.length - 1, 1);
    var pts = days.map(function (x, i) { return (i * step).toFixed(1) + ',' + (h - 4 - ((x.n || x.v || 0) / max) * (h - 10)).toFixed(1); });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" points="' + pts.join(' ') + '"/></svg>';
  }
  function isiLabel() {
    var s = $('#f-label'); s.innerHTML = labels.map(function (l) { return '<option>' + esc(l) + '</option>'; }).join('');
  }

  function muatDaftar() {
    $('#tbody').innerHTML = '<tr><td colspan="6" style="padding:30px;text-align:center">Memuat…</td></tr>';
    return call({ action: 'adminList' }).then(function (d) {
      items = d.items || []; labels = d.labels || labels; meta = d;
      isiLabel();
      var st = d.stats || {};
      $('#s-hari').textContent = num(st.today); $('#s-bulan').textContent = num(st.month); $('#s-total').textContent = num(st.total);
      $('#s-ai').textContent = d.ai ? 'Aktif' : 'Belum diatur';
      $('#s-grafik').innerHTML = spark(st.days);
      $('#tautan-folder').href = d.folderUrl || '#';
      gambarTabel();
    }).catch(function (er) { $('#tbody').innerHTML = '<tr><td colspan="6" style="padding:30px;text-align:center;color:#c0392b">' + esc(er.message) + '</td></tr>'; });
  }

  function gambarTabel() {
    if (!items.length) { $('#tbody').innerHTML = '<tr><td colspan="6" style="padding:30px;text-align:center">Belum ada informasi. Klik “Tulis informasi baru”.</td></tr>'; return; }
    $('#tbody').innerHTML = items.map(function (r) {
      var lb = '<span class="lencana ' + (r.status === 'terbit' ? 'terbit' : 'draf') + '">' + (r.status === 'terbit' ? 'Terbit' : 'Draf') + '</span>' +
        (r.pinned ? '<span class="lencana pin">Penting</span>' : '') +
        (r.lampiran ? '<span class="lencana lamp">' + r.lampiran + ' berkas</span>' : '');
      return '<tr data-id="' + esc(r.id) + '"><td><div class="jdl">' +
        (r.cover ? '<img src="' + esc(r.cover) + '" alt="" loading="lazy">' : '<span class="noimg"></span>') +
        '<div><strong>' + esc(r.title) + '</strong><small>/info/' + esc(r.slug) + '</small></div></div></td>' +
        '<td>' + esc(r.label) + '</td><td>' + tgl(r.date) + '</td><td>' + lb + '</td><td>' + num(r.views) + '</td>' +
        '<td><div class="aksi"><button data-a="edit">Edit</button>' +
        (r.status === 'terbit' ? '<a href="/info/' + encodeURIComponent(r.slug) + '" target="_blank" rel="noopener">Lihat</a>' : '') +
        '<a href="' + esc(r.docUrl) + '" target="_blank" rel="noopener">Docs</a>' +
        '<button data-a="sync">Sinkron</button><button class="bahaya" data-a="hapus">Hapus</button></div></td></tr>';
    }).join('');
  }

  $('#tbody').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var id = b.closest('tr').dataset.id, r = items.filter(function (x) { return x.id === id; })[0];
    if (b.dataset.a === 'edit') bukaEditor(id);
    else if (b.dataset.a === 'sync') { b.disabled = true; call({ action: 'sync', id: id }).then(function () { toast('Tersinkron.'); return muatDaftar(); }).catch(function (er) { toast(er.message, 1); b.disabled = false; }); }
    else if (b.dataset.a === 'hapus') {
      if (!confirm('Hapus “' + r.title + '” dari situs?')) return;
      var trash = confirm('Pindahkan juga Google Dokumen-nya ke tempat sampah?\n\nOK = ya, Batal = hanya hapus dari situs.');
      call({ action: 'remove', id: id, trash: trash }).then(function () { toast('Dihapus.'); return muatDaftar(); }).catch(function (er) { toast(er.message, 1); });
    }
  });

  function progres(n, total) {
    var p = $('#progres'); p.classList.toggle('aktif', total > 0 && n < total);
    p.firstElementChild.style.width = (total ? Math.round(n / total * 100) : 0) + '%';
  }
  $('#btn-sync-semua').addEventListener('click', function () {
    var b = this, list = items.filter(function (x) { return x.status === 'terbit'; }), i = 0, gagal = 0;
    if (!list.length) return toast('Belum ada yang terbit.');
    if (!confirm('Sinkronkan ' + list.length + ' informasi? Bisa beberapa menit.')) return;
    b.disabled = true;
    (function next() {
      if (i >= list.length) { progres(1, 1); b.disabled = false; toast(gagal ? 'Selesai, ' + gagal + ' gagal.' : 'Semua tersinkron.', gagal); return muatDaftar(); }
      progres(i, list.length);
      call({ action: 'sync', id: list[i].id }).catch(function () { gagal++; }).then(function () { i++; next(); });
    })();
  });
  $('#btn-scan').addEventListener('click', function () {
    var b = this; b.disabled = true;
    call({ action: 'scan' }).then(function (d) { toast(d.added ? d.added + ' dokumen baru terdaftar.' : 'Tidak ada dokumen baru.'); return muatDaftar(); })
      .catch(function (er) { toast(er.message, 1); }).then(function () { b.disabled = false; });
  });
  $('#btn-gdocs').addEventListener('click', function () {
    var b = this; b.disabled = true;
    var w = window.open('', '_blank');
    call({ action: 'save', title: 'Informasi baru ' + today(), label: labels[1] || labels[0], date: today(), status: 'draf', content: 'Tulis isi di sini.' })
      .then(function (d) { if (w) w.location = d.docUrl; toast('Dokumen dibuat sebagai draf. Setelah selesai, buka Edit lalu terbitkan.'); return muatDaftar(); })
      .catch(function (er) { if (w) w.close(); toast(er.message, 1); }).then(function () { b.disabled = false; });
  });

  /* ---------- editor ---------- */
  var lamp = [], sampul = '', docx = null;

  function resetEditor() {
    cur = { id: '' }; lamp = []; sampul = ''; docx = null;
    ['#f-judul', '#f-slug', '#f-ringkas', '#f-ketfoto', '#f-isi'].forEach(function (s) { $(s).value = ''; });
    $('#f-label').selectedIndex = labels.length > 1 ? 1 : 0; $('#f-tgl').value = today();
    $('#f-status').value = 'terbit'; $('#f-pin').checked = false; $('#f-autopdf').checked = false;
    $('#f-sampul').value = ''; $('#f-docx').value = ''; $('#f-lamp').value = '';
    $('#kotak-isi').hidden = false; $('#catatan-kunci').hidden = true; $('#btn-rapikan').hidden = true;
    $('#tautan-docs').hidden = true; $('#tautan-lihat').hidden = true;
    show($('#galat-edit'), ''); gambarSampul(''); gambarLamp(); tab('tulis');
  }
  function gambarSampul(url) {
    var p = $('#sampul-pr');
    p.innerHTML = url ? '<img src="' + esc(url) + '" alt="">' : '<span>Belum ada foto</span>';
    $('#btn-hapus-sampul').hidden = !url;
  }
  function gambarLamp() {
    $('#lamp-daftar').innerHTML = lamp.map(function (a, i) {
      return '<li><span>' + esc(a.name) + (a.size ? ' <small>(' + Math.max(1, Math.round(a.size / 1024)) + ' KB)</small>' : '') + '</span><button type="button" data-i="' + i + '">Hapus</button></li>';
    }).join('');
  }

  $('#btn-baru').addEventListener('click', function () { resetEditor(); $('#e-judul-hal').textContent = 'Tulis informasi baru'; tampilDaftar(false); $('#f-judul').focus(); });
  $('#btn-kembali').addEventListener('click', function () { tampilDaftar(true); });

  function bukaEditor(id) {
    resetEditor(); $('#e-judul-hal').textContent = 'Memuat…'; tampilDaftar(false);
    call({ action: 'adminGet', id: id }).then(function (d) {
      var it = d.item; cur = it;
      $('#e-judul-hal').textContent = 'Edit informasi';
      $('#f-judul').value = it.title; $('#f-label').value = it.label; $('#f-tgl').value = it.date || today();
      $('#f-slug').value = it.slug; $('#f-ringkas').value = it.excerpt || '';
      $('#f-status').value = it.status; $('#f-pin').checked = !!it.pinned; $('#f-autopdf').checked = !!it.autoPdf;
      sampul = it.cover || ''; $('#f-ketfoto').value = it.coverCaption || ''; gambarSampul(it.coverUrl || '');
      lamp = (it.lampiran || []).filter(function (a) { return !a.auto; }); gambarLamp();
      $('#f-isi').value = it.content || '';
      $('#kotak-isi').hidden = !!it.locked; $('#catatan-kunci').hidden = !it.locked; $('#btn-rapikan').hidden = !it.locked;
      $('#tautan-docs').href = it.docUrl; $('#tautan-docs').hidden = false;
      if (it.status === 'terbit') { $('#tautan-lihat').href = '/info/' + encodeURIComponent(it.slug); $('#tautan-lihat').hidden = false; }
    }).catch(function (er) { show($('#galat-edit'), er.message); });
  }

  /* --- gambar: perkecil di peramban lalu unggah --- */
  function bacaBase64(file) {
    return new Promise(function (ok, no) {
      var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = function () { no(new Error('Berkas tidak terbaca.')); };
      r.readAsDataURL(file);
    });
  }
  function kecilkan(file, maks) {
    return new Promise(function (ok, no) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return no(new Error('Foto harus JPG, PNG, atau WebP.'));
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var s = Math.min(1, maks / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        var data = c.toDataURL('image/jpeg', 0.86).split(',')[1];
        ok({ name: (file.name.replace(/\.[^.]+$/, '') || 'foto') + '.jpg', data: data });
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error('Foto tidak bisa dibuka.')); };
      im.src = url;
    });
  }
  function unggahFoto(file) {
    return kecilkan(file, 1600).then(function (f) { return call({ action: 'uploadFoto', file: f }); });
  }

  $('#f-sampul').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return; var inp = this;
    $('#sampul-pr').innerHTML = '<span>Mengunggah…</span>';
    unggahFoto(f).then(function (d) { sampul = d.id; gambarSampul(d.url + '=w600'); })
      .catch(function (er) { toast(er.message, 1); gambarSampul(''); }).then(function () { inp.value = ''; });
  });
  $('#btn-hapus-sampul').addEventListener('click', function () { sampul = ''; $('#f-ketfoto').value = ''; gambarSampul(''); });

  /* --- foto di dalam tulisan --- */
  var ta = $('#f-isi');
  function sisip(awal, akhir, ph) {
    var s = ta.selectionStart, e = ta.selectionEnd, v = ta.value, pilih = v.slice(s, e) || ph || '';
    ta.value = v.slice(0, s) + awal + pilih + (akhir || '') + v.slice(e);
    ta.focus(); ta.selectionStart = s + awal.length; ta.selectionEnd = s + awal.length + pilih.length;
  }
  function awalBaris(pref) {
    var s = ta.selectionStart, v = ta.value, ls = v.lastIndexOf('\n', s - 1) + 1;
    ta.value = v.slice(0, ls) + pref + v.slice(ls); ta.focus(); ta.selectionStart = ta.selectionEnd = s + pref.length;
  }
  document.querySelector('.alat-editor').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-ins]'); if (!b) return;
    switch (b.dataset.ins) {
      case 'h': awalBaris('# '); break;
      case 'h2': awalBaris('## '); break;
      case 'b': sisip('**', '**', 'teks tebal'); break;
      case 'tr': awalBaris('> '); break;
      case 'ul': awalBaris('- '); break;
      case 'ol': awalBaris('1. '); break;
      case 'a': sisip('[', '](https://)', 'teks tautan'); break;
      case 'foto': $('#f-fotoisi').click(); break;
    }
  });
  $('#f-fotoisi').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return; var inp = this; toast('Mengunggah foto…');
    unggahFoto(f).then(function (d) {
      var s = ta.selectionStart, v = ta.value, pre = (s > 0 && v.charAt(s - 1) !== '\n') ? '\n\n' : '';
      var t = pre + '![keterangan foto](' + d.id + ')\n\n';
      ta.value = v.slice(0, s) + t + v.slice(ta.selectionEnd); ta.focus();
      ta.selectionStart = ta.selectionEnd = s + t.length; toast('Foto disisipkan. Ganti “keterangan foto” sesuai kebutuhan.');
    }).catch(function (er) { toast(er.message, 1); }).then(function () { inp.value = ''; });
  });

  /* --- pratinjau --- */
  function inline(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function render(src) {
    var out = [], list = null, lines = String(src).split(/\n/);
    function tutup() { if (list) { out.push('</' + list + '>'); list = null; } }
    lines.forEach(function (ln) {
      var t = ln.trim(), m;
      if (!t) { tutup(); return; }
      if ((m = /^!\[([^\]]*)\]\(([\w-]+)\)$/.exec(t))) { tutup(); out.push('<figure class="foto-utuh"><img src="https://lh3.googleusercontent.com/d/' + m[2] + '=w900" alt=""><figcaption>' + esc(m[1]) + '</figcaption></figure>'); return; }
      if ((m = /^(#{1,2})\s+(.+)/.exec(t))) { tutup(); out.push('<h' + (m[1].length + 1) + '>' + inline(m[2]) + '</h' + (m[1].length + 1) + '>'); return; }
      if ((m = /^>\s?(.+)/.exec(t))) { tutup(); out.push('<p class="terjemah">' + inline(m[1]) + '</p>'); return; }
      if ((m = /^[-•*]\s+(.+)/.exec(t))) { if (list !== 'ul') { tutup(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(m[1]) + '</li>'); return; }
      if ((m = /^\d+[.)]\s+(.+)/.exec(t))) { if (list !== 'ol') { tutup(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + inline(m[1]) + '</li>'); return; }
      tutup();
      var ar = /[\u0600-\u06FF]/.test(t) && (t.match(/[\u0600-\u06FF]/g) || []).length > t.length * 0.4;
      out.push(ar ? '<p class="blok-ar" dir="rtl">' + inline(t) + '</p>' : '<p>' + inline(t) + '</p>');
    });
    tutup(); return out.join('\n');
  }
  function tab(w) {
    var p = w === 'pratinjau';
    $('#tab-tulis').setAttribute('aria-pressed', String(!p)); $('#tab-pratinjau').setAttribute('aria-pressed', String(p));
    ta.hidden = p; $('#pratinjau-isi').hidden = !p;
    if (p) $('#pratinjau-isi').innerHTML = render(ta.value) || '<p style="color:var(--muted)">Belum ada isi.</p>';
  }
  $('#tab-tulis').addEventListener('click', function () { tab('tulis'); });
  $('#tab-pratinjau').addEventListener('click', function () { tab('pratinjau'); });

  /* --- docx & lampiran --- */
  $('#f-docx').addEventListener('change', function () {
    var f = this.files[0]; docx = null; if (!f) return;
    if (f.size > 8 * 1048576) { this.value = ''; return toast('File Word maksimal 8 MB.', 1); }
    bacaBase64(f).then(function (b) { docx = { name: f.name, data: b }; toast('File Word siap. Klik Simpan.'); }).catch(function (er) { toast(er.message, 1); });
  });
  $('#f-lamp').addEventListener('change', function () {
    var files = Array.prototype.slice.call(this.files), inp = this;
    if (lamp.length + files.length > 10) { inp.value = ''; return toast('Maksimal 10 lampiran.', 1); }
    (function next(i) {
      if (i >= files.length) { inp.value = ''; return; }
      var f = files[i];
      if (f.size > 10 * 1048576) { toast(f.name + ' lebih dari 10 MB.', 1); return next(i + 1); }
      toast('Mengunggah ' + f.name + '…');
      bacaBase64(f).then(function (b) { return call({ action: 'uploadFile', file: { name: f.name, data: b } }); })
        .then(function (d) { lamp.push({ id: d.file.id, name: d.file.name, size: d.file.size }); gambarLamp(); toast('Terunggah: ' + f.name); })
        .catch(function (er) { toast(f.name + ': ' + er.message, 1); }).then(function () { next(i + 1); });
    })(0);
  });
  $('#lamp-daftar').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return; lamp.splice(+b.dataset.i, 1); gambarLamp();
  });

  /* --- simpan --- */
  function simpan(opsi) {
    var judul = $('#f-judul').value.trim(); show($('#galat-edit'), '');
    if (!judul) { show($('#galat-edit'), 'Judul wajib diisi.'); $('#f-judul').focus(); return; }
    var body = {
      action: 'save', id: cur && cur.id || '', title: judul, slug: $('#f-slug').value.trim(), label: $('#f-label').value,
      date: $('#f-tgl').value, excerpt: $('#f-ringkas').value.trim(), status: $('#f-status').value, pinned: $('#f-pin').checked,
      autoPdf: $('#f-autopdf').checked, cover: sampul, coverCaption: $('#f-ketfoto').value.trim(),
      lampiran: lamp.map(function (a) { return a.id ? { id: a.id, name: a.name, size: a.size } : { name: a.name, url: a.url }; })
    };
    if (docx) body.docx = docx;
    else if (!(cur && cur.locked)) body.content = $('#f-isi').value;
    if (opsi && opsi.sync) body.sync = true;
    var bs = [$('#btn-simpan'), $('#btn-rapikan')]; bs.forEach(function (b) { b.disabled = true; });
    $('#btn-simpan').textContent = 'Menyimpan…';
    call(body).then(function (d) {
      if (opsi && opsi.rapikan && d.id) return call({ action: 'sync', id: d.id, format: true }).then(function (x) { d.warn = d.warn || x.warn; return d; });
      return d;
    }).then(function (d) {
      toast(d.warn ? 'Tersimpan. ' + d.warn : 'Tersimpan dan terbit.', !!d.warn);
      docx = null; $('#f-docx').value = '';
      return muatDaftar().then(function () { tampilDaftar(true); });
    }).catch(function (er) { show($('#galat-edit'), er.message); window.scrollTo(0, 0); })
      .then(function () { bs.forEach(function (b) { b.disabled = false; }); $('#btn-simpan').textContent = 'Simpan dan terbitkan'; });
  }
  $('#btn-simpan').addEventListener('click', function () { simpan(); });
  $('#btn-rapikan').addEventListener('click', function () { simpan({ rapikan: true, sync: true }); });

  /* ---------- mulai ---------- */
  if (getToken()) { layar(true); muatDaftar(); } else layar(false);
})();
