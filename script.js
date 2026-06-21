/* =========================================
   Bangladesh Cultural Portal — script.js
   Multi-file version: shared across all pages
   ========================================= */
'use strict';

// =============================================
// LANGUAGE DATA
// =============================================
const LANG_DATA = {
  gallery: {
    captions: {
      en: [
        'Sunset over the Padma River','Rickshaws in Old Dhaka',
        'Tea gardens of Srimangal','Sundarbans mangrove waterway',
        "Cox's Bazar at golden hour",'Jamdani saree weaving',
        'Sajek Valley cloud sea','Hilsa fish in Dhaka market',
        'Boats on the Buriganga River','Victory Monument, Dhaka',
        'Ratargul Swamp Forest','Lalbagh Fort courtyard',
        'Hakaluki Haor wetlands','Traditional Nakshi Kantha',
        'Bangladesh tribal village','Sixty Dome Mosque, Bagerhat',
      ],
      zh: [
        '帕德玛河上的日落','老达卡的人力车',
        '斯里蒙加尔的茶园','孙达班红树林水道',
        '黄金时刻的科克斯巴扎尔','贾姆达尼纱丽织造',
        '萨杰克山谷云海','达卡市场的伊力沙鱼',
        '布里冈加河上的船只','达卡胜利纪念碑',
        '拉塔尔古尔沼泽森林','拉尔巴格堡庭院',
        '哈卡卢基哈尔湿地','传统纳克什坎塔',
        '孟加拉国部落村庄','巴赫尔哈特六十穹顶清真寺',
      ],
    },
  },
  alerts: {
    history: {
      en: [
        'Lalbagh Fort contains the tomb of Pari Bibi — the beloved daughter of the Mughal governor!',
        'Somapura once had 177 cells for monks and attracted scholars from across Asia!',
        'The mosque actually has 81 domes, not 60 — it was named after the 60 stone pillars!',
        'Mahasthangarh has an ancient Brahmi inscription — the oldest in Bangladesh!',
      ],
      zh: [
        '拉尔巴格堡内有帕里比比的陵墓——莫卧儿总督的爱女！',
        '索马普拉曾有177个僧侣细胞，吸引了来自整个亚洲的学者！',
        '这座清真寺实际上有81个圆顶，而不是60个——它以60根石柱命名！',
        '马哈斯坦加尔有一块婆罗米文古代铭文——孟加拉国最古老的！',
      ],
    },
  },
};

// =============================================
// STATE
// =============================================
let currentLang = localStorage.getItem('bd_lang') || 'zh';
let carouselIndex = 0;
let lightboxIndex = 0;
let likedCards = {};
let floodCount = 0;

// Derive current page from filename
const PAGE_MAP = {
  'index.html': 'home', 'home.html': 'home',
  'divisions.html': 'divisions', 'nature.html': 'nature',
  'festivals.html': 'festivals', 'cuisine.html': 'cuisine',
  'icons.html': 'icons', 'art.html': 'art',
  'history.html': 'history', 'rivers.html': 'rivers',
  'travel.html': 'travel', 'gallery.html': 'gallery',
  'contact.html': 'contact',
};
const currentFile = window.location.pathname.split('/').pop() || 'index.html';
const currentPage = PAGE_MAP[currentFile] || 'home';

// =============================================
// INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  applyLanguage(currentLang);
  setupLangToggle();
  setupMobileNav();
  highlightNav();
  setupScrollReveal();
  setupBackToTop();
  enableLazyLoading();
  setupThemeToggle();
  setupDidYouKnow();

  // Page-specific inits
  if (currentPage === 'home')      { setupStats(); animateStats(); }
  if (currentPage === 'nature')    setupLikeBtns();
  if (currentPage === 'cuisine')   setupTabs();
  if (currentPage === 'icons')     setupModals();
  if (currentPage === 'art')       setupCarousel();
  if (currentPage === 'history')   setupHistoryBtns();
  if (currentPage === 'rivers')    setupFloodCounter();
  if (currentPage === 'travel')    { setupAccordion(); setupChecklist(); }
  if (currentPage === 'gallery')   { setupGallery(); setupLightbox(); }
  if (currentPage === 'contact')   setupContactForm();
});

