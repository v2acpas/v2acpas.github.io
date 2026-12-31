
(function () {
  'use strict';

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');

  function closeNav() {
    siteNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  navToggle.addEventListener('click', function () {
    var isOpen = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  siteNav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      if (window.matchMedia('(max-width: 859px)').matches) {
        closeNav();
      }
    }
  });

  window.addEventListener('resize', function () {
    if (window.matchMedia('(min-width: 860px)').matches) {
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- 搜索 + 标签筛选 ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.getElementById('searchBtn');
  var tagButtons = Array.prototype.slice.call(document.querySelectorAll('#tagList .tag'));
  var resultCount = document.getElementById('resultCount');
  var resultNote = document.getElementById('resultNote');
  var cardGrid = document.getElementById('cardGrid');
  var emptyBox = null;
  var activeFilter = 'all';

  function normalize(str) {
    return (str || '').toLowerCase().replace(/\s+/g, '');
  }

  function applyFilter() {
    var keyword = normalize(searchInput.value);
    var shown = 0;

    cards.forEach(function (card) {
      var tags = card.getAttribute('data-tags') || '';
      var title = card.getAttribute('data-title') || '';
      var text = normalize(card.textContent);
      var haystack = normalize(tags + ' ' + title) + text;

      var matchTag = activeFilter === 'all' || tags.indexOf(activeFilter) !== -1;
      var matchKeyword = keyword === '' || haystack.indexOf(keyword) !== -1;

      if (matchTag && matchKeyword) {
        card.style.display = '';
        shown++;
      } else {
        card.style.display = 'none';
      }
    });

    resultCount.textContent = String(shown);

    if (emptyBox && emptyBox.parentNode) {
      emptyBox.parentNode.removeChild(emptyBox);
      emptyBox = null;
    }

    if (shown === 0) {
      emptyBox = document.createElement('p');
      emptyBox.className = 'empty';
      emptyBox.textContent = '没有匹配的主题。可以清空搜索词，或切换到“全部”标签再看。';
      cardGrid.appendChild(emptyBox);
      resultNote.innerHTML = '当前显示 <strong id="resultCount">0</strong> 条主题，建议换个关键词。';
      resultCount = document.getElementById('resultCount') || resultCount;
    } else {
      var label = activeFilter === 'all' ? '全部标签' : '标签「' + activeFilter + '」';
      resultNote.textContent = '当前显示 ' + shown + ' 条主题（' + label + (keyword ? '，关键词：' + searchInput.value.trim() : '') + '）。';
      resultCount = document.getElementById('resultCount') || resultCount;
      if (resultCount && resultCount.textContent !== String(shown)) {
        resultCount.textContent = String(shown);
      }
    }
  }

  tagButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tagButtons.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      activeFilter = btn.getAttribute('data-filter') || 'all';
      applyFilter();
    });
  });

  searchBtn.addEventListener('click', function () {
    applyFilter();
    if (searchInput.value.trim() === '' && activeFilter !== 'all') {
      showToast('已按标签筛选，输入关键词可进一步缩小范围');
    }
  });

  searchInput.addEventListener('input', applyFilter);
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyFilter();
    }
  });

  /* ---------- 点赞 / 收藏 ---------- */
  document.querySelectorAll('.like-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var numEl = btn.querySelector('.like-num');
      var base = parseInt(numEl.getAttribute('data-base') || numEl.textContent, 10);
      numEl.setAttribute('data-base', String(base));
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      if (pressed) {
        btn.setAttribute('aria-pressed', 'false');
        btn.classList.remove('liked');
        numEl.textContent = String(base);
      } else {
        btn.setAttribute('aria-pressed', 'true');
        btn.classList.add('liked');
        numEl.textContent = String(base + 1);
      }
    });
  });

  document.querySelectorAll('.fav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      if (pressed) {
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = '收藏';
      } else {
        btn.setAttribute('aria-pressed', 'true');
        btn.textContent = '已收藏';
      }
    });
  });

  /* ---------- FAQ 折叠 ---------- */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = btn.nextElementSibling;
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      panel.classList.toggle('open', !expanded);
    });
  });

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById('copyLink');

  copyBtn.addEventListener('click', function () {
    var url = window.location.href;
    var done = function () {
      showToast('页面链接已复制');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(function () {
        fallbackCopy(url, done);
      });
    } else {
      fallbackCopy(url, done);
    }
  });

  function fallbackCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      cb();
    } catch (err) {
      showToast('复制失败，请手动复制地址栏链接');
    }
    document.body.removeChild(ta);
  }

  /* ---------- 回到顶部 ---------- */
  var backTop = document.getElementById('backTop');

  function toggleBackTop() {
    if (window.scrollY > 480) {
      backTop.classList.remove('hidden');
    } else {
      backTop.classList.add('hidden');
    }
  }

  backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', toggleBackTop, { passive: true });
  toggleBackTop();

  /* ---------- 初始筛选 ---------- */
  applyFilter();
})();
