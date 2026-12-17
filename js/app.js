import { BRAND, PRICING, ACCESSORIES, CATEGORIES, PRODUCTS, GALLERY_ITEMS } from './data.js';

// ==========================================================================
// STATE
// ==========================================================================
const CART_STORAGE_KEY = 'cambalache_art_cart_v1';

let state = {
  activeCategory: 'todos',
  searchQuery: '',
  cart: loadCart(),
  activeProduct: null,
  activeProductImage: null,
  cardSlideIndex: {},
  lightboxIndex: 0,
  lastCheckoutData: null,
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
// HELPERS & PRICING
// ==========================================================================
function formatARS(amount) {
  return `$${Number(amount || 0).toLocaleString('es-AR')}`;
}

function calculateItemPricing(selectedAccessoryNames = []) {
  const extraCount = selectedAccessoryNames.filter((name) => {
    const match = ACCESSORIES.find((a) => a.name === name);
    if (match) return !match.included;
    return !name.toLowerCase().includes('incluida');
  }).length;

  const extrasTotal = extraCount * PRICING.extraAccessory;
  const total = PRICING.baseBudita + extrasTotal;

  return {
    base: PRICING.baseBudita,
    extraCount,
    extrasTotal,
    total,
  };
}

function getItemUnitPrice(item) {
  if (typeof item.unitPrice === 'number' && !Number.isNaN(item.unitPrice)) {
    return item.unitPrice;
  }
  return calculateItemPricing(item.accessories || []).total;
}

function getCartSubtotal() {
  return state.cart.reduce((sum, item) => sum + getItemUnitPrice(item) * item.qty, 0);
}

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
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3100);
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

function getProductSlides(product) {
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images;
  }
  return [{ src: product.image, alt: product.title, position: 'center center' }];
}

function getActiveSlideIndex(product) {
  const slides = getProductSlides(product);
  const idx = state.cardSlideIndex[product.id] ?? 0;
  return ((idx % slides.length) + slides.length) % slides.length;
}