// =============================================
// LANGUAGE
// =============================================
function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('bd_lang', lang);
  document.documentElement.lang = lang === 'zh' ? 'zh' : 'en';
  document.body.classList.toggle('lang-en', lang === 'en');

  document.querySelectorAll('[data-en]').forEach(el => {
    const text = el.getAttribute(`data-${lang}`);
    if (text !== null) el.innerHTML = text;
  });

  const titleEl = document.querySelector('title');
  if (titleEl) {
    const t = titleEl.getAttribute(`data-${lang}`);
    if (t) titleEl.textContent = t;
  }

  document.querySelectorAll('[data-ph-en]').forEach(el => {
    el.placeholder = el.getAttribute(`data-ph-${lang}`) || '';
  });

  const label = document.getElementById('langLabel');
  if (label) label.textContent = lang === 'zh' ? 'EN' : '中文';

  setupTooltips();
}

function setupLangToggle() {
  const btn = document.getElementById('langBtn');
  if (btn) btn.addEventListener('click', () => applyLanguage(currentLang === 'zh' ? 'en' : 'zh'));
}

// =============================================
// NAV
// =============================================
function setupMobileNav() {
  const toggle = document.getElementById('navToggle');
  const links  = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }
}

function highlightNav() {
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-page') === currentPage);
  });
}

// =============================================
// CAROUSEL (art.html)
// =============================================
function setupCarousel() {
  const track = document.getElementById('carouselTrack');
  if (!track) return;
  const slides = track.querySelectorAll('.carousel-slide');
  const dotsContainer = document.getElementById('carouselDots');

  slides.forEach((_, i) => {
    const dot = document.createElement('span');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => { carouselIndex = i; updateCarousel(slides, dotsContainer); });
    dotsContainer.appendChild(dot);
  });

  document.getElementById('prevBtn').addEventListener('click', () => {
    carouselIndex = (carouselIndex - 1 + slides.length) % slides.length;
    updateCarousel(slides, dotsContainer);
  });
  document.getElementById('nextBtn').addEventListener('click', () => {
    carouselIndex = (carouselIndex + 1) % slides.length;
    updateCarousel(slides, dotsContainer);
  });

  setInterval(() => {
    carouselIndex = (carouselIndex + 1) % slides.length;
    updateCarousel(slides, dotsContainer);
  }, 5000);
}

function updateCarousel(slides, dotsContainer) {
  document.getElementById('carouselTrack').style.transform = `translateX(-${carouselIndex * 100}%)`;
  dotsContainer.querySelectorAll('span').forEach((d, i) => d.classList.toggle('active', i === carouselIndex));
}

// =============================================
// TABS (cuisine.html)
// =============================================
function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-content').forEach(tc => {
        tc.classList.toggle('active', tc.id === `tab-${tab}`);
      });
      setupTooltips();
    });
  });
  setupTooltips();
}

function setupTooltips() {
  document.querySelectorAll('.tooltip').forEach(t => t.remove());
  document.querySelectorAll('.dish-card').forEach(card => {
    const tip = document.createElement('div');
    tip.classList.add('tooltip');
    tip.textContent = card.getAttribute(`data-tip-${currentLang}`) || '';
    card.appendChild(tip);
  });
}

// =============================================
// LIKE BUTTONS (nature.html)
// =============================================
function setupLikeBtns() {
  document.querySelectorAll('.like-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      likedCards[id] = (likedCards[id] || 0) + 1;
      btn.querySelector('.like-count').textContent = likedCards[id];
      btn.classList.add('liked');
    });
  });
}

// =============================================
// ACCORDION (travel.html)
// =============================================
function setupAccordion() {
  document.querySelectorAll('.acc-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.acc-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// =============================================
// GALLERY & LIGHTBOX (gallery.html)
// =============================================
const galleryImages = [
  'https://picsum.photos/id/700/1200/800','https://picsum.photos/id/707/1200/800',
  'https://picsum.photos/id/715/1200/800','https://picsum.photos/id/723/1200/800',
  'https://picsum.photos/id/730/1200/800','https://picsum.photos/id/737/1200/800',
  'https://picsum.photos/id/744/1200/800','https://picsum.photos/id/751/1200/800',
  'https://picsum.photos/id/758/1200/800','https://picsum.photos/id/765/1200/800',
  'https://picsum.photos/id/772/1200/800','https://picsum.photos/id/779/1200/800',
  'https://picsum.photos/id/786/1200/800','https://picsum.photos/id/793/1200/800',
  'https://picsum.photos/id/800/1200/800','https://picsum.photos/id/807/1200/800',
];

function setupGallery() {
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      lightboxIndex = parseInt(item.getAttribute('data-index'));
      openLightbox(lightboxIndex);
    });
  });
}

