(function () {
  ['cards', 'completionPhotos'].forEach(function (containerId) {
  var COLS = 3;
  var COOLDOWN = 1040;
  var cards = document.getElementById(containerId);
  if (!cards) return;
  var itemSelector = containerId === 'cards' ? '.card' : '.completionPhoto';

  var active = 0;
  var lockedUntil = 0;

  var dots = document.createElement('div');
  dots.id = containerId === 'cards' ? 'cardDots' : 'completionDots';
  cards.parentNode.appendChild(dots);

  function pageCount() {
    return Math.max(1, Math.ceil(cards.querySelectorAll(itemSelector).length / COLS));
  }

  function render() {
    active = Math.max(0, Math.min(pageCount() - 1, active));
    var list = cards.querySelectorAll(itemSelector);
    for (var i = 0; i < list.length; i++) {
      var visible = Math.floor(i / COLS) === active;
      list[i].classList.toggle('offrow', !visible);
      if (visible) {
        list[i].querySelectorAll('img[data-src]').forEach(function (image) {
          image.src = image.dataset.src;
          delete image.dataset.src;
        });
      }
    }
    renderDots();
  }

  function renderDots() {
    var pages = pageCount();
    if (dots.children.length !== pages) {
      dots.textContent = '';
      for (var p = 0; p < pages; p++) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'cardDot';
        dot.setAttribute('aria-label', 'Page ' + (p + 1));
        dot.dataset.page = p;
        dots.appendChild(dot);
      }
    }
    dots.hidden = pages < 2;
    for (var d = 0; d < dots.children.length; d++) {
      dots.children[d].classList.toggle('active', d === active);
      dots.children[d].setAttribute('aria-current', d === active ? 'page' : 'false');
    }
  }

  function goTo(next) {
    if (performance.now() < lockedUntil) return;
    next = Math.max(0, Math.min(pageCount() - 1, next));
    if (next === active) return;
    active = next;
    render();
    lockedUntil = performance.now() + COOLDOWN;
  }

  function go(direction) { goTo(active + direction); }

  dots.addEventListener('click', function (e) {
    var dot = e.target.closest('.cardDot');
    if (dot) goTo(Number(dot.dataset.page));
  });

  new MutationObserver(function () {
    active = 0;
    lockedUntil = 0;
    render();
  }).observe(cards, { childList: true });
  render();

  cards.addEventListener('restore-page', function (event) {
    active = Number.isInteger(event.detail) ? event.detail : 0;
    lockedUntil = 0;
    render();
  });

  cards.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (Math.abs(e.deltaY) < 4) return;
    go(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  var touchY = null;
  cards.addEventListener('touchstart', function (e) {
    touchY = e.touches[0].clientY;
  }, { passive: true });
  cards.addEventListener('touchend', function (e) {
    if (touchY === null) return;
    var dy = touchY - e.changedTouches[0].clientY;
    touchY = null;
    if (Math.abs(dy) > 40) go(dy > 0 ? 1 : -1);
  }, { passive: true });
  });
})();
