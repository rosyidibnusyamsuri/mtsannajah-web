/* Halaman artikel: ukuran huruf, berbagi, lightbox foto, pratinjau berkas, baca juga, samping */
(function () {
  'use strict';
  var U = window.PortalUI, $ = U.$;

  /* ukuran huruf 6 tingkat, pilihan diingat */
  var FS = [0.9, 1, 1.15, 1.3, 1.5, 1.7], cur = 1;
  try { var s = parseInt(localStorage.getItem('mts_fs'), 10); if (s >= 0 && s < FS.length) cur = s; } catch (e) { /* abaikan */ }
  function paint() {
    document.documentElement.style.setProperty('--rs', FS[cur]);
    var d = $('#fs-turun'), u = $('#fs-naik');
    if (d) d.disabled = cur === 0;
    if (u) u.disabled = cur === FS.length - 1;
  }
  function simpan() { try { localStorage.setItem('mts_fs', cur); } catch (e) { /* abaikan */ } paint(); }

  document.addEventListener('DOMContentLoaded', function () {
    var art = $('#artikel');
    if (!art) return;
    paint();
    if (art.getAttribute('data-ssr') !== '1') {
      art.innerHTML = '<p>Halaman ini dibuat otomatis oleh Worker. Silakan buka dari <a href="../informasi">daftar informasi</a>.</p>';
      return;
    }
    var slug = art.getAttribute('data-slug');
    var url = location.origin + location.pathname;
    var judul = (document.querySelector('h1') || {}).textContent || document.title;

    function toast(t, err) {
      var el = $('#toast'); el.textContent = t; el.className = 'toast tampil' + (err ? ' err' : '');
      setTimeout(function () { el.classList.remove('tampil'); }, 2200);
    }
    $('#fs-turun').addEventListener('click', function () { cur = Math.max(0, cur - 1); simpan(); });
    $('#fs-naik').addEventListener('click', function () { cur = Math.min(FS.length - 1, cur + 1); simpan(); });
    $('#fs-reset').addEventListener('click', function () { cur = 1; simpan(); });
    $('#cetak').addEventListener('click', function () { window.print(); });

    var e = encodeURIComponent;
    $('#b-wa').href = 'https://wa.me/?text=' + e(judul + '\n' + url);
    $('#b-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + e(url);
    $('#b-tg').href = 'https://t.me/share/url?url=' + e(url) + '&text=' + e(judul);
    $('#b-x').href = 'https://twitter.com/intent/tweet?text=' + e(judul) + '&url=' + e(url);
    $('#b-salin').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('Tautan disalin'); }, function () { toast('Gagal menyalin', true); });
      else toast('Salin tautan dari bilah alamat');
    });

    // lightbox foto (foto sampul dan foto dalam tulisan)
    var lb = $('#lightbox'), lbImg = lb.querySelector('img');
    document.addEventListener('click', function (ev) {
      var img = ev.target.closest('.prose figure.foto img, .berita-foto img');
      if (img) { lbImg.src = img.getAttribute('data-full') || img.src; lbImg.alt = img.alt; lb.classList.add('buka'); return; }
      if (ev.target === lb || ev.target.closest('.lightbox button')) lb.classList.remove('buka');
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') lb.classList.remove('buka'); });

    // pratinjau berkas PDF dimuat saat dibuka saja
    var det = document.querySelector('details.pratinjau');
    if (det) det.addEventListener('toggle', function () {
      var box = det.querySelector('.pratinjau-kotak');
      if (det.open && !box.firstChild) {
        var f = document.createElement('iframe');
        f.src = det.getAttribute('data-src'); f.title = 'Pratinjau berkas'; f.loading = 'lazy';
        box.appendChild(f);
      }
    });

    // baca juga + samping
    var labelIni = ($('.remah a') || {}).textContent;
    U.api({ action: 'list', limit: 12 }).then(function (d) {
      var lain = d.items.filter(function (x) { return x.slug !== slug; });
      var serupa = lain.filter(function (x) { return x.label === labelIni; });
      var pilih = serupa.concat(lain.filter(function (x) { return x.label !== labelIni; })).slice(0, 4);
      if (pilih.length) {
        $('#baca-juga-grid').innerHTML = pilih.map(function (it) { return U.kartu(it); }).join('');
        $('#baca-juga').hidden = false;
      }
      var terbaru = lain.slice(0, 5);
      if (terbaru.length) $('#terbaru-mini').innerHTML = U.miniList(terbaru);
    }).catch(function () { /* abaikan */ });

    var fa = $('#aside-tanya');
    if (fa) fa.addEventListener('click', function () { if (window.PortalAsisten) window.PortalAsisten.open(); });
  });
})();