function setupLightbox() {
  const overlay = document.getElementById('lightboxOverlay');
  if (!overlay) return;

  overlay.querySelector('.lightbox-close').addEventListener('click', () => overlay.classList.remove('open'));
  overlay.querySelector('.lightbox-prev').addEventListener('click', () => {
    lightboxIndex = (lightboxIndex - 1 + galleryImages.length) % galleryImages.length;
    openLightbox(lightboxIndex);
  });
  overlay.querySelector('.lightbox-next').addEventListener('click', () => {
    lightboxIndex = (lightboxIndex + 1) % galleryImages.length;
    openLightbox(lightboxIndex);
  });
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
  document.addEventListener('keydown', e => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'ArrowLeft')  { lightboxIndex = (lightboxIndex - 1 + galleryImages.length) % galleryImages.length; openLightbox(lightboxIndex); }
    if (e.key === 'ArrowRight') { lightboxIndex = (lightboxIndex + 1) % galleryImages.length; openLightbox(lightboxIndex); }
    if (e.key === 'Escape')      overlay.classList.remove('open');
  });
}

function openLightbox(index) {
  const overlay = document.getElementById('lightboxOverlay');
  document.getElementById('lightboxImg').src = galleryImages[index];
  const captions = LANG_DATA.gallery.captions[currentLang];
  document.getElementById('lightboxCaption').textContent = `${index + 1}/16 — ${captions[index]}`;
  overlay.classList.add('open');
}

// =============================================
// MODALS (icons.html)
// =============================================
function setupModals() {
  document.querySelectorAll('.icon-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-modal-id');
      document.getElementById(id).classList.add('open');
    });
  });
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.modal-overlay').classList.remove('open'));
  });
  document.querySelectorAll('.modal-overlay').forEach(o => {
    o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); });
  });
}

// =============================================
// CONTACT FORM (contact.html)
// =============================================
function setupContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (validateForm()) {
      form.style.display = 'none';
      document.getElementById('formSuccess').style.display = 'flex';
      form.reset();
      setTimeout(() => {
        document.getElementById('formSuccess').style.display = 'none';
        form.style.display = 'block';
      }, 5000);
    }
  });
}

function validateForm() {
  const name  = document.getElementById('cName');
  const email = document.getElementById('cEmail');
  const msg   = document.getElementById('cMsg');
  const errName  = currentLang === 'zh' ? '请输入您的姓名。' : 'Please enter your name.';
  const errEmail = currentLang === 'zh' ? '请输入有效的电子邮件地址。' : 'Please enter a valid email address.';
  const errMsg   = currentLang === 'zh' ? '请输入您的留言。' : 'Please write your message.';
  let valid = true;
  document.getElementById('nameErr').textContent  = name.value.trim()  === '' ? (valid = false, errName)  : '';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.getElementById('emailErr').textContent = !re.test(email.value.trim()) ? (valid = false, errEmail) : '';
  document.getElementById('msgErr').textContent   = msg.value.trim()   === '' ? (valid = false, errMsg)   : '';
  return valid;
}

// =============================================
// FLOOD COUNTER (rivers.html)
// =============================================
function setupFloodCounter() {
  const btn = document.getElementById('floodBtn');
  const counter = document.getElementById('floodCount');
  if (!btn) return;
  btn.addEventListener('click', () => {
    floodCount++;
    counter.textContent = floodCount;
  });
}

// =============================================
// CHECKLIST (travel.html)
// =============================================
function setupChecklist() {
  const checkboxes = document.querySelectorAll('#travelChecklist input[type="checkbox"]');
  checkboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      const all = [...checkboxes].every(c => c.checked);
      const msg = document.getElementById('checklistMsg');
      if (msg) msg.style.display = all ? 'flex' : 'none';
    });
  });
}

// =============================================
// HISTORY BUTTONS (history.html)
// =============================================
function setupHistoryBtns() {
  document.querySelectorAll('.read-more-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      alert(LANG_DATA.alerts.history[currentLang][i] || '');
    });
  });
}

// =============================================
// STATS (home / index.html)
// =============================================
function setupStats() { /* triggered on page load */ }

