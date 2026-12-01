  const TOTAL_PHOTOS = 54;
  const photos = Array.from({ length: TOTAL_PHOTOS }, (_, i) => {
    return {
      thumb: `./assets/collection/preview/preview-${i + 1}.webp`,
      full:  `./assets/collection/${i + 1}.jpg`,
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
    const GAP = 8, SPEED = 0.4;
    const rows = [...document.querySelectorAll('.marquee')];
    const state = rows.map(row => {
      const track = row.querySelector('.marquee-track');
      const originals = [...track.querySelectorAll('img')];
      originals.forEach(img => track.appendChild(img.cloneNode(true)));
      const dir = row.dataset.dir === 'right' ? 1 : -1;
      let offset = 0, half = 0;
      function layout(){
        const card = (row.clientWidth - 3 * GAP) / 3;
        track.querySelectorAll('img').forEach(i => i.style.width = card + 'px');
        half = track.scrollWidth / 2;
      }
      function step(){
        offset += dir * SPEED;
        if (half > 0){
          if (offset <= -half) offset += half;
          if (offset >= 0)     offset -= half;
        }
        track.style.transform = `translateX(${offset}px)`;
        requestAnimationFrame(step);
      }
      layout();
      requestAnimationFrame(step);
      return layout;
    });
    function layoutAll(){ state.forEach(layout => layout()); }
    window.addEventListener('resize', layoutAll);
    window.addEventListener('load', layoutAll);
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
  let currentIndex = 0;
  let currentList = [];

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
  }
  function updateLightbox(){
    lightboxImg.src = currentList[currentIndex].full;
    lightboxImg.alt = currentList[currentIndex].alt;
    lightboxCounter.textContent = `${currentIndex + 1} / ${currentList.length}`;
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