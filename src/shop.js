import { categories, products } from './products.js'
import { getLanguage, getLocale, onLanguageChange, t } from './locale.js'
import { loadProductView } from './load-product-view.js'

const byId = new Map(products.map((product) => [product.id, product]))
const storageKey = 'spuchenka.cart.v2'
const productRoute = '#product/'
const sortOptions = ['featured', 'priceAsc', 'priceDesc', 'nameAsc']
const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const closeIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const spinIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.9 8a6.3 6.3 0 1 0 .3 3.1M16 3.8v4.5h-4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const searchIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m12.1 12.1 3.6 3.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'

function html(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char])
}

function picture(id, view = 0) {
  return byId.get(id).images[view]
}

function detailHash(id) {
  return productRoute + id
}

function localize(product) {
  return { ...product, ...product.copy?.[getLanguage()] }
}

function photoLabels(product) {
  const labels = product.mediaLabels?.[getLanguage()] ?? product.mediaLabels
  const count = Number.isInteger(product.photoCount) && product.photoCount > 0 ? product.photoCount : 5
  return Array.from({ length: count }, (_, index) => Array.isArray(labels) && labels[index]
    ? labels[index]
    : t('shop.photo', { count: index + 1 }))
}

function photoSource(product) {
  const source = product.source
  if (!source) return ''
  try {
    const url = new URL(typeof source === 'string' ? source : source.url)
    if (url.protocol !== 'https:') return ''
    const label = typeof source === 'string' ? '' : source.label
    const name = typeof label === 'object' ? label?.[getLanguage()] : label
    return `<a class="sp-product-source" href="${html(url.href)}" target="_blank" rel="noopener noreferrer">${html(t('shop.source'))}${name ? ` · ${html(name)}` : ''} ${arrow}</a>`
  } catch {
    return ''
  }
}

function readCart() {
  try {
    return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(storageKey) || '{}'))
      .filter(([id, count]) => byId.has(id) && Number.isInteger(count) && count > 0 && count <= 99))
  } catch {
    return {}
  }
}

function normalize(value) {
  return value.toLocaleLowerCase(getLocale()).replaceAll('ё', 'е').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replaceAll('ł', 'l')
}

function modal(className, titleId) {
  const element = document.createElement('dialog')
  element.className = 'sp-modal ' + className
  element.setAttribute('aria-labelledby', titleId)
  document.body.append(element)
  return element
}

