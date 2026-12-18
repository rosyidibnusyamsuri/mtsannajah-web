/* Asisten AI: jendela tanya-jawab berdasarkan isi web (jawaban dibuat oleh Apps Script + Gemini) */
(function () {
  'use strict';
  var U = window.PortalUI, C = window.PORTAL || {};
  if (!U) return;
  var panel, pesan, saran, input, kirimBtn, siap = false, sibuk = false;

  function fmt(text) {
    var lines = U.esc(text).split(/\r?\n/), out = '', inList = false;
    lines.forEach(function (ln) {
      var t = ln.trim();
      var li = /^[-*•]\s+(.*)$/.exec(t);
      if (li) { if (!inList) { out += '<ul>'; inList = true; } out += '<li>' + li[1] + '</li>'; return; }
      if (inList) { out += '</ul>'; inList = false; }
      if (t) out += '<p>' + t + '</p>';
    });
    if (inList) out += '</ul>';
    return out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function tambah(cls, html) {
    var d = document.createElement('div');
    d.className = 'ai-gelembung ' + cls;
    d.innerHTML = html;
    pesan.appendChild(d);
    pesan.scrollTop = pesan.scrollHeight;
    return d;
  }

  function bangun() {
    if (siap) return;
    siap = true;
    panel = document.createElement('div');
    panel.className = 'ai-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Asisten AI MTs An-Najah');
    panel.innerHTML =
      '<div class="ai-kepala"><span>' + U.ikon('bintang', 26) + '</span><div><strong>Asisten AI ' + U.esc(C.nama || '') + '</strong><small>Menjawab dari informasi yang dimuat di web ini</small></div>' +
      '<button type="button" aria-label="Tutup">×</button></div>' +
      '<div class="ai-pesan" aria-live="polite"></div>' +
      '<div class="ai-saran"></div>' +
      '<form class="ai-form"><label class="sr-only" for="ai-q">Pertanyaan</label><input id="ai-q" type="text" maxlength="200" placeholder="Tulis pertanyaan Bapak/Ibu…" autocomplete="off"><button type="submit">Kirim</button></form>';
    document.body.appendChild(panel);
    pesan = panel.querySelector('.ai-pesan');
    saran = panel.querySelector('.ai-saran');
    input = panel.querySelector('input');
    kirimBtn = panel.querySelector('.ai-form button');
    panel.querySelector('.ai-kepala button').addEventListener('click', tutup);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });
    panel.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); kirim(input.value); });
    saran.innerHTML = (C.pertanyaanContoh || []).slice(0, 4).map(function (q) { return '<button type="button">' + U.esc(q) + '</button>'; }).join('');
    saran.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) kirim(b.textContent); });
    tambah('bot', '<p>Halo, Bapak/Ibu wali santri! Silakan tanyakan seputar informasi madrasah, misalnya jadwal ujian, surat edaran, atau kegiatan.</p>' +
      '<div class="ai-catatan">Jawaban dibuat otomatis dari informasi di web ini. Untuk hal penting, mohon konfirmasi ke madrasah.</div>');
  }

  function kirim(q) {
    q = String(q || '').trim();
    if (!q || sibuk) return;
    sibuk = true; kirimBtn.disabled = true; input.value = '';
    saran.style.display = 'none';
    tambah('user', U.esc(q));
    var tunggu = tambah('bot', '<span class="ai-titik"><i></i><i></i><i></i></span>');
    U.api({ action: 'ask', q: q }).then(function (d) {
      var h = fmt(d.answer || '');
      if (d.sources && d.sources.length) {
        h += '<div class="ai-sumber">Sumber:' + d.sources.map(function (s) {
          return '<a href="' + U.base + 'info/' + encodeURIComponent(s.slug) + '">' + U.esc(s.title) + '</a>';
        }).join('') + '</div>';
      }
      tunggu.innerHTML = h;
    }).catch(function (err) {
      tunggu.innerHTML = '<p>' + U.esc(err.message && err.message.indexOf('HTTP') !== 0 ? err.message : 'Maaf, asisten sedang tidak dapat dihubungi. Coba lagi sebentar lagi.') + '</p>';
    }).then(function () {
      sibuk = false; kirimBtn.disabled = false; pesan.scrollTop = pesan.scrollHeight; input.focus();
    });
  }

  function tutup() {
    if (panel) panel.classList.remove('buka');
    var f = document.getElementById('fab-ai'); if (f) f.style.display = '';
  }

  window.PortalAsisten = {
    open: function (q) {
      bangun();
      panel.classList.add('buka');
      var f = document.getElementById('fab-ai'); if (f) f.style.display = 'none';
      if (q) kirim(q); else setTimeout(function () { input.focus(); }, 50);
    }
  };
})();
