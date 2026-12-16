import { PRODUCTS } from './products.js';
import {
  escapeHtml,
  formatDimensions,
  formatPrice,
  formatValueRate,
  formatVolume,
  formatWeight,
  getPricePerKg,
  getVolumeCm3,
  sortProducts,
  toPersianDigits
} from './formatters.js';
import { renderPackagingSvg } from './artwork.js';

const KEY_LABELS = {
  weight: 'وزن',
  size: 'اندازه',
  price: 'قیمت',
  value: 'ارزش'
};

const DEFAULT_PRIORITY = [
  { key: 'weight', dir: 'asc' },
  { key: 'size', dir: 'asc' },
  { key: 'price', dir: 'asc' }
];

const state = {
  unitSystem: 'metric',
  viewMode: 'grid',
  category: 'all',
  form: 'all',
  priceCap: 'all',
  search: '',
  priorityChain: structuredClone(DEFAULT_PRIORITY),
  compareIds: []
};

const els = {
  heroStats: document.getElementById('hero-stats'),
  searchInput: document.getElementById('search-input'),
  categoryFilters: document.getElementById('category-filters'),
  formFilter: document.getElementById('form-filter'),
  priceCap: document.getElementById('price-cap'),
  sortButtons: document.querySelectorAll('.sort-btn'),
  priorityChain: document.getElementById('priority-chain'),
  resetControls: document.getElementById('reset-controls'),
  resultsMeta: document.getElementById('results-meta'),
  catalogContainer: document.getElementById('catalog-container'),
  compareBar: document.getElementById('compare-bar'),
  compareCount: document.getElementById('compare-count'),
  compareNames: document.getElementById('compare-names'),
  openCompareModal: document.getElementById('open-compare-modal'),
  clearCompare: document.getElementById('clear-compare'),
  modalBackdrop: document.getElementById('modal-backdrop'),
  modalBody: document.getElementById('modal-body'),
  modalClose: document.getElementById('modal-close'),
  unitButtons: document.querySelectorAll('[data-unit]'),
  viewButtons: document.querySelectorAll('[data-view]')
};