function updateProductCardSlide(productId, nextIndex) {
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product) return;

  const slides = getProductSlides(product);
  const safeIndex = ((nextIndex % slides.length) + slides.length) % slides.length;
  state.cardSlideIndex[productId] = safeIndex;

  const card = document.querySelector(`.product-card[data-product-id="${productId}"]`);
  if (!card) return;

  const slide = slides[safeIndex];
  const img = card.querySelector('.product-media img');
  const counter = card.querySelector('.card-carousel-counter');
  const dots = card.querySelectorAll('.card-carousel-dot');

  if (img) {
    img.src = slide.src;
    img.alt = slide.alt || product.title;
    img.style.objectPosition = slide.position || 'center center';
  }
  if (counter) {
    counter.textContent = `${safeIndex + 1} / ${slides.length}`;
  }
  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === safeIndex);
    dot.setAttribute('aria-current', idx === safeIndex ? 'true' : 'false');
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
      const quickWaMsg = `¡Hola Cambalache Art! Quiero consultar por "${p.title}" (base ${formatARS(PRICING.baseBudita)}).`;
      const slides = getProductSlides(p);
      const activeIdx = getActiveSlideIndex(p);
      const activeSlide = slides[activeIdx];
      const hasCarousel = slides.length > 1;

      const carouselControls = hasCarousel
        ? `
          <button type="button" class="card-carousel-arrow prev" data-carousel-prev="${p.id}" aria-label="Ver modelo anterior de ${escapeHtml(p.title)}">‹</button>
          <button type="button" class="card-carousel-arrow next" data-carousel-next="${p.id}" aria-label="Ver siguiente modelo de ${escapeHtml(p.title)}">›</button>
          <div class="card-carousel-footer">
            <div class="card-carousel-dots" role="group" aria-label="Seleccionar foto">
              ${slides
                .map(
                  (_, idx) => `
                <button
                  type="button"
                  class="card-carousel-dot ${idx === activeIdx ? 'active' : ''}"
                  data-carousel-dot="${p.id}"
                  data-slide-idx="${idx}"
                  aria-label="Ver foto ${idx + 1} de ${slides.length}"
                  aria-current="${idx === activeIdx ? 'true' : 'false'}"
                ></button>
              `
                )
                .join('')}
            </div>
            <span class="card-carousel-counter">${activeIdx + 1} / ${slides.length}</span>
          </div>
        `
        : '';

      return `
        <article class="product-card" data-product-id="${p.id}">
          <div class="product-media" data-swipe-product="${hasCarousel ? p.id : ''}">
            <img
              src="${activeSlide.src}"
              alt="${escapeHtml(activeSlide.alt || p.title)}"
              style="object-position: ${activeSlide.position || 'center center'};"
              loading="lazy"
            />
            <div class="product-badges">
              <span class="badge-pill badge-cat">${escapeHtml(p.categoryLabel)}</span>
              <span class="badge-pill ${p.badgeStyle}">${escapeHtml(p.badge)}</span>
            </div>
            ${carouselControls}
          </div>

          <div class="product-body">
            <h3 class="product-title">${escapeHtml(p.title)}</h3>
            <p class="product-desc">${escapeHtml(p.description)}</p>

            <div class="product-chips">
              ${p.details.map((d) => `<span class="mini-chip">${escapeHtml(d)}</span>`).join('')}
            </div>

            <div class="product-price-row">
              <div>
                <div class="price-label">Precio base</div>
                <div class="price-value">${formatARS(PRICING.baseBudita)}</div>
              </div>
              <div class="price-note">+${formatARS(PRICING.extraAccessory)} c/ accesorio extra<br/>Demora aprox. 15 días</div>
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

  grid.querySelectorAll('[data-carousel-prev]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = btn.dataset.carouselPrev;
      const product = PRODUCTS.find((item) => item.id === productId);
      if (!product) return;
      updateProductCardSlide(productId, getActiveSlideIndex(product) - 1);
    });
  });

  grid.querySelectorAll('[data-carousel-next]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = btn.dataset.carouselNext;
      const product = PRODUCTS.find((item) => item.id === productId);
      if (!product) return;
      updateProductCardSlide(productId, getActiveSlideIndex(product) + 1);
    });
  });

  grid.querySelectorAll('[data-carousel-dot]').forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      updateProductCardSlide(dot.dataset.carouselDot, Number(dot.dataset.slideIdx));
    });
  });

  // Mobile touch swipe support on carousel cards
  grid.querySelectorAll('[data-swipe-product]').forEach((media) => {
    const productId = media.dataset.swipeProduct;
    if (!productId) return;
    let startX = 0;

    media.addEventListener(
      'touchstart',
      (e) => {
        startX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );

    media.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].clientX - startX;
        if (Math.abs(diff) < 35) return;
        const product = PRODUCTS.find((item) => item.id === productId);
        if (!product) return;
        const delta = diff < 0 ? 1 : -1;
        updateProductCardSlide(productId, getActiveSlideIndex(product) + delta);
      },
      { passive: true }
    );
  });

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
// CUSTOMIZER MODAL + LIVE PRICE CALCULATION
// ==========================================================================
function getSelectedModalAccessories() {
  return Array.from(document.querySelectorAll('#modalAccessories input:checked')).map(
    (el) => el.value
  );
}

function updateCustomizerPriceUI() {
  const selected = getSelectedModalAccessories();
  const pricing = calculateItemPricing(selected);

  const breakdownEl = document.getElementById('customizerBreakdown');
  const totalEl = document.getElementById('customizerTotalPrice');
  const addBtn = document.getElementById('customizerAddBtn');

  if (breakdownEl) {
    breakdownEl.innerHTML = `
      <span>Budita base: <strong>${formatARS(pricing.base)}</strong></span>
      <span>Accesorios extra (${pricing.extraCount}): <strong>${formatARS(pricing.extrasTotal)}</strong></span>
    `;
  }

  if (totalEl) {
    totalEl.textContent = formatARS(pricing.total);
  }

  if (addBtn) {
    addBtn.textContent = `Sumar a Tu Pedido — ${formatARS(pricing.total)}`;
  }
}

function openCustomizer(product) {
  state.activeProduct = product;
  const activeSlide = getProductSlides(product)[getActiveSlideIndex(product)];
  state.activeProductImage = activeSlide?.src || product.image;

  const modal = document.getElementById('customizerModal');
  const backdrop = document.getElementById('backdrop');
  const preview = document.getElementById('customizerPreview');
  const accContainer = document.getElementById('modalAccessories');
  const charInput = document.getElementById('customCharacterInput');
  const notesInput = document.getElementById('customNotesInput');

  if (!modal || !preview || !accContainer) return;

  preview.innerHTML = `
    <img src="${state.activeProductImage}" alt="${escapeHtml(activeSlide?.alt || product.title)}" style="object-position: ${activeSlide?.position || 'center center'};" />
    <div>
      <span class="mini-chip" style="margin-bottom: 4px; display: inline-block;">${escapeHtml(product.categoryLabel)}</span>
      <h4 style="font-size: 1.1rem; color: #2B083B;">${escapeHtml(product.title)}</h4>
      <p style="font-size: 0.84rem; color: #632782;">Precio base: <strong>${formatARS(PRICING.baseBudita)}</strong> · +${formatARS(PRICING.extraAccessory)} c/ accesorio extra</p>
    </div>
  `;

  accContainer.innerHTML = ACCESSORIES.map((acc) => {
    const checked = product.defaultAccessories.includes(acc.name) ? 'checked' : '';
    const priceHint = acc.included ? '' : ` <em class="acc-price-pill">(+${formatARS(acc.price)})</em>`;
    return `
      <label class="acc-toggle">
        <input type="checkbox" name="modalAcc" value="${escapeHtml(acc.name)}" ${checked} />
        <span>${escapeHtml(acc.name)}${priceHint}</span>
      </label>
    `;
  }).join('');

  accContainer.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    checkbox.addEventListener('change', updateCustomizerPriceUI);
  });

  if (charInput) charInput.value = '';
  if (notesInput) notesInput.value = '';

  updateCustomizerPriceUI();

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
  const checkoutModal = document.getElementById('checkoutModal');
  const lightboxModal = document.getElementById('lightboxModal');

  backdrop?.classList.remove('open');
  cartDrawer?.classList.remove('open');
  cartDrawer?.setAttribute('aria-hidden', 'true');
  customizerModal?.classList.remove('open');
  customizerModal?.setAttribute('aria-hidden', 'true');
  checkoutModal?.classList.remove('open');
  checkoutModal?.setAttribute('aria-hidden', 'true');
  lightboxModal?.classList.remove('open');
  lightboxModal?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// ==========================================================================
// CART MANAGEMENT, CONSULTA WHATSAPP & COMPRAR FLOW
// ==========================================================================
function addToCart({ product, character, accessories, notes }) {
  const pricing = calculateItemPricing(accessories);
  const entry = {
    uid: `${product.id}-${Date.now()}`,
    productId: product.id,
    title: product.title,
    image: state.activeProductImage || product.image,
    character: character.trim(),
    accessories,
    notes: notes.trim(),
    unitPrice: pricing.total,
    extraCount: pricing.extraCount,
    qty: 1,
  };

  state.cart.push(entry);
  saveCart();
  renderCart();
  updateCartBadge(true);
  showToast(`✨ "${entry.character}" sumado (${formatARS(pricing.total)})`);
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
  const buyBtn = document.getElementById('openCheckoutBtn');
  const totalAmountEl = document.getElementById('cartTotalAmount');
  if (!container) return;

  const subtotal = getCartSubtotal();
  if (totalAmountEl) totalAmountEl.textContent = formatARS(subtotal);

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-state">
        <p style="font-size: 2.2rem; margin-bottom: 10px;">🎨</p>
        <h4 style="font-size: 1.25rem; margin-bottom: 8px;">Tu pedido está vacío</h4>
        <p style="font-size: 0.92rem; color: #632782; margin-bottom: 18px;">
          Elegí un modelo del catálogo, personalizá sus accesorios y sumalo acá para comprar o consultar.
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
    if (buyBtn) buyBtn.disabled = true;
    return;
  }

  if (checkoutBtn) checkoutBtn.disabled = false;
  if (buyBtn) buyBtn.disabled = false;

  container.innerHTML = state.cart
    .map((item) => {
      const unitPrice = getItemUnitPrice(item);
      const lineTotal = unitPrice * item.qty;
      return `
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
            <span style="font-family: var(--font-display); font-weight: 800; font-size: 1rem; color: #7A219E;">${formatARS(lineTotal)}</span>
            <button type="button" class="remove-btn" data-remove="${item.uid}">Quitar</button>
          </div>
        </div>
      </div>
    `;
    })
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
    '¡Hola Cambalache Art! 🎨 Tengo una consulta sobre mi pedido personalizado:',
    '',
  ];

  state.cart.forEach((item, idx) => {
    const unitPrice = getItemUnitPrice(item);
    lines.push(`*${idx + 1}. ${item.title}* (x${item.qty}) — ${formatARS(unitPrice * item.qty)}`);
    lines.push(`• Personaje / Persona: ${item.character}`);
    lines.push(
      `• Accesorios: ${item.accessories.length ? item.accessories.join(', ') : 'Sin adicionales'}`
    );
    if (item.notes) lines.push(`• Detalles extra: ${item.notes}`);
    lines.push('');
  });

  lines.push(`*Total estimado de productos:* ${formatARS(getCartSubtotal())}`);
  lines.push('¡Te paso las fotos de referencia por acá para coordinar!');

  window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
}

// ==========================================================================
// CHECKOUT MODAL (COMPRAR -> DATOS -> PAGAR VIA MERCADO PAGO / SEÑA 50%)
// ==========================================================================
function getSelectedPaymentPlan() {
  const checked = document.querySelector('input[name="paymentPlan"]:checked');
  return checked?.value === 'deposit50' ? 'deposit50' : 'full';
}

function updateCheckoutTotalsUI() {
  const subtotal = getCartSubtotal();

  const subtotalEl = document.getElementById('checkoutSubtotal');
  const grandTotalEl = document.getElementById('checkoutGrandTotal');

  if (subtotalEl) subtotalEl.textContent = formatARS(subtotal);
  if (grandTotalEl) grandTotalEl.textContent = formatARS(subtotal);
}

function updatePaymentPlanUI() {
  const data = state.lastCheckoutData;
  if (!data) return;

  const plan = getSelectedPaymentPlan();
  const transferAmount = plan === 'deposit50' ? data.deposit50 : data.total;
  const labelText =
    plan === 'deposit50'
      ? 'Monto a transferir (Seña del 50%)'
      : 'Monto a transferir (Total 100%)';

  const fullEl = document.getElementById('mpFullAmount');
  const depositEl = document.getElementById('mpDepositAmount');
  const selectedLabelEl = document.getElementById('mpSelectedLabel');
  const finalAmountEl = document.getElementById('mpFinalAmount');

  if (fullEl) fullEl.textContent = formatARS(data.total);
  if (depositEl) depositEl.textContent = formatARS(data.deposit50);
  if (selectedLabelEl) selectedLabelEl.textContent = labelText;
  if (finalAmountEl) finalAmountEl.textContent = formatARS(transferAmount);
}

function showCheckoutStep(step) {
  const formStep = document.getElementById('checkoutForm');
  const paymentStep = document.getElementById('paymentSummaryStep');
  const modalTitle = document.getElementById('checkoutModalTitle');
  const errorBox = document.getElementById('checkoutError');

  if (errorBox) errorBox.classList.remove('visible');

  if (step === 'payment') {
    if (formStep) formStep.style.display = 'none';
    if (paymentStep) paymentStep.style.display = 'block';
    if (modalTitle) modalTitle.textContent = '💳 Datos para Pagar';
  } else {
    if (formStep) formStep.style.display = 'block';
    if (paymentStep) paymentStep.style.display = 'none';
    if (modalTitle) modalTitle.textContent = '🛍️ Finalizar Compra';
  }
}

function openCheckoutModal() {
  if (state.cart.length === 0) return;

  // Close cart drawer first, keep backdrop open
  const cartDrawer = document.getElementById('cartDrawer');
  cartDrawer?.classList.remove('open');
  cartDrawer?.setAttribute('aria-hidden', 'true');

  const modal = document.getElementById('checkoutModal');
  const backdrop = document.getElementById('backdrop');

  showCheckoutStep('form');
  updateCheckoutTotalsUI();

  backdrop?.classList.add('open');
  modal?.classList.add('open');
  modal?.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  setTimeout(() => document.getElementById('buyerFullName')?.focus(), 120);
}

function initCheckoutFlow() {
  const checkoutForm = document.getElementById('checkoutForm');
  const errorBox = document.getElementById('checkoutError');

  document.getElementById('openCheckoutBtn')?.addEventListener('click', openCheckoutModal);
  document.getElementById('closeCheckoutBtn')?.addEventListener('click', closeAllOverlays);

  document.getElementById('backToCartBtn')?.addEventListener('click', () => {
    const checkoutModal = document.getElementById('checkoutModal');
    checkoutModal?.classList.remove('open');
    checkoutModal?.setAttribute('aria-hidden', 'true');
    openCartDrawer();
  });

  document.querySelectorAll('input[name="paymentPlan"]').forEach((radio) => {
    radio.addEventListener('change', updatePaymentPlanUI);
  });

  checkoutForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const fullName = document.getElementById('buyerFullName').value.trim();
    const email = document.getElementById('buyerEmail').value.trim();
    const phone = document.getElementById('buyerPhone').value.trim();
    const address = document.getElementById('buyerAddress').value.trim();
    const total = getCartSubtotal();
    const deposit50 = Math.round(total / 2);

    const emailValid = /\S+@\S+\.\S+/.test(email);

    if (!fullName || !email || !emailValid || !phone || !address) {
      if (errorBox) {
        errorBox.style.background = '#FFE7F3';
        errorBox.style.borderColor = '#E61E87';
        errorBox.style.color = '#5E0836';
        errorBox.textContent = !emailValid && email
          ? 'Por favor ingresá un correo electrónico válido.'
          : 'Por favor completá todos tus datos personales (Nombre y Apellido, Mail, Celular y Dirección).';
        errorBox.classList.add('visible');
      }
      return;
    }

    state.lastCheckoutData = {
      fullName,
      email,
      phone,
      address,
      total,
      deposit50,
    };

    // Reset payment plan to full by default and populate Step 2
    const fullRadio = document.querySelector('input[name="paymentPlan"][value="full"]');
    if (fullRadio) fullRadio.checked = true;

    const mpAliasEl = document.getElementById('mpAliasText');
    const recapEl = document.getElementById('mpOrderRecap');

    if (mpAliasEl) mpAliasEl.textContent = PRICING.mercadoPagoAlias;
    updatePaymentPlanUI();

    if (recapEl) {
      const itemsHtml = state.cart
        .map((item) => {
          const lineTotal = getItemUnitPrice(item) * item.qty;
          return `<li><strong>${escapeHtml(item.title)}</strong> (${escapeHtml(item.character)}) ×${item.qty} — <strong>${formatARS(lineTotal)}</strong></li>`;
        })
        .join('');

      recapEl.innerHTML = `
        <div style="font-weight: 800; margin-bottom: 6px; color: #7A219E;">Resumen de tu compra:</div>
        <ul style="padding-left: 18px; margin-bottom: 10px;">${itemsHtml}</ul>
        <div><strong>Total del pedido:</strong> ${formatARS(total)} · <strong>Seña 50%:</strong> ${formatARS(deposit50)}</div>
        <div><strong>Envío:</strong> Costo de envío a convenir (no se incluye en la cotización)</div>
        <div style="margin-top: 8px; padding-top: 8px; border-top: 1.5px dashed #7A219E;">
          <strong>Cliente:</strong> ${escapeHtml(fullName)}<br/>
          <strong>Mail:</strong> ${escapeHtml(email)} · <strong>Celular:</strong> ${escapeHtml(phone)}<br/>
          <strong>Dirección de entrega:</strong> ${escapeHtml(address)}
        </div>
      `;
    }

    showCheckoutStep('payment');
  });

  // Copy Alias button
  document.getElementById('copyMpAliasBtn')?.addEventListener('click', async () => {
    const alias = PRICING.mercadoPagoAlias;
    try {
      await navigator.clipboard.writeText(alias);
      showToast(`✅ Alias "${alias}" copiado al portapapeles`);
    } catch {
      const temp = document.createElement('input');
      temp.value = alias;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      showToast(`✅ Alias "${alias}" copiado`);
    }
  });

  // Send receipt & order data via WhatsApp
  document.getElementById('confirmMpWaBtn')?.addEventListener('click', () => {
    const data = state.lastCheckoutData;
    if (!data) return;

    const plan = getSelectedPaymentPlan();
    const isDeposit = plan === 'deposit50';
    const amountToTransfer = isDeposit ? data.deposit50 : data.total;

    const lines = [
      '¡Hola Cambalache Art! 🛍️ Acabo de confirmar mi compra en la web:',
      '',
      '*DETALLE DEL PEDIDO:*',
    ];

    state.cart.forEach((item, idx) => {
      const lineTotal = getItemUnitPrice(item) * item.qty;
      lines.push(`${idx + 1}. *${item.title}* (x${item.qty}) — ${formatARS(lineTotal)}`);
      lines.push(`   • Personaje: ${item.character}`);
      lines.push(
        `   • Accesorios: ${item.accessories.length ? item.accessories.join(', ') : 'Sin adicionales'}`
      );
      if (item.notes) lines.push(`   • Notas: ${item.notes}`);
    });

    lines.push(
      '',
      `*Total del pedido:* ${formatARS(data.total)}`,
      `*Modalidad elegida:* ${isDeposit ? 'Seña del 50%' : 'Total 100%'}`,
      `*MONTO A TRANSFERIR:* ${formatARS(amountToTransfer)}`,
      ...(isDeposit ? [`*Saldo restante (50%):* ${formatARS(data.total - data.deposit50)}`] : []),
      `*Envío:* Costo de envío a convenir (no incluido en la cotización)`,
      `*Alias Mercado Pago:* ${PRICING.mercadoPagoAlias}`,
      '',
      '*DATOS DE ENTREGA:*',
      `• Nombre y Apellido: ${data.fullName}`,
      `• Mail: ${data.email}`,
      `• Celular: ${data.phone}`,
      `• Dirección: ${data.address}`,
      '',
      '¡Adjunto el comprobante de transferencia y las fotos de referencia por acá!'
    );

    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
  });

  document.getElementById('editBuyerDataBtn')?.addEventListener('click', () => {
    showCheckoutStep('form');
  });

  document.getElementById('finishOrderBtn')?.addEventListener('click', () => {
    state.cart = [];
    saveCart();
    renderCart();
    updateCartBadge();
    checkoutForm?.reset();
    closeAllOverlays();
    showToast('🎉 ¡Pedido registrado! Recordá transferir a cambalache.art.mp y enviarnos el comprobante.');
  });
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
        <img src="${item.image}" alt="${escapeHtml(item.title)} — ${escapeHtml(item.materials)}" style="object-position: ${item.position || 'center center'};" loading="lazy" />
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
      `¡Hola Cambalache Art! Vi "${item.title}" en la galería de tu web y me gustaría consultar para hacer uno parecido.`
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
    (acc) => `
      <label class="acc-toggle">
        <input type="checkbox" name="quoteAcc" value="${escapeHtml(acc.name)}" ${acc.included ? 'checked' : ''} />
        <span>${escapeHtml(acc.name)}${acc.included ? '' : ` (+${formatARS(acc.price)})`}</span>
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
  initCheckoutFlow();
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
    const pricing = calculateItemPricing(accessories);

    const msg = [
      `¡Hola Cambalache Art! Quiero consultar por *${state.activeProduct.title}*:`,
      `• Personaje: ${character}`,
      `• Accesorios: ${accessories.length ? accessories.join(', ') : 'Sin adicionales'}`,
      `• Total estimado: ${formatARS(pricing.total)}`,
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
