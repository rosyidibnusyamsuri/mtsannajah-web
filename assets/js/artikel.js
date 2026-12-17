/* Halaman artikel: berbagi, lightbox foto, informasi lainnya */
(function () {
  'use strict';
  var U = window.PortalUI, $ = U.$;

  document.addEventListener('DOMContentLoaded', function () {
    var art = $('#artikel');
    if (!art) return;
    if (art.getAttribute('data-ssr') !== '1') {          // dibuka langsung tanpa Worker
      art.innerHTML = '<p>Halaman ini dibuat otomatis oleh Worker. Silakan buka dari <a href="../informasi">daftar informasi</a>.</p>';
      return;
    }
    var slug = art.getAttribute('data-slug');
    var url = location.origin + location.pathname;
    var judul = (document.querySelector('h1') || {}).textContent || document.title;

    function toast(t) {
      var el = $('#toast'); el.textContent = t; el.classList.add('tampil');
      setTimeout(function () { el.classList.remove('tampil'); }, 2200);
    }

    $('#bagi-wa').href = 'https://wa.me/?text=' + encodeURIComponent(judul + '\n' + url);
    $('#salin').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('Tautan disalin'); }, function () { toast('Gagal menyalin'); });
      else toast('Salin tautan dari bilah alamat');
    });
    $('#cetak').addEventListener('click', function () { window.print(); });

    // lightbox foto
    var lb = $('#lightbox'), lbImg = lb.querySelector('img');
    document.addEventListener('click', function (e) {
      var img = e.target.closest('.prose figure.foto img');
      if (img) { lbImg.src = img.getAttribute('data-full') || img.src; lbImg.alt = img.alt; lb.classList.add('buka'); return; }
      if (e.target === lb || e.target.closest('.lightbox button')) lb.classList.remove('buka');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('buka'); });

    // informasi lainnya
    window.PortalAPI({ action: 'list', limit: 4 }).then(function (d) {
      var items = d.items.filter(function (x) { return x.slug !== slug; }).slice(0, 3);
      if (!items.length) return;
      $('#lainnya-grid').innerHTML = items.map(window.PortalCard.kartu).join('');
      $('#lainnya').hidden = false;
    }).catch(function () { /* abaikan */ });
  });
})();
