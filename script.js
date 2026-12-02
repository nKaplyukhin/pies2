  const TOTAL_PHOTOS = 61;
  const photos = Array.from({ length: TOTAL_PHOTOS }, (_, i) => {
    return {
      thumb: `./assets/collection/preview/preview-${i + 1}.webp`,
      full:  `./assets/collection/${i + 1}.webp`,
      alt:   `коллекция-${i + 1}`
    };
  });

  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  function setMenuOpen(isOpen){
    menu.classList.toggle('open', isOpen);
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('no-scroll', isOpen);
    if (isOpen) menu.scrollTop = 0;
  }
  burger.addEventListener('click', () => setMenuOpen(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(link =>
    link.addEventListener('click', () => setMenuOpen(false))
  );

  (function(){
    // Портфолио: все ряды бегут с одной скоростью.
    const GAP = 8;      // должно совпадать с margin-right у .marquee-track img
    const SPEED = 27;   // px/сек, одинаковая для всех рядов; направление на скорость не влияет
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

    function layout(item){
      const card = (item.row.clientWidth - 3 * GAP) / 3;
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

  document.querySelectorAll('.filling__head, .info__head').forEach(head => {
    head.addEventListener('click', () => {
      const item = head.closest('.filling, .info-item');
      const icon = head.querySelector('.filling__icon, .info__icon');
      const body = item.querySelector('.filling__body, .info__body');
      const isOpen = item.classList.toggle('open');
      head.setAttribute('aria-expanded', isOpen);
      icon.textContent = isOpen ? '−' : '+';
      body.style.maxHeight = isOpen ? body.scrollHeight + 'px' : '0';
    });
  });

  document.querySelectorAll('.contact-card__toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.contact-card').classList.toggle('open');
    });
  });

  (function(){
    const mainImg = document.getElementById('deguMain');
    const thumbs = document.querySelectorAll('.degu__thumb');
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        mainImg.style.opacity = '0';
        setTimeout(() => {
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

  (function(){
    const instaPage = document.getElementById('instaPage');
    const instaGrid = document.getElementById('instaGrid');
    const openBtn = document.getElementById('openCollection');
    const closeBtn = document.getElementById('closeInsta');
    const moreBtn = document.getElementById('instaMore');
    const BATCH = 9;
    let shown = 0;

    function renderBatch(){
      const end = Math.min(shown + BATCH, TOTAL_PHOTOS);
      for (let i = shown; i < end; i++){
        const item = document.createElement('div');
        item.className = 'insta-page__item';
        item.dataset.index = i;
        const img = document.createElement('img');
        img.src = photos[i].thumb;
        img.alt = photos[i].alt;
        img.loading = 'lazy';
        item.appendChild(img);
        instaGrid.appendChild(item);
        item.addEventListener('click', () => openLightbox(i));
      }
      shown = end;
      if (shown >= TOTAL_PHOTOS) moreBtn.classList.add('hidden');
    }

    function openPage(){
      instaPage.classList.add('open');
      document.body.classList.add('no-scroll');
      if (shown === 0) renderBatch();
      instaPage.scrollTop = 0;
    }
    function closePage(){
      instaPage.classList.remove('open');
      document.body.classList.remove('no-scroll');
    }

    openBtn.addEventListener('click', openPage);
    closeBtn.addEventListener('click', closePage);
    moreBtn.addEventListener('click', renderBatch);
  })();

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxWrap = document.getElementById('lightboxWrap');
  const lightboxLoader = document.getElementById('lightboxLoader');
  let currentIndex = 0;
  let currentList = [];
  let lightboxLoadToken = 0; // защита от гонок при быстрой смене фото

  function getVisiblePhotos(){
    return [...document.querySelectorAll('.insta-page__item')].map(item => {
      const idx = parseInt(item.dataset.index, 10);
      return photos[idx];
    });
  }

  function openLightbox(index){
    currentList = getVisiblePhotos();
    currentIndex = index;
    updateLightbox();
    lightbox.classList.add('open');
    document.body.classList.add('no-scroll');
  }
  function closeLightbox(){
    lightbox.classList.remove('open');
    document.body.classList.remove('no-scroll');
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
    } else if (document.getElementById('instaPage').classList.contains('open')){
      if (e.key === 'Escape') document.getElementById('closeInsta').click();
    } else if (menu.classList.contains('open')){
      if (e.key === 'Escape') setMenuOpen(false);
    }
  });