function getFilteredProducts() {
  const query = state.search.trim().toLowerCase();
  const filtered = PRODUCTS.filter((item) => {
    if (state.category !== 'all' && item.category !== state.category) {
      return false;
    }
    if (state.form !== 'all' && item.form !== state.form) {
      return false;
    }
    if (state.priceCap !== 'all' && item.priceUsd > Number(state.priceCap)) {
      return false;
    }
    if (query) {
      const haystack = [
        item.name,
        item.subtitle,
        item.tagline,
        item.categoryLabel,
        item.formLabel,
        ...item.ingredients,
        ...item.bestFor
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return sortProducts(filtered, state.priorityChain);
}

function setPrimarySort(key) {
  const existingIndex = state.priorityChain.findIndex((item) => item.key === key);
  if (existingIndex === 0) {
    state.priorityChain[0].dir = state.priorityChain[0].dir === 'asc' ? 'desc' : 'asc';
  } else {
    const dir = existingIndex > 0 ? state.priorityChain[existingIndex].dir : 'asc';
    const nextChain = [{ key, dir }];
    for (const item of state.priorityChain) {
      if (item.key !== key) {
        nextChain.push(item);
      }
    }
    state.priorityChain = nextChain.slice(0, 3);
  }
  render();
}

function flipCriterionDir(index) {
  const item = state.priorityChain[index];
  if (!item) return;
  item.dir = item.dir === 'asc' ? 'desc' : 'asc';
  render();
}

function promoteCriterion(index) {
  if (index <= 0 || index >= state.priorityChain.length) return;
  const copy = [...state.priorityChain];
  const [moved] = copy.splice(index, 1);
  copy.splice(index - 1, 0, moved);
  state.priorityChain = copy;
  render();
}

function renderHeroStats(items) {
  if (items.length === 0) {
    els.heroStats.innerHTML = `
      <div class="stat-tile">
        <span class="stat-tile-label">محصولات یافت‌شده</span>
        <span class="stat-tile-value">۰ مورد</span>
      </div>
      <div class="stat-tile">
        <span class="stat-tile-label">راهنما</span>
        <span class="stat-tile-value">فیلترها را برای نمایش همه پاک کنید</span>
      </div>
    `;
    return;
  }

  const weights = items.map((p) => p.weightGrams);
  const volumes = items.map((p) => getVolumeCm3(p));
  const prices = items.map((p) => p.priceUsd);

  const minWeight = formatWeight(Math.min(...weights), state.unitSystem);
  const maxWeight = formatWeight(Math.max(...weights), state.unitSystem);
  const minVolProduct = items.find((p) => getVolumeCm3(p) === Math.min(...volumes));
  const maxVolProduct = items.find((p) => getVolumeCm3(p) === Math.max(...volumes));
  const minPrice = formatPrice(Math.min(...prices));
  const maxPrice = formatPrice(Math.max(...prices));

  els.heroStats.innerHTML = `
    <div class="stat-tile">
      <span class="stat-tile-label">محصولات نمایش‌داده‌شده</span>
      <span class="stat-tile-value">${toPersianDigits(items.length)} از ${toPersianDigits(PRODUCTS.length)} فرمول</span>
    </div>
    <div class="stat-tile">
      <span class="stat-tile-label">بازه وزن</span>
      <span class="stat-tile-value">${minWeight} تا ${maxWeight}</span>
    </div>
    <div class="stat-tile">
      <span class="stat-tile-label">بازه اندازه</span>
      <span class="stat-tile-value">${formatVolume(minVolProduct, state.unitSystem)} تا ${formatVolume(maxVolProduct, state.unitSystem)}</span>
    </div>
    <div class="stat-tile">
      <span class="stat-tile-label">بازه قیمت</span>
      <span class="stat-tile-value">${minPrice} تا ${maxPrice}</span>
    </div>
  `;
}

function renderSortControls() {
  const primary = state.priorityChain[0];
  els.sortButtons.forEach((btn) => {
    const key = btn.dataset.sortKey;
    const isActive = primary && primary.key === key;
    btn.classList.toggle('is-active', isActive);
    const arrow = btn.querySelector('.sort-dir');
    const matching = state.priorityChain.find((c) => c.key === key);
    if (arrow) {
      arrow.textContent = matching && matching.dir === 'desc' ? '↓' : '↑';
    }
  });

  els.priorityChain.innerHTML = state.priorityChain
    .map((criterion, index) => {
      const arrow = criterion.dir === 'asc' ? '↑' : '↓';
      const promoteBtn =
        index > 0
          ? `<button type="button" class="chip-btn" data-promote="${index}" title="افزایش اولویت در مرتب‌سازی">›</button>`
          : '';
      return `
        ${index > 0 ? '<span class="chain-arrow" aria-hidden="true">←</span>' : ''}
        <span class="priority-chip ${index === 0 ? 'is-primary' : ''}">
          ${promoteBtn}
          <span>${toPersianDigits(index + 1)}. ${KEY_LABELS[criterion.key]}</span>
          <button type="button" class="chip-btn" data-flip="${index}" title="تغییر جهت صعودی یا نزولی">${arrow}</button>
        </span>
      `;
    })
    .join('');
}

function renderVisualNpk(product) {
  const rawNpk = `${product.npk.n}-${product.npk.p}-${product.npk.k}`;
  return `
    <div class="visual-npk" aria-label="نسبت NPK ${escapeHtml(rawNpk)}">
      <span class="visual-npk-label ltr-inline">NPK</span>
      <strong class="visual-npk-value ltr-inline">${escapeHtml(rawNpk)}</strong>
      <span class="visual-npk-parts">نیتروژن · فسفر · پتاسیم</span>
    </div>
  `;
}

function renderGrid(items) {
  els.catalogContainer.className = 'catalog-grid';
  const primaryKey = state.priorityChain[0]?.key;

  if (items.length === 0) {
    els.catalogContainer.innerHTML = `
      <div class="empty-state">
        <h3>هیچ کودی با این فیلترها مطابقت ندارد</h3>
        <p>سقف قیمت را افزایش دهید یا عبارت جستجو را پاک کنید.</p>
        <button type="button" class="primary-btn" id="empty-reset-btn">نمایش همه محصولات</button>
      </div>
    `;
    return;
  }

  els.catalogContainer.innerHTML = items
    .map((item, idx) => {
      const isCompared = state.compareIds.includes(item.id);
      const weightText = formatWeight(item.weightGrams, state.unitSystem);
      const volumeText = formatVolume(item, state.unitSystem);
      const dimsText = formatDimensions(item.dimensionsCm, state.unitSystem);
      const priceText = formatPrice(item.priceUsd);
      const valueText = formatValueRate(item, state.unitSystem);

      return `
        <article class="product-card" data-product-id="${escapeHtml(item.id)}">
          <div class="card-visual" style="background: ${item.palette.accent};">
            <span class="rank-badge">رتبه ${toPersianDigits(idx + 1)}</span>
            <button
              type="button"
              class="compare-toggle ${isCompared ? 'is-selected' : ''}"
              data-compare-id="${escapeHtml(item.id)}"
            >
              ${isCompared ? '✓ در مقایسه' : '+ مقایسه'}
            </button>
            <div class="visual-stage">
              <div class="card-art">${renderPackagingSvg(item)}</div>
              ${renderVisualNpk(item)}
            </div>
          </div>

          <div class="card-body">
            <div class="badge-row">
              <span class="cat-badge cat-badge--${escapeHtml(item.category)}">${escapeHtml(item.categoryLabel)}</span>
              <span class="form-badge">${escapeHtml(item.formLabel)}</span>
            </div>

            <div>
              <h3 class="card-title">${escapeHtml(item.name)}</h3>
              <p class="card-subtitle">${escapeHtml(item.subtitle)}</p>
            </div>

            <p class="card-tagline">${escapeHtml(item.tagline)}</p>

            <div class="metrics-grid">
              <div class="metric-cell ${primaryKey === 'weight' ? 'is-sorted' : ''}">
                <span class="metric-label">وزن</span>
                <span class="metric-value">${escapeHtml(weightText)}</span>
                <span class="metric-sub">${escapeHtml(item.releaseSpeed)}</span>
              </div>
              <div class="metric-cell ${primaryKey === 'size' ? 'is-sorted' : ''}">
                <span class="metric-label">اندازه</span>
                <span class="metric-value">${escapeHtml(volumeText)}</span>
                <span class="metric-sub">${escapeHtml(dimsText)}</span>
              </div>
              <div class="metric-cell ${primaryKey === 'price' || primaryKey === 'value' ? 'is-sorted' : ''}">
                <span class="metric-label">قیمت</span>
                <span class="metric-value">${escapeHtml(priceText)}</span>
                <span class="metric-sub">${escapeHtml(valueText)}</span>
              </div>
            </div>

            <div class="plant-tags">
              ${item.bestFor.map((plant) => `<span class="plant-tag">${escapeHtml(plant)}</span>`).join('')}
            </div>

            <div class="card-footer">
              <span class="value-note">بسته ${escapeHtml(item.sizeTier)}</span>
              <button type="button" class="primary-btn" data-detail-id="${escapeHtml(item.id)}">
                مشاهده جزئیات
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderTable(items) {
  els.catalogContainer.className = 'catalog-table-wrap';
  if (items.length === 0) {
    els.catalogContainer.innerHTML = `
      <div class="empty-state">
        <h3>هیچ کودی با این فیلترها مطابقت ندارد</h3>
        <p>سقف قیمت را افزایش دهید یا عبارت جستجو را پاک کنید.</p>
        <button type="button" class="primary-btn" id="empty-reset-btn">نمایش همه محصولات</button>
      </div>
    `;
    return;
  }

  const primary = state.priorityChain[0];
  const headerSort = (key, label) => {
    const active = primary && primary.key === key;
    const arrow = active ? (primary.dir === 'asc' ? '↑' : '↓') : '↕';
    return `<button type="button" class="th-sort-btn ${active ? 'is-active' : ''}" data-sort-key="${key}">${label} <span>${arrow}</span></button>`;
  };

  els.catalogContainer.innerHTML = `
    <table class="catalog-table">
      <thead>
        <tr>
          <th>رتبه</th>
          <th>محصول</th>
          <th>نوع و شکل</th>
          <th>NPK</th>
          <th>${headerSort('weight', 'وزن')}</th>
          <th>${headerSort('size', 'اندازه')}</th>
          <th>${headerSort('price', 'قیمت')}</th>
          <th>${headerSort('value', 'نرخ ارزش')}</th>
          <th>اقدامات</th>
        </tr>
      </thead>
      <tbody>
        ${items
          .map((item, idx) => {
            const isCompared = state.compareIds.includes(item.id);
            return `
              <tr>
                <td><strong>${toPersianDigits(idx + 1)}</strong></td>
                <td>
                  <div class="table-product-cell">
                    <span class="table-product-name">${escapeHtml(item.name)}</span>
                    <span class="table-product-sub">${escapeHtml(item.bestFor.join(' · '))}</span>
                  </div>
                </td>
                <td>${escapeHtml(item.categoryLabel)}<br /><span class="table-product-sub">${escapeHtml(item.formLabel)}</span></td>
                <td><strong class="ltr-inline">${item.npk.n}-${item.npk.p}-${item.npk.k}</strong></td>
                <td><strong>${escapeHtml(formatWeight(item.weightGrams, state.unitSystem))}</strong></td>
                <td>
                  <strong>${escapeHtml(formatVolume(item, state.unitSystem))}</strong><br />
                  <span class="table-product-sub">${escapeHtml(formatDimensions(item.dimensionsCm, state.unitSystem))}</span>
                </td>
                <td><strong>${escapeHtml(formatPrice(item.priceUsd))}</strong></td>
                <td>${escapeHtml(formatValueRate(item, state.unitSystem))}</td>
                <td>
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="ghost-btn" data-detail-id="${escapeHtml(item.id)}">جزئیات</button>
                    <button type="button" class="ghost-btn" data-compare-id="${escapeHtml(item.id)}">
                      ${isCompared ? '✓ افزوده شد' : '+ مقایسه'}
                    </button>
                  </div>
                </td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    </table>
  `;
}

function renderCompareBar() {
  const selected = state.compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  if (selected.length === 0) {
    els.compareBar.classList.add('is-hidden');
    return;
  }

  els.compareBar.classList.remove('is-hidden');
  els.compareCount.textContent = `${toPersianDigits(selected.length)} از ۳ محصول برای مقایسه انتخاب شده`;
  els.compareNames.textContent = selected.map((p) => p.name).join(' • ');
  els.openCompareModal.disabled = selected.length < 2;
  els.openCompareModal.textContent =
    selected.length < 2 ? 'حداقل ۲ محصول انتخاب کنید' : 'مقایسه کنار هم';
}

function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const isCompared = state.compareIds.includes(product.id);
  els.modalBody.innerHTML = `
    <div class="detail-layout">
      <div class="detail-art-box" style="background:${product.palette.accent};">
        <div class="visual-stage">
          ${renderPackagingSvg(product)}
          ${renderVisualNpk(product)}
        </div>
        <span class="cat-badge cat-badge--${escapeHtml(product.category)}">${escapeHtml(product.categoryLabel)}</span>
        <span class="form-badge">${product.veganCertified ? 'مناسب گیاه‌خواری (وگان)' : 'شامل ترکیبات ارگانیک/معدنی'}</span>
      </div>

      <div>
        <h2 id="modal-title" style="margin:0; font-family: var(--font-serif);">${escapeHtml(product.name)}</h2>
        <p style="margin:4px 0 12px; color:var(--ink-muted);">${escapeHtml(product.subtitle)}</p>
        <p style="margin:0 0 14px; color:var(--ink-body);">${escapeHtml(product.description)}</p>

        <div class="metrics-grid">
          <div class="metric-cell">
            <span class="metric-label">وزن</span>
            <span class="metric-value">${escapeHtml(formatWeight(product.weightGrams, state.unitSystem))}</span>
            <span class="metric-sub">${escapeHtml(product.releaseSpeed)}</span>
          </div>
          <div class="metric-cell">
            <span class="metric-label">اندازه بسته‌بندی</span>
            <span class="metric-value">${escapeHtml(formatVolume(product, state.unitSystem))}</span>
            <span class="metric-sub">${escapeHtml(formatDimensions(product.dimensionsCm, state.unitSystem))}</span>
          </div>
          <div class="metric-cell">
            <span class="metric-label">قیمت</span>
            <span class="metric-value">${escapeHtml(formatPrice(product.priceUsd))}</span>
            <span class="metric-sub">${escapeHtml(formatValueRate(product, state.unitSystem))}</span>
          </div>
        </div>

        <h3 class="detail-section-title">ترکیبات کلیدی</h3>
        <ul class="detail-list">
          ${product.ingredients.map((ing) => `<li>${escapeHtml(ing)}</li>`).join('')}
        </ul>

        <h3 class="detail-section-title">مناسب برای</h3>
        <div class="plant-tags" style="margin-bottom:10px;">
          ${product.bestFor.map((plant) => `<span class="plant-tag">${escapeHtml(plant)}</span>`).join('')}
        </div>

        <h3 class="detail-section-title">نحوه و میزان مصرف</h3>
        <p style="margin:0 0 16px; font-size:0.9rem; color:var(--ink-body);">${escapeHtml(product.applicationRate)}</p>

        <button type="button" class="primary-btn" data-compare-id="${escapeHtml(product.id)}">
          ${isCompared ? 'حذف از مقایسه' : 'افزودن به مقایسه'}
        </button>
      </div>
    </div>
  `;
  els.modalBackdrop.classList.remove('is-hidden');
}

function openCompareModal() {
  const selected = state.compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);
  if (selected.length < 2) return;

  const minWeight = Math.min(...selected.map((p) => p.weightGrams));
  const minVolume = Math.min(...selected.map((p) => getVolumeCm3(p)));
  const minPrice = Math.min(...selected.map((p) => p.priceUsd));
  const minRate = Math.min(...selected.map((p) => getPricePerKg(p)));

  els.modalBody.innerHTML = `
    <h2 id="modal-title" data-compare-modal="true" style="margin:0 0 6px; font-family: var(--font-serif);">مقایسه کنار هم کودها</h2>
    <p style="margin:0 0 12px; color:var(--ink-muted); font-size:0.9rem;">
      مقایسه وزن، اندازه بسته‌بندی، قیمت و به‌صرفه بودن اقتصادی فرمول‌های انتخاب‌شده.
    </p>
    <div style="overflow-x:auto;">
      <table class="compare-table">
        <thead>
          <tr>
            <th>شاخص</th>
            ${selected.map((p) => `<th>${escapeHtml(p.name)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>دسته‌بندی</th>
            ${selected.map((p) => `<td>${escapeHtml(p.categoryLabel)} (${escapeHtml(p.formLabel)})</td>`).join('')}
          </tr>
          <tr>
            <th>نسبت NPK</th>
            ${selected.map((p) => `<td><strong class="ltr-inline">${p.npk.n}-${p.npk.p}-${p.npk.k}</strong></td>`).join('')}
          </tr>
          <tr>
            <th>وزن</th>
            ${selected
              .map(
                (p) => `<td>
                  <strong>${escapeHtml(formatWeight(p.weightGrams, state.unitSystem))}</strong>
                  ${p.weightGrams === minWeight ? '<span class="winner-pill">سبک‌ترین</span>' : ''}
                </td>`
              )
              .join('')}
          </tr>
          <tr>
            <th>اندازه بسته‌بندی</th>
            ${selected
              .map(
                (p) => `<td>
                  <strong>${escapeHtml(formatVolume(p, state.unitSystem))}</strong>
                  <div class="table-product-sub">${escapeHtml(formatDimensions(p.dimensionsCm, state.unitSystem))}</div>
                  ${getVolumeCm3(p) === minVolume ? '<span class="winner-pill">کوچک‌ترین</span>' : ''}
                </td>`
              )
              .join('')}
          </tr>
          <tr>
            <th>قیمت</th>
            ${selected
              .map(
                (p) => `<td>
                  <strong>${escapeHtml(formatPrice(p.priceUsd))}</strong>
                  ${p.priceUsd === minPrice ? '<span class="winner-pill">ارزان‌ترین</span>' : ''}
                </td>`
              )
              .join('')}
          </tr>
          <tr>
            <th>به‌صرفه بودن</th>
            ${selected
              .map(
                (p) => `<td>
                  <strong>${escapeHtml(formatValueRate(p, state.unitSystem))}</strong>
                  ${Math.abs(getPricePerKg(p) - minRate) < 1e-6 ? '<span class="winner-pill">بهترین ارزش</span>' : ''}
                </td>`
              )
              .join('')}
          </tr>
          <tr>
            <th>مناسب برای</th>
            ${selected.map((p) => `<td>${escapeHtml(p.bestFor.join('، '))}</td>`).join('')}
          </tr>
        </tbody>
      </table>
    </div>
  `;
  els.modalBackdrop.classList.remove('is-hidden');
}

function closeModal() {
  els.modalBackdrop.classList.add('is-hidden');
}

function toggleCompare(productId) {
  const index = state.compareIds.indexOf(productId);
  if (index >= 0) {
    state.compareIds.splice(index, 1);
  } else {
    if (state.compareIds.length >= 3) {
      state.compareIds.shift();
    }
    state.compareIds.push(productId);
  }
  render();
  if (!els.modalBackdrop.classList.contains('is-hidden')) {
    const titleEl = document.getElementById('modal-title');
    if (titleEl && titleEl.dataset.compareModal === 'true') {
      openCompareModal();
    } else {
      openProductModal(productId);
    }
  }
}

function resetAllFilters() {
  state.category = 'all';
  state.form = 'all';
  state.priceCap = 'all';
  state.search = '';
  state.priorityChain = structuredClone(DEFAULT_PRIORITY);

  els.searchInput.value = '';
  els.formFilter.value = 'all';
  els.priceCap.value = 'all';
  els.categoryFilters.querySelectorAll('.pill').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.category === 'all');
  });

  render();
}

function render() {
  const items = getFilteredProducts();
  renderHeroStats(items);
  renderSortControls();

  const sortSummary = state.priorityChain
    .map((c) => `${KEY_LABELS[c.key]} (${c.dir === 'asc' ? 'کم به زیاد' : 'زیاد به کم'})`)
    .join(' ← ');

  els.resultsMeta.innerHTML = `
    <span>نمایش <strong>${toPersianDigits(items.length)}</strong> محصول</span>
    <span>مرتب‌شده بر اساس: <strong>${escapeHtml(sortSummary)}</strong></span>
  `;

  if (state.viewMode === 'table') {
    renderTable(items);
  } else {
    renderGrid(items);
  }
  renderCompareBar();
}

function bindEvents() {
  els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    render();
  });

  els.categoryFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    els.categoryFilters.querySelectorAll('.pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill === btn);
    });
    render();
  });

  els.formFilter.addEventListener('change', (e) => {
    state.form = e.target.value;
    render();
  });

  els.priceCap.addEventListener('change', (e) => {
    state.priceCap = e.target.value;
    render();
  });

  els.sortButtons.forEach((btn) => {
    btn.addEventListener('click', () => setPrimarySort(btn.dataset.sortKey));
  });

  els.priorityChain.addEventListener('click', (e) => {
    const flipBtn = e.target.closest('[data-flip]');
    if (flipBtn) {
      flipCriterionDir(Number(flipBtn.dataset.flip));
      return;
    }
    const promoteBtn = e.target.closest('[data-promote]');
    if (promoteBtn) {
      promoteCriterion(Number(promoteBtn.dataset.promote));
    }
  });

  els.resetControls.addEventListener('click', resetAllFilters);

  els.unitButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.unitSystem = btn.dataset.unit;
      els.unitButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  els.viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.viewMode = btn.dataset.view;
      els.viewButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  document.addEventListener('click', (e) => {
    const sortHeaderBtn = e.target.closest('.th-sort-btn[data-sort-key]');
    if (sortHeaderBtn) {
      setPrimarySort(sortHeaderBtn.dataset.sortKey);
      return;
    }

    const detailBtn = e.target.closest('[data-detail-id]');
    if (detailBtn) {
      openProductModal(detailBtn.dataset.detailId);
      return;
    }

    const compareBtn = e.target.closest('[data-compare-id]');
    if (compareBtn) {
      toggleCompare(compareBtn.dataset.compareId);
      return;
    }

    if (e.target.id === 'empty-reset-btn') {
      resetAllFilters();
    }
  });

  els.openCompareModal.addEventListener('click', openCompareModal);
  els.clearCompare.addEventListener('click', () => {
    state.compareIds = [];
    render();
  });
  els.modalClose.addEventListener('click', closeModal);
  els.modalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.modalBackdrop) {
      closeModal();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });
}

bindEvents();
render();
