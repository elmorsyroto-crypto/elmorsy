/* مكتبة الدروس الإسلامية — سكربت نموذجي (بدون خادم)
   - بحث فوري يصفّي بطاقات الفتاوى والمرئيات والكتب والمقالات
   - قائمة جوال + سلايدر تحديثات + نافذة تفاصيل + فلترة المرئيات حسب التصنيف */
(function () {
  'use strict';

  /* ---------- قائمة الجوال ---------- */
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('mainMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '✕' : '☰';
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.classList.remove('open'); toggle.textContent = '☰'; }
    });
  }

  /* ---------- جمع البطاقات القابلة للبحث ---------- */
  var cards = Array.prototype.slice.call(
    document.querySelectorAll('.fatwa-card, .video-card, .book-card, .article-row')
  );

  /* ---------- نافذة التفاصيل ---------- */
  var modal = document.getElementById('modal');
  var modalTitle = document.getElementById('modalTitle');
  var modalBody = document.getElementById('modalBody');
  function openModal(title, body) {
    modalTitle.textContent = title;
    modalBody.textContent = body;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalBackdrop').addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  document.querySelectorAll('.read-fatwa').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.fatwa-card');
      openModal(card.getAttribute('data-title'), btn.getAttribute('data-answer'));
    });
  });
  document.querySelectorAll('.video-card').forEach(function (card) {
    card.addEventListener('click', function () {
      openModal(card.getAttribute('data-title'), card.getAttribute('data-desc') + ' (درس نموذجي — يُستبدل برابط فيديو حقيقي عند النشر.)');
    });
  });
  document.querySelectorAll('.book-card').forEach(function (card) {
    card.addEventListener('click', function () {
      openModal(card.getAttribute('data-title'), card.getAttribute('data-desc') + ' (كتاب نموذجي — يُستبدل بملف PDF حقيقي عند النشر.)');
    });
  });

  /* ---------- البحث الفوري ---------- */
  var input = document.getElementById('searchInput');
  var resultsBox = document.getElementById('searchResults');
  var banner = document.getElementById('searchBanner');

  function normalize(s) {
    return (s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/أ|إ|آ/g, 'ا').replace(/ى/g, 'ي').trim();
  }
  function matches(card, q) {
    var hay = normalize(card.getAttribute('data-title') + ' ' + card.getAttribute('data-cat') + ' ' + card.getAttribute('data-type'));
    return hay.indexOf(q) !== -1;
  }
  function clearFilter() {
    cards.forEach(function (c) { c.style.display = ''; });
    banner.hidden = true;
    input.value = '';
    resultsBox.hidden = true;
  }
  function runSearch() {
    var q = normalize(input.value);
    if (q.length < 2) {
      resultsBox.hidden = true;
      if (q.length === 0) { clearFilter(); }
      return;
    }
    var hits = cards.filter(function (c) { return matches(c, q); });
    // القائمة المنسدلة
    resultsBox.innerHTML = '';
    if (hits.length === 0) {
      var d = document.createElement('div');
      d.className = 'no-res';
      d.textContent = 'لا توجد نتائج مطابقة لـ «' + input.value.trim() + '»';
      resultsBox.appendChild(d);
    } else {
      hits.slice(0, 8).forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = '';
        var t = document.createElement('span');
        t.textContent = c.getAttribute('data-title');
        var s = document.createElement('small');
        s.textContent = c.getAttribute('data-type') + ' • ' + c.getAttribute('data-cat');
        b.appendChild(t); b.appendChild(s);
        b.addEventListener('click', function () {
          resultsBox.hidden = true;
          applyFilter(q);
          if (typeof c.scrollIntoView === 'function') { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        });
        resultsBox.appendChild(b);
      });
    }
    resultsBox.hidden = false;
    applyFilter(q, hits);
  }
  function applyFilter(q, hits) {
    hits = hits || cards.filter(function (c) { return matches(c, q); });
    cards.forEach(function (c) { c.style.display = hits.indexOf(c) !== -1 ? '' : 'none'; });
    banner.innerHTML = '';
    var span = document.createElement('span');
    span.textContent = 'نتائج البحث: ' + hits.length + ' نتيجة عن «' + input.value.trim() + '»';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'إظهار الكل ✕';
    btn.addEventListener('click', clearFilter);
    banner.appendChild(span);
    banner.appendChild(btn);
    banner.hidden = false;
  }
  input.addEventListener('input', runSearch);
  document.getElementById('searchBtn').addEventListener('click', function () { runSearch(); input.focus(); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.search-box')) { resultsBox.hidden = true; }
  });

  /* ---------- فلترة المرئيات حسب التصنيف ---------- */
  var videoCards = Array.prototype.slice.call(document.querySelectorAll('.video-card'));
  document.querySelectorAll('.cat-tile').forEach(function (tile) {
    tile.addEventListener('click', function () {
      var cat = tile.getAttribute('data-cat');
      var active = tile.classList.contains('active');
      document.querySelectorAll('.cat-tile').forEach(function (t) { t.classList.remove('active'); });
      if (active) {
        videoCards.forEach(function (c) { c.style.display = ''; });
        return;
      }
      tile.classList.add('active');
      videoCards.forEach(function (c) {
        c.style.display = (c.getAttribute('data-cat') === cat) ? '' : 'none';
      });
      var grid = document.getElementById('videoGrid');
      if (typeof grid.scrollIntoView === 'function') { grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  /* ---------- سلايدر آخر التحديثات ---------- */
  var updates = [
    { t: 'سلسلة جديدة: شرح كتاب التوحيد', b: 'تمت إضافة سلسلة شرح كتاب التوحيد كاملة، مع إمكانية الاستماع والتحميل.' },
    { t: 'تحديث قسم الفتاوى', b: 'تمت إضافة أكثر من 50 فتوى جديدة في أبواب الصلاة والزكاة والصيام.' },
    { t: 'إصدار جديد: تفسير سورة المائدة', b: 'صدر تفسير ميسّر لسورة المائدة ضمن سلسلة التفسير، متاح للقراءة والتحميل.' }
  ];
  var updEl = document.getElementById('updSlide');
  var updIdx = 0, updTimer = null;
  function showUpdate(i) {
    updIdx = (i + updates.length) % updates.length;
    updEl.querySelector('h3').textContent = updates[updIdx].t;
    updEl.querySelector('p').textContent = updates[updIdx].b;
  }
  function startUpdTimer() {
    stopUpdTimer();
    updTimer = setInterval(function () { showUpdate(updIdx + 1); }, 5000);
  }
  function stopUpdTimer() { if (updTimer) { clearInterval(updTimer); updTimer = null; } }
  document.getElementById('updPrev').addEventListener('click', function () { showUpdate(updIdx - 1); startUpdTimer(); });
  document.getElementById('updNext').addEventListener('click', function () { showUpdate(updIdx + 1); startUpdTimer(); });
  /* ---------- السلايدر الرئيسي ---------- */
  var heroTrack = document.getElementById('heroTrack');
  var heroSlides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var heroDotsBox = document.getElementById('heroDots');
  var heroIdx = 0, heroTimer = null;
  function showHero(i) {
    if (!heroSlides.length || !heroTrack) { return; }
    heroIdx = (i + heroSlides.length) % heroSlides.length;
    heroTrack.style.transform = 'translateX(' + (heroIdx * 100) + '%)';
    if (heroDotsBox) {
      Array.prototype.forEach.call(heroDotsBox.children, function (d, j) {
        d.classList.toggle('active', j === heroIdx);
        d.setAttribute('aria-selected', j === heroIdx ? 'true' : 'false');
      });
    }
  }
  function startHeroTimer() {
    stopHeroTimer();
    heroTimer = setInterval(function () { showHero(heroIdx + 1); }, 5000);
  }
  function stopHeroTimer() { if (heroTimer) { clearInterval(heroTimer); heroTimer = null; } }
  if (heroSlides.length && heroTrack && heroDotsBox) {
    heroSlides.forEach(function (s, j) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'hero-dot' + (j === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'الشريحة ' + (j + 1));
      d.addEventListener('click', function () { showHero(j); startHeroTimer(); });
      heroDotsBox.appendChild(d);
    });
    document.getElementById('heroPrev').addEventListener('click', function () { showHero(heroIdx - 1); startHeroTimer(); });
    document.getElementById('heroNext').addEventListener('click', function () { showHero(heroIdx + 1); startHeroTimer(); });
    var heroSlider = document.getElementById('heroSlider');
    heroSlider.addEventListener('mouseenter', stopHeroTimer);
    heroSlider.addEventListener('mouseleave', startHeroTimer);
    showHero(0);
    startHeroTimer();
  }

  startUpdTimer();
})();
