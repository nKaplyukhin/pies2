  const TOTAL_PHOTOS = 61;
  const photos = Array.from({ length: TOTAL_PHOTOS }, (_, i) => {
    return {
      thumb: `./assets/collection/preview/preview-${i + 1}.webp`,
      full:  `./assets/collection/${i + 1}.webp`,
      alt:   `Свадебный торт — фото ${i + 1} из коллекции работ, Красноярск`
    };
  });

  // Фото начинок для раздела «Дегустация» (кнопка «Фото начинок»)
  const TOTAL_FILLING_PHOTOS = 13;
  const fillingPhotos = Array.from({ length: TOTAL_FILLING_PHOTOS }, (_, i) => {
    return {
      thumb: `./assets/degu/collection/preview/pre-fillings-${i + 1}.webp`,
      full:  `./assets/degu/collection/fillings-${i + 1}.webp`,
      alt:   `Начинка для свадебного торта — фото ${i + 1}`
    };
  });

  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  function setMenuOpen(isOpen){
    menu.classList.toggle('open', isOpen);
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    menu.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) menu.removeAttribute('inert');
    else menu.setAttribute('inert', '');
    if (isOpen) menu.scrollTop = 0;
    syncBodyLock();
  }
  burger.addEventListener('click', () => setMenuOpen(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(link =>
    link.addEventListener('click', () => setMenuOpen(false))
  );

  (function(){
    // Портфолио: все ряды бегут с одной скоростью.
    const GAP = 8;      // должно совпадать с margin-right у .marquee-track img
    const SPEED = 24;   // px/сек, одинаковая для всех рядов; направление на скорость не влияет
    const DEFAULT_COUNT = 3;
    const rows = [...document.querySelectorAll('.marquee')];

    const items = rows.map(row => {
      const track = row.querySelector('.marquee-track');
      const originals = [...track.querySelectorAll('img')];
      originals.forEach(img => track.appendChild(img.cloneNode(true))); // клонируем один раз для бесшовного цикла
      return {
        row,
        track,
        dir: row.dataset.dir === 'right' ? 1 : -1, // только направление отличается, не скорость
        offset: 0,
        half: 0
      };
    });

    function visibleCount(row){
      // количество карточек в ряду задаётся в CSS через --marquee-count (адаптив)
      const count = parseInt(getComputedStyle(row).getPropertyValue('--marquee-count'), 10);
      return count > 0 ? count : DEFAULT_COUNT;
    }

    function layout(item){
      const count = visibleCount(item.row);
      const card = (item.row.clientWidth - count * GAP) / count;
      item.track.querySelectorAll('img').forEach(i => i.style.width = card + 'px');
      item.half = item.track.scrollWidth / 2;
      wrap(item);
    }

    // держим смещение в диапазоне [-half, 0), чтобы не ронять контент на шве цикла
    function wrap(item){
      const half = item.half;
      if (half <= 0) return;
      while (item.offset <= -half) item.offset += half;
      while (item.offset > 0)      item.offset -= half;
    }

    // единый общий цикл анимации на все ряды + время кадра (dt),
    // поэтому скорость одинаковая у всех фоток и не зависит от частоты обновления экрана
    let lastTime = null;
    function frame(now){
      const dt = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const shift = SPEED * dt;
      items.forEach(item => {
        item.offset += item.dir * shift;
        wrap(item);
        item.track.style.transform = `translateX(${item.offset}px)`;
      });
      requestAnimationFrame(frame);
    }

    items.forEach(layout);
    requestAnimationFrame(frame);

    function layoutAll(){ items.forEach(layout); }
    window.addEventListener('resize', layoutAll);
    window.addEventListener('load', layoutAll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutAll);
  })();

  // Аккордеоны: открытый блок после анимации получает max-height: none,
  // чтобы длинный текст не обрезался при повороте телефона или смене ширины окна.
  function expandPanel(panel, isStillOpen){
    if (panel._expandEnd){
      panel.removeEventListener('transitionend', panel._expandEnd);
      panel._expandEnd = null;
    }
    panel.style.maxHeight = panel.scrollHeight + 'px';

    const finish = () => {
      if (panel._expandEnd === onEnd) panel._expandEnd = null;
      if (isStillOpen()) panel.style.maxHeight = 'none';
    };
    if (getComputedStyle(panel).transitionDuration === '0s'){
      finish();
      return;
    }
    function onEnd(event){
      if (event.propertyName !== 'max-height') return;
      panel.removeEventListener('transitionend', onEnd);
      finish();
    }
    panel._expandEnd = onEnd;
    panel.addEventListener('transitionend', onEnd);
  }

  function collapsePanel(panel){
    if (panel.style.maxHeight === 'none'){
      // из max-height: none переход не запустится — сначала фиксируем высоту
      panel.style.maxHeight = panel.scrollHeight + 'px';
      void panel.offsetHeight;
    }
    panel.style.maxHeight = '0';
  }

  document.querySelectorAll('.filling__head, .info__head').forEach(head => {
    head.addEventListener('click', () => {
      const item = head.closest('.filling, .info-item');
      const icon = head.querySelector('.filling__icon, .info__icon');
      const body = item.querySelector('.filling__body, .info__body');
      const isOpen = !item.classList.contains('open');

      item.classList.toggle('open', isOpen);
      head.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) expandPanel(body, () => item.classList.contains('open'));
      else collapsePanel(body);

      clearTimeout(icon._minusTimer);
      cancelAnimationFrame(icon._minusRaf);
      icon.removeEventListener('transitionend', icon._minusOnEnd);

      if (!isOpen){
        icon.textContent = '+';
        return;
      }

      // «−» ставим, как только «+» первый раз докрутится до 180°
      const showMinus = () => {
        clearTimeout(icon._minusTimer);
        cancelAnimationFrame(icon._minusRaf);
        icon.removeEventListener('transitionend', icon._minusOnEnd);
        if (item.classList.contains('open')) icon.textContent = '−';
      };
      if (getComputedStyle(icon).transitionDuration === '0s'){
        showMinus();
        return;
      }
      const spin = () => {
        if (!item.classList.contains('open')) return;
        const value = getComputedStyle(icon).transform;
        if (value && value !== 'none'){
          const m = new DOMMatrixReadOnly(value);
          let deg = Math.atan2(m.b, m.a) * 180 / Math.PI;
          if (deg < -90) deg += 360; // не раскручиваем угол обратно в минус
          if (deg >= 180){
            showMinus();
            return;
          }
        }
        icon._minusRaf = requestAnimationFrame(spin);
      };
      icon._minusRaf = requestAnimationFrame(spin);
      // страховки, если rAF/transitionend не сработают
      icon._minusOnEnd = (e) => {
        if (e.propertyName === 'transform') showMinus();
      };
      icon.addEventListener('transitionend', icon._minusOnEnd);
      icon._minusTimer = setTimeout(showMinus, 700);
    });
  });

  document.querySelectorAll('.contact-card').forEach(card => {
    const toggle = card.querySelector('.contact-card__toggle');
    const messengers = card.querySelector('.contact-card__messengers');
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return; // не перехватываем клики по телефону и мессенджерам
      const isOpen = !card.classList.contains('open');
      card.classList.toggle('open', isOpen);
      if (messengers){
        if (isOpen) expandPanel(messengers, () => card.classList.contains('open'));
        else collapsePanel(messengers);
      }
      if (toggle){
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Скрыть мессенджеры' : 'Показать мессенджеры');
      }
    });
  });

  (function(){
    const mainImg = document.getElementById('deguMain');
    const thumbs = document.querySelectorAll('.degu__thumb');
    let swapTimer = null;
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-pressed', 'false');
        });
        thumb.classList.add('active');
        thumb.setAttribute('aria-pressed', 'true');
        mainImg.style.opacity = '0';
        clearTimeout(swapTimer); // при быстрых нажатиях показываем только последнее фото
        swapTimer = setTimeout(() => {
          mainImg.src = thumb.dataset.src;
          mainImg.style.opacity = '1';
        }, 300);
      });
    });
  })();

  (function(){
    const header = document.getElementById('siteHeader');
    function syncHeaderHeight(){
      document.documentElement.style.setProperty(
        '--header-h', Math.ceil(header.getBoundingClientRect().height) + 'px'
      );
    }
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
    window.addEventListener('load', syncHeaderHeight);
    if (document.fonts) document.fonts.ready.then(syncHeaderHeight);
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 10);
    });
  })();

  // Прогресс прочтения страницы: тонкая полоска сверху
  (function(){
    const bar = document.getElementById('scrollProgressBar');
    if (!bar) return;
    let rafId = null;

    function update(){
      rafId = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const raw = max > 0 ? window.scrollY / max : 0;
      const progress = Math.min(1, Math.max(0, raw));
      bar.style.transform = 'scaleX(' + progress + ')';
    }

    function schedule(){
      if (rafId === null) rafId = requestAnimationFrame(update);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', update);
    if (document.fonts) document.fonts.ready.then(update);
    update();
  })();

  // Телефоны: анимации «Почему мы» и «Услуги» включаются нажатием
  // (на тач-экранах :hover не работает, поэтому подсвечиваем классом)
  (function(){
    const TARGETS = '.why__item, .services__item';
    const ACTIVE = '.why__item.is-active, .services__item.is-active';
    const usePointer = 'PointerEvent' in window;

    function isTouch(){
      return window.matchMedia('(hover: none)').matches;
    }

    function clearAll(except){
      document.querySelectorAll(ACTIVE).forEach(el => {
        if (el !== except) el.classList.remove('is-active');
      });
    }

    function handle(target){
      const item = target && target.closest ? target.closest(TARGETS) : null;
      if (!item){
        clearAll(null);
        return;
      }
      const activate = !item.classList.contains('is-active');
      clearAll(item);
      item.classList.toggle('is-active', activate);
    }

    // pointerup срабатывает и на неинтерактивных элементах (важно для iOS)
    document.addEventListener(usePointer ? 'pointerup' : 'click', (event) => {
      if (!isTouch()) return;
      if (usePointer && event.pointerType === 'mouse') return;
      handle(event.target);
    });
  })();

  // Плавное появление секций снизу при прокрутке
  (function(){
    const sections = [...document.querySelectorAll('main section[id]')];
    if (!sections.length) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('reveal-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    const triggerLine = window.innerHeight * 0.92;
    sections.forEach(section => {
      // уже видимые при загрузке секции не прячем, чтобы не было мигания
      if (section.getBoundingClientRect().top < triggerLine){
        section.classList.add('reveal-in');
      } else {
        section.classList.add('reveal');
        observer.observe(section);
      }
    });
  })();

  // Галереи-оверлеи (коллекция работ и фото начинок): одинаковое поведение, разные наборы фото
  const galleries = [];

  function createGallery({ page, grid, openBtn, closeBtn, moreBtn, photos: list, batch = 9 }){
    const gallery = { page, photos: list, shown: 0 };

    function renderBatch(){
      const end = Math.min(gallery.shown + batch, list.length);
      for (let i = gallery.shown; i < end; i++){
        const item = document.createElement('div');
        item.className = 'insta-page__item';
        item.dataset.index = i;
        const img = document.createElement('img');
        img.src = list[i].thumb;
        img.alt = list[i].alt;
        img.loading = 'lazy';
        item.appendChild(img);
        grid.appendChild(item);
        item.addEventListener('click', () => openLightbox(list, i));
      }
      gallery.shown = end;
      if (moreBtn) moreBtn.classList.toggle('hidden', gallery.shown >= list.length);
    }

    gallery.open = function(){
      page.classList.add('open');
      page.removeAttribute('inert');
      page.setAttribute('aria-hidden', 'false');
      syncBodyLock();
      if (gallery.shown === 0) renderBatch();
      page.scrollTop = 0;
    };
    gallery.close = function(){
      page.classList.remove('open');
      page.setAttribute('inert', '');
      page.setAttribute('aria-hidden', 'true');
      syncBodyLock();
    };
    gallery.isOpen = () => page.classList.contains('open');

    openBtn.addEventListener('click', gallery.open);
    closeBtn.addEventListener('click', gallery.close);
    if (moreBtn) moreBtn.addEventListener('click', renderBatch);

    galleries.push(gallery);
    return gallery;
  }

  createGallery({
    page: document.getElementById('instaPage'),
    grid: document.getElementById('instaGrid'),
    openBtn: document.getElementById('openCollection'),
    closeBtn: document.getElementById('closeInsta'),
    moreBtn: document.getElementById('instaMore'),
    photos
  });

  createGallery({
    page: document.getElementById('fillingsPage'),
    grid: document.getElementById('fillingsGrid'),
    openBtn: document.getElementById('openFillings'),
    closeBtn: document.getElementById('closeFillings'),
    photos: fillingPhotos,
    batch: TOTAL_FILLING_PHOTOS
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxWrap = document.getElementById('lightboxWrap');
  const lightboxLoader = document.getElementById('lightboxLoader');
  let currentIndex = 0;
  let currentList = [];
  let lightboxLoadToken = 0; // защита от гонок при быстрой смене фото

  // Меню, галереи и лайтбокс могут быть открыты одновременно
  // (лайтбокс поверх галереи), поэтому снимаем блокировку прокрутки,
  // только когда закрыто всё.
  function syncBodyLock(){
    const anyOpen = menu.classList.contains('open') ||
      lightbox.classList.contains('open') ||
      galleries.some(gallery => gallery.isOpen());
    document.body.classList.toggle('no-scroll', anyOpen);
  }

  function openLightbox(list, index){
    currentList = list;
    currentIndex = index;
    updateLightbox();
    lightbox.classList.add('open');
    lightbox.removeAttribute('inert');
    lightbox.setAttribute('aria-hidden', 'false');
    syncBodyLock();
  }
  function closeLightbox(){
    lightbox.classList.remove('open');
    lightbox.setAttribute('inert', '');
    lightbox.setAttribute('aria-hidden', 'true');
    syncBodyLock();
    lightboxLoadToken++;         // отменяем незавершённые загрузки
    setLightboxLoading(false);   // прячем прелоадер
  }

  // показать/скрыть прелоадер
  function setLightboxLoading(isLoading){
    if (!lightboxLoader) return;
    lightboxLoader.classList.toggle('visible', isLoading);
    lightboxLoader.setAttribute('aria-hidden', String(!isLoading));
  }

  function updateLightbox(){
    const photo = currentList[currentIndex];
    const token = ++lightboxLoadToken;

    lightboxCounter.textContent = `${currentIndex + 1} / ${currentList.length}`;
    lightboxImg.alt = photo.alt;

    setLightboxLoading(true); // прелоадер при смене и загрузке

    // предзагружаем картинку, показываем после готовности — без мерцания
    const preload = new Image();
    preload.src = photo.full;
    preload.onload = () => {
      if (token !== lightboxLoadToken) return; // фото уже сменили
      lightboxImg.src = photo.full;            // уже в кэше
      setLightboxLoading(false);
    };
    preload.onerror = () => {
      if (token !== lightboxLoadToken) return;
      lightboxImg.src = photo.full;            // ошибка — убираем прелоадер
      setLightboxLoading(false);
    };
  }
  function goNext(){
    currentIndex = (currentIndex + 1) % currentList.length;
    updateLightbox();
  }
  function goPrev(){
    currentIndex = (currentIndex - 1 + currentList.length) % currentList.length;
    updateLightbox();
  }

  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lbNext').addEventListener('click', (e) => { e.stopPropagation(); goNext(); });
  document.getElementById('lbPrev').addEventListener('click', (e) => { e.stopPropagation(); goPrev(); });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lightboxWrap) closeLightbox();
  });

  (function(){
    let startX = 0, startY = 0, isSwiping = false;
    lightboxWrap.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isSwiping = true;
    }, {passive: true});
    lightboxWrap.addEventListener('touchend', (e) => {
      if (!isSwiping) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){
        if (dx < 0) goNext(); else goPrev();
      }
      isSwiping = false;
    });
  })();

  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('open')){
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    } else {
      const openGallery = galleries.find(gallery => gallery.isOpen());
      if (openGallery){
        if (e.key === 'Escape') openGallery.close();
      } else if (menu.classList.contains('open')){
        if (e.key === 'Escape') setMenuOpen(false);
      }
    }
  });