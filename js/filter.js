// Фильтр по профилю и укладка плиток на главной.
// Ссылка вида index.html?type=events сразу открывает нужный профиль.
// На телефоне ещё и включает цвет у плиток, до которых долистали.
(function () {
  var grid = document.querySelector(".grid");
  var buttons = Array.from(document.querySelectorAll(".filter button"));
  var tiles = Array.from(document.querySelectorAll(".tile"));
  var status = document.querySelector("#filter-status");
  var lang = document.querySelector(".lang");
  var langHref = lang.getAttribute("href");
  var touch = matchMedia("(hover: none)");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");

  // Каждая плитка встаёт под самую короткую колонку: так фото идут со сдвигом
  function pack() {
    grid.classList.remove("is-packed");
    var gap = parseFloat(getComputedStyle(grid).rowGap);
    grid.classList.add("is-packed");
    tiles.forEach(function (tile) {
      if (!tile.hidden) tile.style.gridRowEnd = "span " + Math.ceil(tile.offsetHeight + gap);
    });
  }

  // Линия цвета идёт сверху вниз вместе с прокруткой, поэтому доходит до каждой плитки
  function light() {
    var room = document.documentElement.scrollHeight - innerHeight;
    var line = innerHeight * (room > 0 ? 0.2 + 0.6 * Math.min(1, Math.max(0, scrollY / room)) : 0.4);
    tiles.forEach(function (tile) {
      var box = tile.getBoundingClientRect();
      tile.classList.toggle("is-lit", touch.matches && !tile.hidden && box.top <= line && box.bottom >= line);
    });
  }

  function show(type) {
    var count = 0;
    tiles.forEach(function (tile) {
      tile.hidden = type !== "all" && !tile.dataset.type.split(" ").includes(type);
      if (!tile.hidden) count += 1;
    });
    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === type));
    });
    status.textContent = (document.documentElement.lang === "en" ? "Projects shown: " : "Показано проектов: ") + count;
    lang.setAttribute("href", type === "all" ? langHref : langHref + "?type=" + type);
    pack();
    light();
  }

  function choose(type) {
    // Некоторые браузеры запрещают менять адрес у файла, открытого с компьютера
    try {
      history.replaceState(null, "", type === "all" ? location.pathname : "?type=" + type);
    } catch (error) {}

    // Проекты переключаются сразу, а анимация только показывает, откуда плитка приехала
    var before = tiles.map(function (tile) { return tile.hidden ? null : tile.getBoundingClientRect(); });
    tiles.forEach(function (tile) {
      tile.getAnimations().forEach(function (animation) { animation.cancel(); });
    });
    show(type);
    scrollTo(0, 0);
    if (calm.matches) return;
    tiles.forEach(function (tile, index) {
      if (tile.hidden) return;
      var from = before[index];
      var to = tile.getBoundingClientRect();
      var start = from
        ? { transform: "translate(" + (from.left - to.left) + "px, " + (from.top - to.top) + "px)" }
        : { opacity: 0 };
      tile.animate([start, {}], { duration: 450, easing: "cubic-bezier(.2, .7, .2, 1)" });
    });
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () { choose(button.dataset.filter); });
  });

  var start = new URLSearchParams(location.search).get("type");
  show(buttons.some(function (button) { return button.dataset.filter === start; }) ? start : "all");

  var waiting = false;
  addEventListener("scroll", function () {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(function () { waiting = false; light(); });
  }, { passive: true });

  // Размер плиток меняется вместе с окном и после загрузки шрифта
  var resize = new ResizeObserver(function () { pack(); light(); });
  tiles.forEach(function (tile) { resize.observe(tile); });
})();