export function initShop() {
  const catalog = document.getElementById('catalog')
  if (!catalog) return

  const filters = ['all', ...categories.filter(({ id }) => id !== 'all').map(({ id }) => id)]
  let selectedCategory = 'all'
  let sortOrder = 'featured'
  let currency
  let plural
  let collator
  let cart = readCart()
  let currentProduct = null
  let currentView = 0
  let currentLabels = []
  let viewer = null
  let viewerRequested = false
  let renderVersion = 0
  let viewerUnavailable = false
  let cartPage = 'cart'
  let inquiryFromCart = false
  let preparedInquiry = null
  const inquiryDrafts = {
    general: { name: '', email: '', message: '' },
    cart: { name: '', email: '', message: '' },
  }

  function formatters() {
    const locale = getLocale()
    currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'PLN' })
    plural = new Intl.PluralRules(locale)
    collator = new Intl.Collator(locale, { sensitivity: 'base', numeric: true })
  }

  catalog.classList.add('sp-shop')
  catalog.setAttribute('aria-labelledby', 'sp-catalog-title')
  catalog.innerHTML = `<div class="sp-shop-inner">
    <div class="sp-shop-title">
      <h2 id="sp-catalog-title"><span data-sp-trans="shop.title"></span></h2>
      <form role="search" class="sp-search">
        ${searchIcon}
        <label class="sp-visually-hidden" for="sp-search" data-sp-trans="shop.search"></label>
        <input id="sp-search" type="search" autocomplete="off">
        <button type="button" data-clear-search hidden>${closeIcon}</button>
      </form>
    </div>
    <div class="sp-shop-tools sp-catalog-bar">
      <div class="sp-filters" role="group">
        ${filters.map((id) => `<button type="button" data-sp-filter="${html(id)}" data-sp-trans="shop.${html(id)}" aria-controls="sp-catalog-grid" aria-pressed="${id === 'all'}"></button>`).join('')}
      </div>
      <div class="sp-shop-controls sp-catalog-options">
        <p class="sp-count" role="status" data-sp-result-count></p>
        <label class="sp-sort"><span data-sp-trans="shop.sort"></span><select aria-controls="sp-catalog-grid">
          ${sortOptions.map((id) => `<option value="${id}" data-sp-trans="shop.${id}"></option>`).join('')}
        </select></label>
      </div>
    </div>
    <ul class="sp-product-grid" id="sp-catalog-grid"></ul>
    <div class="sp-empty" data-sp-no-results hidden>
      <p data-sp-trans="shop.noResults"></p>
      <button type="button" class="sp-text-action" data-reset-catalog><span data-sp-trans="shop.clearFilters"></span> ${arrow}</button>
    </div>
  </div>`

  const grid = catalog.querySelector('.sp-product-grid')
  const input = catalog.querySelector('#sp-search')
  const sort = catalog.querySelector('.sp-sort select')
  const detail = modal('sp-product-dialog', 'sp-product-title')
  detail.dataset.productDialog = ''
  const drawer = modal('sp-cart-dialog', 'sp-cart-title')
  drawer.dataset.cartDialog = ''

  function translateCatalog() {
    catalog.querySelectorAll('[data-sp-trans]').forEach((node) => { node.textContent = t(node.dataset.spTrans) })
    input.placeholder = t('shop.search')
    catalog.querySelector('[data-clear-search]').setAttribute('aria-label', t('shop.clearSearch'))
    catalog.querySelector('.sp-filters').setAttribute('aria-label', t('shop.categories'))
  }

  function renderCatalog() {
    const words = normalize(input.value.trim()).split(/\s+/).filter(Boolean)
    const matching = products.map(localize).filter((product) => {
      const searchable = normalize([product.name, product.brand, product.categoryLabel, product.variant, product.size, product.description].join(' '))
      return (selectedCategory === 'all' || product.category === selectedCategory)
        && words.every((word) => searchable.includes(word))
    })
    if (sortOrder === 'priceAsc') matching.sort((a, b) => a.price - b.price)
    if (sortOrder === 'priceDesc') matching.sort((a, b) => b.price - a.price)
    if (sortOrder === 'nameAsc') matching.sort((a, b) => collator.compare(a.name, b.name))

    grid.innerHTML = matching.map((product, index) => `<li data-product-card="${product.id}">
      <a class="sp-product-card" href="${detailHash(product.id)}" aria-label="${html([product.brand, product.name, currency.format(product.price)].filter(Boolean).join(', '))}">
        <span class="sp-card-media">
          <img src="${picture(product.id)}" alt="" width="800" height="800" loading="${index < 4 ? 'eager' : 'lazy'}" decoding="async">
          <span class="sp-card-arrow" aria-hidden="true">${arrow}</span>
        </span>
        <span class="sp-card-info">
          <strong>${html(product.name)}</strong>
          <span class="sp-card-price">${currency.format(product.price)}</span>
          <span class="sp-card-meta">${html([product.brand, product.variant, product.size].filter(Boolean).join(' · '))}</span>
        </span>
      </a>
    </li>`).join('')
    const resultPlural = plural.select(matching.length)
    catalog.querySelector('[data-sp-result-count]').textContent = t(`shop.results.${resultPlural === 'many' ? 'other' : resultPlural}`, { count: matching.length })
    catalog.querySelector('[data-sp-no-results]').hidden = matching.length !== 0
    catalog.querySelector('[data-clear-search]').hidden = !input.value
    catalog.querySelectorAll('[data-sp-filter]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.spFilter === selectedCategory))
    })
    document.querySelectorAll('.store-nav [data-shop-category]').forEach((link) => {
      if (link.dataset.shopCategory === selectedCategory) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }

  function syncCartCount() {
    const count = Object.values(cart).reduce((sum, units) => sum + units, 0)
    document.querySelectorAll('[data-cart-count]').forEach((label) => { label.textContent = count })
    document.querySelectorAll('button[data-open-cart]:not(.sp-product-cart)').forEach((button) => {
      button.setAttribute('aria-label', t('shop.cartCount', { count }))
    })
  }

  function saveCart() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart))
    } catch {
      // Keep in-memory cart available when storage is restricted.
    }
    syncCartCount()
  }

  function cartEntries() {
    return products.filter((product) => cart[product.id]).map((product) => ({
      product, quantity: cart[product.id], total: product.price * cart[product.id],
    }))
  }

  function subtotal(entries) {
    return entries.reduce((sum, line) => sum + line.total, 0)
  }

  function updateScrollLock() {
    document.documentElement.classList.toggle('sp-modal-open', detail.open || drawer.open)
  }

  function clearViewer() {
    renderVersion += 1
    viewer?.dispose()
    viewer = null
    viewerRequested = false
  }

  function syncViewerControls() {
    const stage = detail.querySelector('[data-sp-viewer]')
    if (!stage) return
    const button = detail.querySelector('[data-sp-spin-activate]')
    button.hidden = !currentProduct?.model || viewerUnavailable
    button.setAttribute('aria-pressed', String(Boolean(viewer)))
    button.disabled = viewerRequested && !viewer
    button.querySelector('span').textContent = t(viewer ? 'shop.modelOff' : viewerRequested ? 'shop.modelLoading' : 'shop.modelOn')
    stage.querySelector('[data-sp-turn-controls]').hidden = !viewer
    if (viewer) {
      stage.dataset.ready = ''
      stage.tabIndex = 0
    } else {
      delete stage.dataset.ready
      stage.removeAttribute('tabindex')
    }
  }

  function toggleViewer() {
    if (!currentProduct?.model || viewerUnavailable || (viewerRequested && !viewer)) return
    const stage = detail.querySelector('[data-sp-viewer]')
    const activation = detail.querySelector('[data-sp-spin-activate]')
    const status = stage.querySelector('[data-sp-spin-status]')
    if (viewer) {
      clearViewer()
      syncViewerControls()
      status.textContent = ''
      return
    }
    const activationFocused = document.activeElement === activation
    viewerRequested = true
    syncViewerControls()
    status.textContent = t('shop.modelLoading')
    const token = ++renderVersion
    const model = currentProduct.model
    function fallback() {
      if (token !== renderVersion) return
      const lostFocus = stage.contains(document.activeElement) || [activation, document.body].includes(document.activeElement)
      clearViewer()
      viewerUnavailable = true
      syncViewerControls()
      status.textContent = t('shop.modelUnavailable')
      if (lostFocus) detail.querySelector('[aria-selected="true"]').focus({ preventScroll: true })
    }
    loadProductView().then(({ mountProductView }) => {
      if (token !== renderVersion || !detail.open) return
      try {
        viewer = mountProductView(stage, model, fallback)
        syncViewerControls()
        status.textContent = t('shop.modelNote')
        if (activationFocused && (document.activeElement === activation || document.activeElement === document.body) && !drawer.open) {
          stage.focus({ preventScroll: true })
        }
      } catch {
        fallback()
      }
    }).catch(fallback)
  }

  function selectFrame(index) {
    if (!currentProduct || currentView === index || !currentLabels[index]) return
    clearViewer()
    currentView = index
    const stage = detail.querySelector('[data-sp-viewer]')
    const photo = stage.querySelector('img')
    photo.src = picture(currentProduct.id, index)
    photo.alt = `${localize(currentProduct).name} — ${currentLabels[index]}`
    stage.querySelector('[data-sp-spin-status]').textContent = ''
    detail.querySelectorAll('[data-gallery-view]').forEach((control) => {
      const selected = Number(control.dataset.galleryView) === index
      control.setAttribute('aria-selected', String(selected))
      control.tabIndex = selected ? 0 : -1
    })
    stage.setAttribute('aria-labelledby', 'sp-gallery-view-' + index)
    syncViewerControls()
  }

  function renderProduct() {
    const product = localize(currentProduct)
    currentLabels = photoLabels(product)
    clearViewer()
    detail.innerHTML = `<div class="sp-product-close-rail">
      <button type="button" class="sp-dialog-close" data-close-product aria-label="${html(t('shop.closeProduct'))}">${closeIcon}</button>
    </div>
    <div class="sp-product-sheet">
      <div class="sp-gallery">
        <div id="sp-product-media" class="sp-gallery-stage" data-sp-viewer role="tabpanel" aria-labelledby="sp-gallery-view-${currentView}">
          <img src="${picture(product.id, currentView)}" alt="${html(product.name)} — ${html(currentLabels[currentView])}" width="800" height="800" data-sp-main-image>
          <div class="sp-turn-controls" data-sp-turn-controls hidden>
            <span>${spinIcon} ${html(t('shop.modelNote'))} · ${html(t('shop.modelDrag'))}</span>
            <div>
              <button type="button" data-sp-turn="-1" aria-label="${html(t('shop.modelLeft'))}">${arrow}</button>
              <button type="button" data-sp-turn="1" aria-label="${html(t('shop.modelRight'))}">${arrow}</button>
            </div>
          </div>
          <span class="sp-visually-hidden" data-sp-spin-status role="status"></span>
        </div>
        <div class="sp-gallery-thumbs" role="tablist" aria-label="${html(t('shop.viewPhotos'))}">
          ${currentLabels.map((name, index) => `<button id="sp-gallery-view-${index}" type="button" role="tab" data-gallery-view="${index}" aria-label="${html(name)}" aria-selected="${index === currentView}" aria-controls="sp-product-media" tabindex="${index === currentView ? 0 : -1}">
            <img src="${picture(product.id, index)}" alt="" width="96" height="96" decoding="async">
          </button>`).join('')}
        </div>
        <button type="button" class="sp-spin-toggle" data-sp-spin-activate aria-controls="sp-product-media" aria-pressed="false" hidden>${spinIcon} <span>${html(t('shop.modelOn'))}</span></button>
      </div>
      <div class="sp-product-copy">
        <h2 id="sp-product-title" tabindex="-1">${html(product.name)}</h2>
        <p class="sp-product-meta">${html([product.brand, product.variant, product.size].filter(Boolean).join(' · '))}</p>
        <p class="sp-product-price">${currency.format(product.price)}</p>
        <p class="sp-price-note">${html(t('shop.priceNote'))}</p>
        <p class="sp-product-description">${html(product.description)}</p>
        <button type="button" class="sp-primary" data-add-to-cart="${product.id}">${html(t('shop.add'))} ${arrow}</button>
        <p class="sp-add-live" data-sp-add-status role="status"></p>
        <button type="button" class="sp-text-action sp-product-cart" data-open-cart ${cart[product.id] ? '' : 'hidden'}>${html(t('shop.seeCart'))} ${arrow}</button>
        ${product.details?.length ? `<details class="sp-product-spec">
          <summary>${html(t('shop.details'))}</summary>
          <ul>${product.details.map((item) => `<li>${html(item)}</li>`).join('')}</ul>
        </details>` : ''}
        ${photoSource(product)}
      </div>
    </div>`
    syncViewerControls()
  }

  function openProduct(product) {
    if (currentProduct?.id === product.id && detail.open) return
    currentProduct = product
    currentView = 0
    viewerUnavailable = false
    renderProduct()
    if (!detail.open) detail.showModal()
    detail.querySelector('#sp-product-title').focus({ preventScroll: true })
    detail.scrollTop = 0
    updateScrollLock()
  }

  function hideProduct() {
    clearViewer()
    currentProduct = null
    if (detail.open) detail.close()
    updateScrollLock()
  }

  function closeProduct() {
    hideProduct()
    if (!location.hash.startsWith(productRoute)) return
    if (history.state?.spProduct === location.hash) history.back()
    else history.replaceState(null, '', '#catalog')
  }

  function readRoute() {
    const product = byId.get(location.hash.slice(productRoute.length))
    if (location.hash.startsWith(productRoute) && product) openProduct(product)
    else if (detail.open) hideProduct()
  }

  function totals(entries) {
    return `<dl class="sp-totals">
      <div><dt>${html(t('shop.subtotal'))}</dt><dd>${currency.format(subtotal(entries))}</dd></div>
    </dl>`
  }

  function activeDraft() {
    return inquiryDrafts[inquiryFromCart ? 'cart' : 'general']
  }

  function downloadInquiry() {
    if (!preparedInquiry) return
    const { name, email, message, entries } = preparedInquiry
    const lines = [
      `Spuchenka | ${t('shop.inquiry')}`,
      `${t('shop.inquiryName')}: ${name}`,
      `${t('shop.inquiryEmail')}: ${email}`,
    ]
    if (message) lines.push('', `${t('shop.inquiryMessage')}:`, message)
    if (entries.length) {
      lines.push('')
      for (const { product, quantity, total } of entries) {
        const localized = localize(product)
        lines.push(`${quantity} × ${[localized.brand, localized.name, localized.variant, localized.size].filter(Boolean).join(' · ')} — ${currency.format(total)}`)
      }
      lines.push(`${t('shop.subtotal')}: ${currency.format(subtotal(entries))} (${t('shop.priceNote')})`)
    }
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'spuchenka-inquiry.txt'
    drawer.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
  }

  function renderDrawer(focusControl) {
    const entries = cartEntries()
    const title = { cart: 'shop.cart', inquiry: 'shop.inquiry', confirmation: 'shop.inquiryReady' }[cartPage]
    let content

    if (cartPage === 'confirmation') {
      content = `<div class="sp-cart-empty">
        <p>${html(t('shop.inquiryResult'))}</p>
        <div class="sp-request-actions">
          <button type="button" class="sp-primary" data-download-inquiry>${html(t('shop.inquiryDownload'))} ${arrow}</button>
          <button type="button" class="sp-text-action" data-close-cart>${html(t('shop.returnToShop'))}</button>
        </div>
      </div>`
    } else if (cartPage === 'inquiry') {
      const draft = activeDraft()
      content = `<form class="sp-checkout" id="sp-inquiry">
        ${inquiryFromCart ? `<button type="button" class="sp-text-action" data-back-cart>${arrow} ${html(t('shop.backToCart'))}</button>` : ''}
        <p class="sp-demo-note">${html(t('shop.inquiryNote'))}</p>
        <label>${html(t('shop.inquiryName'))}<input name="name" value="${html(draft.name)}" autocomplete="name" required maxlength="90"></label>
        <label>${html(t('shop.inquiryEmail'))}<input name="email" type="email" value="${html(draft.email)}" autocomplete="email" required maxlength="120"></label>
        <label>${html(t(inquiryFromCart ? 'shop.inquiryOptional' : 'shop.inquiryMessage'))}<textarea name="message" rows="4" maxlength="1000" ${inquiryFromCart ? '' : 'required'}>${html(draft.message)}</textarea></label>
        ${inquiryFromCart ? totals(entries) : ''}
        <button type="submit" class="sp-primary">${html(t('shop.inquiryAction'))} ${arrow}</button>
      </form>`
    } else if (!entries.length) {
      content = `<div class="sp-cart-empty">
        <p>${html(t('shop.emptyCart'))}</p>
        <a href="#catalog" class="sp-primary" data-shop-browse>${html(t('shop.browse'))} ${arrow}</a>
      </div>`
    } else {
      content = `<ul class="sp-cart-items">
        ${entries.map(({ product: item, quantity, total }) => {
          const product = localize(item)
          return `<li class="sp-cart-line">
          <img src="${picture(product.id)}" alt="" width="80" height="80">
          <div class="sp-cart-line-info">
            <strong>${html(product.name)}</strong>
            <span>${html([product.brand, product.variant, product.size].filter(Boolean).join(' · '))}</span>
            <div class="sp-quantity" role="group" aria-label="${html(t('shop.quantity', { name: product.name }))}">
              <button type="button" data-quantity="-1" data-cart-id="${product.id}" aria-label="${html(t('shop.fewer', { name: product.name }))}" ${quantity === 1 ? 'disabled' : ''}>−</button>
              <span>${quantity}</span>
              <button type="button" data-quantity="1" data-cart-id="${product.id}" aria-label="${html(t('shop.more', { name: product.name }))}" ${quantity === 99 ? 'disabled' : ''}>+</button>
            </div>
          </div>
          <div class="sp-cart-line-price">
            <strong>${currency.format(total)}</strong>
            <button type="button" data-remove-item="${product.id}" aria-label="${html(t('shop.removeProduct', { name: product.name }))}">${html(t('shop.remove'))}</button>
          </div>
        </li>`
        }).join('')}
      </ul>
      <div class="sp-cart-bottom">
        ${totals(entries)}
        <button type="button" class="sp-primary" data-checkout>${html(t('shop.inquiryAction'))} ${arrow}</button>
      </div>`
    }

    drawer.innerHTML = `<div class="sp-drawer">
      <div class="sp-drawer-header">
        <h2 id="sp-cart-title" tabindex="-1">${html(t(title))}</h2>
        <button type="button" class="sp-dialog-close" data-close-cart aria-label="${html(t('shop.closeCart'))}">${closeIcon}</button>
      </div>
      <div class="sp-drawer-content">${content}</div>
    </div>`
    if (focusControl && drawer.open) {
      const restored = drawer.querySelector(focusControl)
      ;(restored && !restored.disabled ? restored : drawer.querySelector('#sp-cart-title')).focus()
    }
  }

  function openDrawer(page) {
    if (drawer.open) return
    cartPage = page
    inquiryFromCart = false
    renderDrawer()
    drawer.showModal()
    drawer.querySelector('#sp-cart-title').focus({ preventScroll: true })
    updateScrollLock()
  }

  function openCart() {
    openDrawer('cart')
  }

  function goToCartPage(page) {
    cartPage = page
    renderDrawer('#sp-cart-title')
    drawer.scrollTop = 0
  }

  function showProductCartQuantity(id) {
    if (currentProduct?.id !== id || !detail.open) return
    const status = detail.querySelector('[data-sp-add-status]')
    status.textContent = cart[id] ? t('shop.added', { count: cart[id] }) : ''
    detail.querySelector('.sp-product-cart').hidden = !cart[id]
  }

  // Add one unit per distinct catalog ID and persist the whole selection together.
  // Returns the number actually added without changing the open dialog.
  function addSet(ids) {
    if (!Array.isArray(ids)) return 0
    const nextCart = { ...cart }
    const changed = []
    for (const id of new Set(ids)) {
      if (!byId.has(id) || (nextCart[id] || 0) >= 99) continue
      nextCart[id] = (nextCart[id] || 0) + 1
      changed.push(id)
    }
    if (!changed.length) return 0
    cart = nextCart
    saveCart()
    if (changed.includes(currentProduct?.id)) showProductCartQuantity(currentProduct.id)
    if (drawer.open && cartPage === 'cart') renderDrawer('#sp-cart-title')
    else if (drawer.open && cartPage === 'inquiry' && inquiryFromCart) {
      drawer.querySelector('.sp-totals').outerHTML = totals(cartEntries())
    }
    return changed.length
  }

  function updateCartLine(button) {
    const id = button.dataset.cartId
    const change = Number(button.dataset.quantity)
    cart[id] = Math.min(99, Math.max(1, cart[id] + change))
    saveCart()
    renderDrawer(`[data-cart-id="${id}"][data-quantity="${change}"]`)
  }

  catalog.querySelector('.sp-search').addEventListener('submit', (event) => event.preventDefault())
  input.addEventListener('input', renderCatalog)
  sort.addEventListener('change', () => {
    sortOrder = sort.value
    renderCatalog()
  })
  catalog.addEventListener('click', (event) => {
    const button = event.target.closest('button')
    if (!button) return
    if (button.hasAttribute('data-clear-search') || button.hasAttribute('data-reset-catalog')) {
      input.value = ''
      if (button.hasAttribute('data-reset-catalog')) {
        selectedCategory = 'all'
        sort.value = sortOrder = 'featured'
      }
      input.focus()
    } else if (button.dataset.spFilter) {
      selectedCategory = button.dataset.spFilter
    }
    renderCatalog()
  })

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented) return
    const inquiryOpener = event.target.closest('[data-open-inquiry]')
    if (inquiryOpener) {
      event.preventDefault()
      openDrawer('inquiry')
      return
    }
    const opener = event.target.closest('[data-open-cart]')
    if (opener) {
      event.preventDefault()
      openCart()
      return
    }
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const nav = event.target.closest('a[data-shop-category]')
    if (nav && filters.includes(nav.dataset.shopCategory)) {
      selectedCategory = nav.dataset.shopCategory
      input.value = ''
      renderCatalog()
      return
    }
    const link = event.target.closest(`a[href^="${productRoute}"]`)
    if (!link) return
    const route = link.getAttribute('href')
    if (!byId.has(route.slice(productRoute.length))) return
    event.preventDefault()
    if (location.hash !== route) history.pushState({ spProduct: route }, '', route)
    readRoute()
  })

  detail.addEventListener('click', (event) => {
    if (event.target === detail) {
      closeProduct()
      return
    }
    const button = event.target.closest('button')
    if (!button) return
    if (button.hasAttribute('data-close-product')) closeProduct()
    else if (button.hasAttribute('data-gallery-view')) selectFrame(Number(button.dataset.galleryView))
    else if (button.hasAttribute('data-sp-spin-activate')) toggleViewer()
    else if (button.hasAttribute('data-sp-turn')) viewer?.turn(Number(button.dataset.spTurn))
    else if (button.dataset.addToCart) {
      if (!addSet([button.dataset.addToCart])) showProductCartQuantity(button.dataset.addToCart)
    }
  })
  detail.addEventListener('cancel', (event) => {
    event.preventDefault()
    closeProduct()
  })
  detail.addEventListener('keydown', (event) => {
    const tab = event.target.closest('[data-gallery-view]')
    if (!tab) return
    const index = Number(tab.dataset.galleryView)
    const last = currentLabels.length - 1
    const next = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    selectFrame(next)
    detail.querySelector(`[data-gallery-view="${next}"]`).focus()
  })

  drawer.addEventListener('click', (event) => {
    const control = event.target.closest('button, a')
    if (event.target === drawer || control?.hasAttribute('data-close-cart')) drawer.close()
    if (!control) return
    if (control.hasAttribute('data-shop-browse')) {
      drawer.close()
      if (detail.open) hideProduct()
    } else if (control.hasAttribute('data-quantity')) updateCartLine(control)
    else if (control.dataset.removeItem) {
      delete cart[control.dataset.removeItem]
      saveCart()
      renderDrawer('#sp-cart-title')
    } else if (control.hasAttribute('data-checkout')) {
      inquiryFromCart = true
      goToCartPage('inquiry')
    } else if (control.hasAttribute('data-back-cart')) goToCartPage('cart')
    else if (control.hasAttribute('data-download-inquiry')) downloadInquiry()
  })
  drawer.addEventListener('input', (event) => {
    const draft = activeDraft()
    const field = event.target
    if (cartPage === 'inquiry' && Object.hasOwn(draft, field.name)) {
      field.setCustomValidity('')
      draft[field.name] = field.value
    }
  })
  drawer.addEventListener('submit', (event) => {
    if (event.target.id !== 'sp-inquiry') return
    event.preventDefault()
    const values = new FormData(event.target)
    const name = String(values.get('name') || '').trim()
    const email = String(values.get('email') || '').trim()
    const message = String(values.get('message') || '').trim()
    const entries = inquiryFromCart ? cartEntries() : []
    if (inquiryFromCart && !entries.length) return goToCartPage('cart')
    if (!name || (!inquiryFromCart && !message)) {
      const missing = event.target.elements.namedItem(name ? 'message' : 'name')
      missing.setCustomValidity(t('shop.required'))
      missing.reportValidity()
      return
    }
    preparedInquiry = { name, email, message, entries }
    goToCartPage('confirmation')
  })
  drawer.addEventListener('close', updateScrollLock)
  window.addEventListener('hashchange', readRoute)
  window.addEventListener('popstate', readRoute)

  function translateShop() {
    formatters()
    translateCatalog()
    renderCatalog()
    syncCartCount()
    if (detail.open) renderProduct()
    if (drawer.open) renderDrawer()
  }

  onLanguageChange(translateShop)
  translateShop()
  readRoute()
  return { addSet, openCart }
}