function animateStats() {
  document.querySelectorAll('.stat-number').forEach(el => {
    const target = parseInt(el.getAttribute('data-target'));
    let current = 0;
    const step = Math.ceil(target / 60);
    const iv = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString();
      if (current >= target) clearInterval(iv);
    }, 25);
  });
}

// =============================================
// SCROLL REVEAL
// =============================================
function setupScrollReveal() {
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    }),
    { threshold: 0.1 }
  );
  document.querySelectorAll(
    '.feature-card,.division-card,.wonder-card,.timeline-item,.dish-card,' +
    '.icon-card,.history-item,.gallery-item,.team-card,.acc-item'
  ).forEach(el => { el.classList.add('reveal'); observer.observe(el); });
}

// =============================================
// BACK TO TOP BUTTON
// =============================================
function setupBackToTop() {
  // Prevent duplicate buttons
  if (document.getElementById('backToTop')) return;

  const btn = document.createElement('button');
  btn.id = 'backToTop';
  btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  btn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(btn);

  // Show/hide on scroll
  window.addEventListener('scroll', function() {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  // Click to scroll up
  btn.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


// =============================================
// LAZY LOAD ALL IMAGES
// =============================================
function enableLazyLoading() {
  document.querySelectorAll('img').forEach(img => {
    // Skip if already has loading attribute (e.g., if you set it manually later)
    if (!img.hasAttribute('loading')) {
      img.setAttribute('loading', 'lazy');
    }
  });
}

// =============================================
// DARK / LIGHT THEME TOGGLE
// =============================================
function setupThemeToggle() {
  const btn = document.getElementById('themeBtn');
  if (!btn) return;

  // Check saved preference
  const savedTheme = localStorage.getItem('bd_theme') || 'light';
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark-mode');
    btn.innerHTML = '<i class="fas fa-sun"></i>';
  }

  btn.addEventListener('click', () => {
    const html = document.documentElement;
    html.classList.toggle('dark-mode');
    const isDark = html.classList.contains('dark-mode');
    localStorage.setItem('bd_theme', isDark ? 'dark' : 'light');
    btn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  });
}


// =============================================
// DID YOU KNOW? – ROTATING FACTS
// =============================================
const dykFacts = {
  en: [
    'Bangladesh has over 700 rivers flowing through its land.',
    'Cox\'s Bazar is the longest natural sea beach in the world – 120 km!',
    'The Sundarbans is the largest mangrove forest on Earth.',
    'Bengali is the 7th most spoken language in the world.',
    'The Royal Bengal Tiger is the national animal of Bangladesh.',
    'Bangladesh is home to the largest delta on the planet.',
    'The country produces over 2 million tons of mangoes each year.',
    'Srimangal is known as the "Tea Capital" of Bangladesh.',
    'Pohela Boishakh is celebrated on 14 April as the Bengali New Year.',
    'The Padma River is one of the major distributaries of the Ganges.',
  ],
  zh: [
    '孟加拉国有超过700条河流流经其土地。',
    '科克斯巴扎尔是世界上最长的天然海滩——长达120公里！',
    '孙达班是地球上最大的红树林。',
    '孟加拉语是世界第七大语言。',
    '皇家孟加拉虎是孟加拉国的国兽。',
    '孟加拉国拥有地球上最大的三角洲。',
    '该国每年生产超过200万吨芒果。',
    '斯里蒙加尔被称为孟加拉国的"茶叶之都"。',
    '4月14日是孟加拉新年，称为"波赫拉·博沙克"。',
    '帕德玛河是恒河的主要支流之一。',
  ]
};

let factIndex = 0;
let factTimer = null;

function setupDidYouKnow() {
  const factEl = document.getElementById('dykFact');
  if (!factEl) return;

  // Initial fact (respect current language)
  updateFact(factEl);

  // Rotate every 6 seconds
  factTimer = setInterval(() => {
    factEl.classList.add('fade');
    setTimeout(() => {
      factIndex = (factIndex + 1) % dykFacts.en.length;
      updateFact(factEl);
      factEl.classList.remove('fade');
    }, 400);
  }, 6000);

  // Update fact when language changes (listen for custom event)
  document.addEventListener('langChanged', () => {
    updateFact(factEl);
  });
}

function updateFact(factEl) {
  const lang = currentLang || 'zh';
  const facts = dykFacts[lang] || dykFacts.zh;
  const fact = facts[factIndex] || facts[0];
  factEl.textContent = fact;
}