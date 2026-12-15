import { BRAND, ACCESSORIES, CATEGORIES, PRODUCTS, GALLERY_ITEMS } from './data.js';

// ==========================================================================
// STATE
// ==========================================================================
const CART_STORAGE_KEY = 'cambalache_art_cart_v1';

let state = {
  activeCategory: 'todos',
  searchQuery: '',
  cart: loadCart(),
  activeProduct: null,
  lightboxIndex: 0,
};

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage errors in private mode
  }
}

// ==========================================================================
// HELPERS
// ==========================================================================
function buildWhatsAppUrl(message) {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

let toastTimer = null;
function showToast(text) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2900);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==========================================================================
// CATALOG RENDERING, FILTERING & SEARCH
// ==========================================================================
function renderCategoryFilters() {
  const container = document.getElementById('categoryFilters');
  if (!container) return;

  container.innerHTML = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        class="filter-pill ${state.activeCategory === cat.id ? 'active' : ''}"
        data-category="${cat.id}"
        role="tab"
        aria-selected="${state.activeCategory === cat.id}"
      >
        ${cat.label}
      </button>
    `
  ).join('');

  container.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.category;
      renderCategoryFilters();
      renderCatalog();
    });
  });
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  return PRODUCTS.filter((product) => {
    const matchesCategory =
      state.activeCategory === 'todos' || product.category === state.activeCategory;
    if (!matchesCategory) return false;
    if (!q) return true;

    const haystack = `${product.title} ${product.categoryLabel} ${product.description} ${product.details.join(' ')} ${product.keywords}`.toLowerCase();
    return haystack.includes(q);
  });
}

function renderCatalog() {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;

  const items = getFilteredProducts();

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="catalog-empty" style="grid-column: 1 / -1;">
        <h3 style="font-size: 1.5rem; margin-bottom: 10px;">No encontramos ese filtro, ¡pero lo creamos igual!</h3>
        <p style="color: #632782; margin-bottom: 18px;">
          Hacemos cualquier personaje o idea 100% a pedido. Probá con otra búsqueda o escribinos directamente.
        </p>
        <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
          <button type="button" class="btn btn--purple btn--sm" id="resetFiltersBtn">Ver todo el catálogo</button>
          <a href="${buildWhatsAppUrl(`¡Hola Cambalache Art! Estuve buscando "${state.searchQuery}" en su web y quiero consultar si pueden hacerlo personalizado.`)}" target="_blank" rel="noopener noreferrer" class="btn btn--wa btn--sm">Consultar por WhatsApp</a>
        </div>
      </div>
    `;
    const resetBtn = document.getElementById('resetFiltersBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.activeCategory = 'todos';
        state.searchQuery = '';
        const input = document.getElementById('catalogSearch');
        if (input) input.value = '';
        updateSearchClearBtn();
        renderCategoryFilters();
        renderCatalog();
      });
    }
    return;
  }

  grid.innerHTML = items
    .map((p) => {
      const quickWaMsg = `¡Hola Cambalache Art! Quiero consultar por "${p.title}". ¿Me pasás info y presupuesto?`;
      return `
        <article class="product-card">
          <div class="product-media">
            <img src="${p.image}" alt="${escapeHtml(p.title)}" loading="lazy" />
            <div class="product-badges">
              <span class="badge-pill badge-cat">${escapeHtml(p.categoryLabel)}</span>
              <span class="badge-pill ${p.badgeStyle}">${escapeHtml(p.badge)}</span>
            </div>
          </div>

          <div class="product-body">
            <h3 class="product-title">${escapeHtml(p.title)}</h3>
            <p class="product-desc">${escapeHtml(p.description)}</p>

            <div class="product-chips">
              ${p.details.map((d) => `<span class="mini-chip">${escapeHtml(d)}</span>`).join('')}
            </div>

            <div class="product-price-row">
              <div>
                <div class="price-label">Precio</div>
                <div class="price-value">Consultar</div>
              </div>
              <div class="price-note">Varía según accesorios<br/>Demora aprox. 15 días</div>
            </div>

            <div class="product-actions">
              <button type="button" class="btn btn--purple btn--sm" data-customize="${p.id}">
                Personalizar y sumar
              </button>
              <a
                href="${buildWhatsAppUrl(quickWaMsg)}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-icon-wa"
                title="Consultar directo por WhatsApp"
                aria-label="Consultar ${escapeHtml(p.title)} por WhatsApp"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.46-8.42zM12.06 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.45 9.87-9.91 9.87z"/>
                </svg>
              </a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-customize]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = PRODUCTS.find((item) => item.id === btn.dataset.customize);
      if (product) openCustomizer(product);
    });
  });
}

function updateSearchClearBtn() {
  const clearBtn = document.getElementById('searchClearBtn');
  if (!clearBtn) return;
  clearBtn.classList.toggle('visible', state.searchQuery.length > 0);
}

// ==========================================================================
// CUSTOMIZER MODAL
// ==========================================================================
function openCustomizer(product) {
  state.activeProduct = product;
  const modal = document.getElementById('customizerModal');
  const backdrop = document.getElementById('backdrop');
  const preview = document.getElementById('customizerPreview');
  const accContainer = document.getElementById('modalAccessories');
  const charInput = document.getElementById('customCharacterInput');
  const notesInput = document.getElementById('customNotesInput');

  if (!modal || !preview || !accContainer) return;

  preview.innerHTML = `
    <img src="${product.image}" alt="${escapeHtml(product.title)}" />
    <div>
      <span class="mini-chip" style="margin-bottom: 4px; display: inline-block;">${escapeHtml(product.categoryLabel)}</span>
      <h4 style="font-size: 1.1rem; color: #2B083B;">${escapeHtml(product.title)}</h4>
      <p style="font-size: 0.82rem; color: #632782;">Precio: <strong>Consultar</strong> según accesorios</p>
    </div>
  `;

  accContainer.innerHTML = ACCESSORIES.map((acc) => {
    const checked = product.defaultAccessories.includes(acc) ? 'checked' : '';
    return `
      <label class="acc-toggle">
        <input type="checkbox" name="modalAcc" value="${escapeHtml(acc)}" ${checked} />
        <span>${escapeHtml(acc)}</span>
      </label>
    `;
  }).join('');

  if (charInput) charInput.value = '';
  if (notesInput) notesInput.value = '';

  backdrop.classList.add('open');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  setTimeout(() => charInput?.focus(), 120);
}

function closeAllOverlays() {
  const backdrop = document.getElementById('backdrop');
  const cartDrawer = document.getElementById('cartDrawer');
  const customizerModal = document.getElementById('customizerModal');
  const lightboxModal = document.getElementById('lightboxModal');

  backdrop?.classList.remove('open');
  cartDrawer?.classList.remove('open');
  cartDrawer?.setAttribute('aria-hidden', 'true');
  customizerModal?.classList.remove('open');
  customizerModal?.setAttribute('aria-hidden', 'true');
  lightboxModal?.classList.remove('open');
  lightboxModal?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function getSelectedModalAccessories() {
  return Array.from(document.querySelectorAll('#modalAccessories input:checked')).map(
    (el) => el.value
  );
}

// ==========================================================================
// CART MANAGEMENT & WHATSAPP CHECKOUT
// ==========================================================================
function addToCart({ product, character, accessories, notes }) {
  const entry = {
    uid: `${product.id}-${Date.now()}`,
    productId: product.id,
    title: product.title,
    image: product.image,
    character: character.trim(),
    accessories,
    notes: notes.trim(),
    qty: 1,
  };

  state.cart.push(entry);
  saveCart();
  renderCart();
  updateCartBadge(true);
  showToast(`✨ "${entry.character}" sumado a Tu Pedido`);
}

function updateCartBadge(animate = false) {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = String(totalQty);
  if (animate) {
    badge.classList.remove('bump');
    void badge.offsetWidth;
    badge.classList.add('bump');
  }
}

function renderCart() {
  const container = document.getElementById('cartItemsContainer');
  const checkoutBtn = document.getElementById('checkoutWaBtn');
  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-state">
        <p style="font-size: 2.2rem; margin-bottom: 10px;">🎨</p>
        <h4 style="font-size: 1.25rem; margin-bottom: 8px;">Tu pedido está vacío</h4>
        <p style="font-size: 0.92rem; color: #632782; margin-bottom: 18px;">
          Elegí un modelo del catálogo, personalizá sus accesorios y sumalo acá para pedir tu presupuesto en un clic.
        </p>
        <button type="button" class="btn btn--purple btn--sm" id="exploreFromCartBtn">
          Explorar catálogo
        </button>
      </div>
    `;
    document.getElementById('exploreFromCartBtn')?.addEventListener('click', () => {
      closeAllOverlays();
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
    });
    if (checkoutBtn) checkoutBtn.disabled = true;
    return;
  }

  if (checkoutBtn) checkoutBtn.disabled = false;

  container.innerHTML = state.cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${escapeHtml(item.title)}" />
        <div class="cart-item-info">
          <div class="cart-item-title">${escapeHtml(item.title)}</div>
          <div class="cart-item-meta">
            <strong>Personaje:</strong> ${escapeHtml(item.character)}<br />
            <strong>Accesorios:</strong> ${
              item.accessories.length ? escapeHtml(item.accessories.join(', ')) : 'Sin adicionales'
            }
            ${item.notes ? `<br /><strong>Nota:</strong> ${escapeHtml(item.notes)}` : ''}
          </div>
          <div class="cart-item-controls">
            <div class="qty-control">
              <button type="button" data-qty-dec="${item.uid}" aria-label="Restar cantidad">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-inc="${item.uid}" aria-label="Sumar cantidad">+</button>
            </div>
            <span style="font-weight: 800; font-size: 0.84rem; color: #7A219E;">Consultar</span>
            <button type="button" class="remove-btn" data-remove="${item.uid}">Quitar</button>
          </div>
        </div>
      </div>
    `
    )
    .join('');

  container.querySelectorAll('[data-qty-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = state.cart.find((i) => i.uid === btn.dataset.qtyInc);
      if (target) {
        target.qty += 1;
        saveCart();
        renderCart();
        updateCartBadge();
      }
    });
  });

  container.querySelectorAll('[data-qty-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = state.cart.find((i) => i.uid === btn.dataset.qtyDec);
      if (target) {
        target.qty -= 1;
        if (target.qty <= 0) {
          state.cart = state.cart.filter((i) => i.uid !== target.uid);
        }
        saveCart();
        renderCart();
        updateCartBadge();
      }
    });
  });

  container.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cart = state.cart.filter((i) => i.uid !== btn.dataset.remove);
      saveCart();
      renderCart();
      updateCartBadge();
      showToast('Ítem quitado de Tu Pedido');
    });
  });
}

function openCartDrawer() {
  const backdrop = document.getElementById('backdrop');
  const drawer = document.getElementById('cartDrawer');
  renderCart();
  backdrop?.classList.add('open');
  drawer?.classList.add('open');
  drawer?.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function sendCartToWhatsApp() {
  if (state.cart.length === 0) return;

  const lines = [
    '¡Hola Cambalache Art! 🎨 Quiero pedir presupuesto para mi pedido personalizado:',
    '',
  ];

  state.cart.forEach((item, idx) => {
    lines.push(`*${idx + 1}. ${item.title}* (x${item.qty})`);
    lines.push(`• Personaje / Persona: ${item.character}`);
    lines.push(
      `• Accesorios: ${item.accessories.length ? item.accessories.join(', ') : 'A definir'}`
    );
    if (item.notes) lines.push(`• Detalles extra: ${item.notes}`);
    lines.push('');
  });

  lines.push('¡Te paso las fotos de referencia por acá para coordinar precio y fecha de entrega!');

  window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
}

// ==========================================================================
// GALLERY & LIGHTBOX
// ==========================================================================
function renderGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  grid.innerHTML = GALLERY_ITEMS.map(
    (item, idx) => `
      <figure class="gallery-item ${item.wide ? 'span-wide' : ''} reveal" data-gallery-idx="${idx}" tabindex="0" role="button" aria-label="Ver ${escapeHtml(item.title)} en grande">
        <img src="${item.image}" alt="${escapeHtml(item.title)} — ${escapeHtml(item.materials)}" loading="lazy" />
        <figcaption class="gallery-overlay">
          <span class="gallery-tag">${escapeHtml(item.tag)}</span>
          <div class="gallery-caption">${escapeHtml(item.title)}</div>
          <div class="gallery-sub">${escapeHtml(item.materials)}</div>
        </figcaption>
      </figure>
    `
  ).join('');

  grid.querySelectorAll('.gallery-item').forEach((card) => {
    const open = () => openLightbox(Number(card.dataset.galleryIdx));
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function updateLightboxView() {
  const item = GALLERY_ITEMS[state.lightboxIndex];
  if (!item) return;
  document.getElementById('lightboxImg').src = item.image;
  document.getElementById('lightboxImg').alt = item.title;
  document.getElementById('lightboxTag').textContent = item.tag;
  document.getElementById('lightboxTitle').textContent = item.title;
  document.getElementById('lightboxMaterials').textContent = item.materials;

  const waBtn = document.getElementById('lightboxWaBtn');
  if (waBtn) {
    waBtn.href = buildWhatsAppUrl(
      `¡Hola Cambalache Art! Vi "${item.title}" en la galería de tu web y me gustaría consultar presupuesto para hacer uno parecido.`
    );
  }
}

function openLightbox(index) {
  state.lightboxIndex = index;
  updateLightboxView();
  document.getElementById('backdrop')?.classList.add('open');
  const modal = document.getElementById('lightboxModal');
  modal?.classList.add('open');
  modal?.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

// ==========================================================================
// QUOTE FORM
// ==========================================================================
function renderFormAccessories() {
  const container = document.getElementById('formAccessories');
  if (!container) return;

  container.innerHTML = ACCESSORIES.map(
    (acc, idx) => `
      <label class="acc-toggle">
        <input type="checkbox" name="quoteAcc" value="${escapeHtml(acc)}" ${idx === ACCESSORIES.length - 1 ? 'checked' : ''} />
        <span>${escapeHtml(acc)}</span>
      </label>
    `
  ).join('');
}

function initQuoteForm() {
  const form = document.getElementById('quoteForm');
  const feedback = document.getElementById('formFeedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const city = document.getElementById('clientCity').value.trim();
    const character = document.getElementById('characterIdea').value.trim();
    const pieceType = document.getElementById('pieceType').value;
    const neededDate = document.getElementById('neededDate').value;
    const extraNotes = document.getElementById('extraNotes').value.trim();
    const selectedAcc = Array.from(
      form.querySelectorAll('input[name="quoteAcc"]:checked')
    ).map((el) => el.value);

    if (!name || !character) {
      feedback.style.background = '#FFE7F3';
      feedback.style.borderColor = '#E61E87';
      feedback.style.color = '#5E0836';
      feedback.textContent = 'Por favor completá tu nombre y el personaje o persona que querés convertir en Budita.';
      feedback.classList.add('visible');
      return;
    }

    const lines = [
      `¡Hola Cambalache Art! Soy *${name}*${city ? ` (${city})` : ''}.`,
      `Quiero pedir un presupuesto personalizado:`,
      `• *Trabajo:* ${pieceType}`,
      `• *Personaje / Idea:* ${character}`,
      `• *Accesorios:* ${selectedAcc.length ? selectedAcc.join(', ') : 'A definir'}`,
    ];

    if (neededDate) lines.push(`• *Fecha estimada en que lo necesito:* ${neededDate}`);
    if (extraNotes) lines.push(`• *Detalles adicionales:* ${extraNotes}`);
    lines.push('', '¡Ahora te envío las fotos de referencia por acá!');

    const waUrl = buildWhatsAppUrl(lines.join('\n'));

    feedback.style.background = '#E8FFF0';
    feedback.style.borderColor = '#159445';
    feedback.style.color = '#104926';
    feedback.innerHTML = `
      ¡Genial, ${escapeHtml(name)}! Abrimos WhatsApp con tu consulta prearmada.
      Si no se abrió automáticamente, <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline; color: #7A219E;">tocá acá para enviarla ahora</a>.
    `;
    feedback.classList.add('visible');

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });
}

// ==========================================================================
// SCROLL REVEAL & NAVIGATION INTERACTIONS
// ==========================================================================
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
}

function initHeaderAndMobileMenu() {
  const header = document.getElementById('siteHeader');
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  window.addEventListener(
    'scroll',
    () => {
      header?.classList.toggle('scrolled', window.scrollY > 12);
    },
    { passive: true }
  );

  menuBtn?.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      menuBtn?.setAttribute('aria-expanded', 'false');
      mobileDrawer.setAttribute('aria-hidden', 'true');
    });
  });
}

// ==========================================================================
// BOOTSTRAP APP
// ==========================================================================
function init() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderCategoryFilters();
  renderCatalog();
  renderGallery();
  renderFormAccessories();
  renderCart();
  updateCartBadge();
  initQuoteForm();
  initHeaderAndMobileMenu();
  initScrollReveal();

  // Search Input
  const searchInput = document.getElementById('catalogSearch');
  const clearBtn = document.getElementById('searchClearBtn');

  searchInput?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    updateSearchClearBtn();
    renderCatalog();
  });

  clearBtn?.addEventListener('click', () => {
    state.searchQuery = '';
    if (searchInput) searchInput.value = '';
    updateSearchClearBtn();
    renderCatalog();
    searchInput?.focus();
  });

  // Cart & Overlays
  document.getElementById('openCartBtn')?.addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn')?.addEventListener('click', closeAllOverlays);
  document.getElementById('checkoutWaBtn')?.addEventListener('click', sendCartToWhatsApp);
  document.getElementById('backdrop')?.addEventListener('click', closeAllOverlays);

  // Customizer Modal Events
  document.getElementById('closeCustomizerBtn')?.addEventListener('click', closeAllOverlays);

  document.getElementById('customizerForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.activeProduct) return;
    const character = document.getElementById('customCharacterInput').value.trim();
    const notes = document.getElementById('customNotesInput').value.trim();
    const accessories = getSelectedModalAccessories();

    if (!character) {
      document.getElementById('customCharacterInput')?.focus();
      showToast('Escribí qué personaje querés personalizar');
      return;
    }

    addToCart({
      product: state.activeProduct,
      character,
      accessories,
      notes,
    });
    closeAllOverlays();
    openCartDrawer();
  });

  document.getElementById('customizerDirectWaBtn')?.addEventListener('click', () => {
    if (!state.activeProduct) return;
    const character =
      document.getElementById('customCharacterInput').value.trim() || 'Personaje a definir';
    const notes = document.getElementById('customNotesInput').value.trim();
    const accessories = getSelectedModalAccessories();

    const msg = [
      `¡Hola Cambalache Art! Quiero consultar presupuesto para *${state.activeProduct.title}*:`,
      `• Personaje: ${character}`,
      `• Accesorios: ${accessories.length ? accessories.join(', ') : 'A definir'}`,
      notes ? `• Notas: ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  });

  // Lightbox Events
  document.getElementById('closeLightboxBtn')?.addEventListener('click', closeAllOverlays);
  document.getElementById('lightboxPrev')?.addEventListener('click', () => {
    state.lightboxIndex =
      (state.lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    updateLightboxView();
  });
  document.getElementById('lightboxNext')?.addEventListener('click', () => {
    state.lightboxIndex = (state.lightboxIndex + 1) % GALLERY_ITEMS.length;
    updateLightboxView();
  });

  // Close overlays with Escape key & arrow nav in lightbox
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllOverlays();
    const lightboxOpen = document.getElementById('lightboxModal')?.classList.contains('open');
    if (lightboxOpen && e.key === 'ArrowLeft') {
      state.lightboxIndex =
        (state.lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
      updateLightboxView();
    }
    if (lightboxOpen && e.key === 'ArrowRight') {
      state.lightboxIndex = (state.lightboxIndex + 1) % GALLERY_ITEMS.length;
      updateLightboxView();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
