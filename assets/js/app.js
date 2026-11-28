(function () {
  // Mobile menu toggle
  var mobileBtn = document.getElementById('mobile-menu-btn');
  var navMenu = document.getElementById('nav-menu');
  if (mobileBtn && navMenu) {
    mobileBtn.addEventListener('click', function () {
      navMenu.classList.toggle('open');
    });
  }

  // Mobile dropdown toggle
  document.querySelectorAll('.nav-item > .nav-link').forEach(function (link) {
    var parent = link.parentElement;
    var dd = parent.querySelector('.nav-dropdown');
    if (!dd) return;
    link.addEventListener('click', function (e) {
      if (window.innerWidth <= 860) {
        if (!parent.classList.contains('open')) {
          e.preventDefault();
          parent.classList.add('open');
        }
      }
    });
  });

  // Hero & Legacy Carousels
  document.querySelectorAll('.hero-carousel').forEach(function (c) {
    var slides = Array.prototype.slice.call(c.querySelectorAll('.carousel-slide'));
    var dots = Array.prototype.slice.call(c.querySelectorAll('.carousel-dot'));
    var prev = c.querySelector('.carousel-btn.prev');
    var next = c.querySelector('.carousel-btn.next');
    if (slides.length <= 1) return;
    var idx = 0, timer = null;
    function show(n) {
      idx = ((n % slides.length) + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('active', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }
    function reset() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { show(idx + 1); }, 3500);
    }
    if (prev) prev.addEventListener('click', function () { show(idx - 1); reset(); });
    if (next) next.addEventListener('click', function () { show(idx + 1); reset(); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); reset(); }); });
    reset();
  });

  document.querySelectorAll('.mr3rhf').forEach(function (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.nQBJnb'));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll('[jsname="VeXVo"]'));
    var prevBtn = carousel.querySelector('[jsname="VfNHU"]');
    var nextBtn = carousel.querySelector('[jsname="OCpkoe"]');
    if (slides.length <= 1) return;
    var idx = 0, timer = null;
    function show(n) {
      idx = ((n % slides.length) + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.style.opacity = i === idx ? '1' : '0';
        s.style.zIndex = i === idx ? '2' : '1';
      });
      dots.forEach(function (d, i) { d.classList.toggle('CbiMKe', i === idx); });
    }
    function reset() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { show(idx + 1); }, 3000);
    }
    slides.forEach(function (s, i) {
      s.style.opacity = i === 0 ? '1' : '0';
      s.style.zIndex = i === 0 ? '2' : '1';
    });
    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.preventDefault(); show(idx - 1); reset(); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.preventDefault(); show(idx + 1); reset(); });
    dots.forEach(function (d, i) { d.addEventListener('click', function (e) { e.preventDefault(); show(i); reset(); }); });
    reset();
  });

  // Collapsible Groups (.qUO6Ue)
  document.querySelectorAll('.qUO6Ue').forEach(function (group) {
    var header = group.querySelector(':scope > .oKdM2c:first-child');
    if (!header) return;
    header.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('a')) return;
      group.classList.toggle('vhaaFf');
    });
  });

  // Hide empty legacy spacer paragraphs
  document.querySelectorAll('.legacy-content p.zfr3Q').forEach(function (p) {
    var txt = (p.textContent || '').replace(/\u00a0/g, '').trim();
    if (!txt && !p.querySelector('img, svg, iframe, video, a, hr')) {
      p.style.display = 'none';
    }
  });

  // Auto-build Table of Contents
  var tocList = document.getElementById('toc-list');
  var article = document.querySelector('.article-card');
  if (tocList && article) {
    var headings = article.querySelectorAll('h1, h2, h3');
    var count = 0;
    headings.forEach(function (h, i) {
      var text = (h.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text || text.length < 2 || text.length > 90) return;
      if (!h.id) h.id = 'sec-' + i;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = text;
      li.appendChild(a);
      tocList.appendChild(li);
      count++;
    });
    if (count < 2) {
      var sidebar = document.querySelector('.toc-sidebar');
      var layout = document.querySelector('.content-layout');
      if (sidebar) sidebar.style.display = 'none';
      if (layout) layout.classList.add('no-toc');
    }
  }

  // Image Lightbox
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  if (lb && lbImg) {
    document.querySelectorAll('.legacy-content img.CENy8b, .product-img-wrap img').forEach(function (img) {
      img.addEventListener('click', function () {
        lbImg.src = img.src;
        lb.classList.add('open');
      });
    });
    lb.addEventListener('click', function () { lb.classList.remove('open'); });
  }

  // Search Modal
  var searchBtn = document.getElementById('open-search-btn');
  var searchBackdrop = document.getElementById('search-backdrop');
  var searchInput = document.getElementById('site-search-input');
  var searchResults = document.getElementById('site-search-results');
  var closeSearch = document.getElementById('close-search-btn');
  var rootPrefix = document.body.getAttribute('data-root') || './';

  function renderSearch(q) {
    if (!window.VN2_SEARCH_INDEX || !searchResults) return;
    var term = (q || '').toLowerCase().trim();
    var items = window.VN2_SEARCH_INDEX.filter(function (item) {
      if (!term) return true;
      return item.title.toLowerCase().includes(term) ||
             item.category.toLowerCase().includes(term) ||
             item.keywords.toLowerCase().includes(term);
    }).slice(0, 12);
    if (!items.length) {
      searchResults.innerHTML = '<div style="padding:16px;color:#64748b;">Không tìm thấy kết quả phù hợp.</div>';
      return;
    }
    searchResults.innerHTML = items.map(function (it) {
      return '<a class="search-item" href="' + rootPrefix + it.url + '">' +
             '<div class="search-item-title">' + it.title + '</div>' +
             '<div class="search-item-meta">' + it.category + '</div></a>';
    }).join('');
  }

  if (searchBtn && searchBackdrop) {
    searchBtn.addEventListener('click', function () {
      searchBackdrop.classList.add('open');
      renderSearch('');
      if (searchInput) setTimeout(function () { searchInput.focus(); }, 50);
    });
    if (closeSearch) closeSearch.addEventListener('click', function () { searchBackdrop.classList.remove('open'); });
    searchBackdrop.addEventListener('click', function (e) {
      if (e.target === searchBackdrop) searchBackdrop.classList.remove('open');
    });
    if (searchInput) {
      searchInput.addEventListener('input', function () { renderSearch(searchInput.value); });
    }
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchBackdrop.classList.add('open');
        renderSearch('');
        if (searchInput) searchInput.focus();
      } else if (e.key === 'Escape') {
        searchBackdrop.classList.remove('open');
      }
    });
  }

  // Document filter
  var docFilter = document.getElementById('doc-filter-input');
  if (docFilter) {
    docFilter.addEventListener('input', function () {
      var q = docFilter.value.toLowerCase().trim();
      document.querySelectorAll('.doc-table tbody tr').forEach(function (tr) {
        tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }
})();
