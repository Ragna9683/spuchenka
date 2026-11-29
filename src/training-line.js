import { products } from './products.js'
import { getLocale, onLanguageChange, t } from './locale.js'

const productsById = new Map(products.map((product) => [product.id, product]))
const steps = ['prepare', 'train', 'finish']
const presets = {
  strength: {
    path: 'M-35 227 H96 C126 227 141 199 166 199 H316 C370 199 381 109 438 109 H702 C756 109 765 243 830 243 H1235',
    choices: [
      ['g-knee-sleeves', 'g-wrist-wraps', 'bands'],
      ['g-kettlebell', 'g-dumbbell', 'g-belt', 'lifting-straps'],
      ['g-foam-roller', 'g-massage-balls', 'bottle'],
    ],
  },
  cardio: {
    path: 'M-35 244 H85 C137 244 142 180 198 180 H329 C383 180 381 74 446 74 H726 C781 74 760 258 830 258 H1235',
    choices: [
      ['bottle', 'g-training-bag'],
      ['jump-rope', 'g-kettlebell', 'g-mat'],
      ['g-massage-balls', 'g-foam-roller', 'shaker'],
    ],
  },
  mobility: {
    path: 'M-35 217 H138 C206 217 199 277 268 277 H362 C414 277 426 148 494 148 H693 C757 148 760 215 828 215 H1235',
    choices: [
      ['g-mat', 'bottle'],
      ['bands', 'g-parallettes'],
      ['g-foam-roller', 'g-massage-balls', 'shaker'],
    ],
  },
}

const arrowIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const productIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 15 15 5M7 5h8v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

export function initTrainingLine({ addSet, openCart }) {
  const section = document.getElementById('training-line')
  if (!section) return

  const modeNames = Object.keys(presets)
  const choices = Object.fromEntries(modeNames.map((name) => [name,
    presets[name].choices.map((slot) => slot.filter((id) => productsById.has(id))),
  ]))
  const selections = Object.fromEntries(modeNames.map((name) => [name, choices[name].map((slot) => slot[0] || '')]))
  let mode = 'strength'
  let feedback = null
  let routeAnimation
  let laneAnimation
  const motion = matchMedia('(prefers-reduced-motion: reduce)')

  section.setAttribute('aria-labelledby', 'training-line-title')
  section.innerHTML = `
    <div class="training-inner">
      <div class="training-head">
        <h2 id="training-line-title" data-line-copy="line.title"></h2>
        <div class="training-intro">
          <p data-line-copy="line.intro"></p>
          <div class="training-modes" role="group">
            ${modeNames.map((name) => `<button type="button" data-training-mode="${name}" data-line-copy="line.${name}" aria-pressed="false"></button>`).join('')}
          </div>
        </div>
      </div>
      <div class="training-stage" data-training-stage>
        <svg class="training-track" viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden="true">
          <path class="training-track-edge" vector-effect="non-scaling-stroke"></path>
          <path class="training-track-base" vector-effect="non-scaling-stroke"></path>
          <path class="training-track-progress" pathLength="1" vector-effect="non-scaling-stroke"></path>
        </svg>
        <ol class="training-stops">
          ${steps.map((step, index) => `
            <li class="training-stop">
              <h3><span aria-hidden="true">0${index + 1}</span><span data-line-copy="line.${step}"></span></h3>
              <div class="training-media">
                <a class="training-photo" data-training-product>
                  <span class="training-photo-image"></span>
                  <span class="training-photo-link">${productIcon}</span>
                </a>
                <span class="training-empty" data-line-copy="line.empty" hidden></span>
              </div>
              <div class="training-item">
                <select data-training-choice="${index}"></select>
                <div class="training-product-meta">
                  <span class="training-brand"></span>
                  <span class="training-price"></span>
                </div>
              </div>
            </li>`).join('')}
        </ol>
      </div>
      <div class="training-summary">
        <div class="training-total"><span data-line-copy="line.total"></span><strong data-training-total></strong></div>
        <div class="training-actions">
          <button class="training-add" type="button" data-training-add><span data-line-copy="line.add"></span>${arrowIcon}</button>
          <button class="training-cart" type="button" data-training-cart data-line-copy="line.cart" hidden></button>
          <p class="training-feedback" role="status"></p>
        </div>
      </div>
    </div>`

  const stage = section.querySelector('[data-training-stage]')
  const lane = stage.querySelector('.training-stops')
  const pathLayers = [...stage.querySelectorAll('.training-track path')]
  const progress = stage.querySelector('.training-track-progress')
  const modes = [...section.querySelectorAll('[data-training-mode]')]
  const modeGroup = section.querySelector('.training-modes')
  const total = section.querySelector('[data-training-total]')
  const add = section.querySelector('[data-training-add]')
  const cart = section.querySelector('[data-training-cart]')
  const message = section.querySelector('.training-feedback')
  const slots = [...section.querySelectorAll('.training-stop')].map((stop) => ({
    select: stop.querySelector('select'),
    photo: stop.querySelector('.training-photo'),
    image: stop.querySelector('.training-photo-image'),
    empty: stop.querySelector('.training-empty'),
    brand: stop.querySelector('.training-brand'),
    price: stop.querySelector('.training-price'),
  }))
  let money

  function showFeedback() {
    message.textContent = feedback ? t(feedback.key, feedback.params) : ''
  }

  function renderTotal() {
    const selected = selections[mode].filter(Boolean)
    const subtotal = selected.reduce((sum, id) => sum + productsById.get(id).price, 0)
    total.textContent = money.format(subtotal)
    add.disabled = selected.length === 0
    if (add.disabled) message.textContent = t('line.emptyCart')
    else showFeedback()
  }

  function renderProduct(index, animated) {
    const slot = slots[index]
    const id = selections[mode][index]
    const product = productsById.get(id)
    slot.empty.hidden = Boolean(product)
    slot.photo.hidden = !product
    slot.brand.textContent = product?.brand || ''
    slot.price.textContent = product ? money.format(product.price) : ''
    if (!product) return

    slot.photo.href = '#product/' + id
    slot.photo.setAttribute('aria-label', t('line.details', { name: product.name }))
    if (slot.image.dataset.item === id) return

    const photo = document.createElement('img')
    photo.src = product.images[0]
    photo.alt = ''
    photo.width = 960
    photo.height = 960
    photo.decoding = 'async'
    photo.loading = animated ? 'eager' : 'lazy'
    if (animated) photo.className = 'training-photo-enter'
    slot.image.replaceChildren(photo)
    slot.image.dataset.item = id
  }

  function renderSlots(animated) {
    slots.forEach(({ select }, index) => {
      const options = choices[mode][index].map((id) => new Option(productsById.get(id).name, id))
      select.replaceChildren(...options, new Option(t('line.skip'), ''))
      select.value = selections[mode][index]
      select.setAttribute('aria-label', t('line.choose', { step: t('line.' + steps[index]) }))
      renderProduct(index, animated)
    })
    renderTotal()
  }

  function playTrack() {
    routeAnimation?.cancel()
    laneAnimation?.cancel()
    if (motion.matches) return
    routeAnimation = progress.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 790,
      easing: 'cubic-bezier(.2,.75,.2,1)',
    })
    laneAnimation = lane.animate([{ '--line-draw': 0 }, { '--line-draw': 1 }], {
      duration: 630,
      easing: 'cubic-bezier(.2,.75,.2,1)',
    })
  }

  function showMode(animated) {
    for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.trainingMode === mode))
    for (const layer of pathLayers) layer.setAttribute('d', presets[mode].path)
    renderSlots(animated)
    if (animated) playTrack()
  }

  function translate() {
    money = new Intl.NumberFormat(getLocale(), { style: 'currency', currency: 'PLN' })
    section.querySelectorAll('[data-line-copy]').forEach((node) => { node.textContent = t(node.dataset.lineCopy) })
    modeGroup.setAttribute('aria-label', t('line.mode'))
    showMode(false)
  }

  section.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-training-mode]')
    const next = button?.dataset.trainingMode
    if (!next || next === mode) return
    mode = next
    feedback = null
    showMode(true)
  })

  section.addEventListener('change', (event) => {
    const select = event.target.closest('[data-training-choice]')
    if (!select) return
    const index = Number(select.dataset.trainingChoice)
    selections[mode][index] = select.value
    feedback = null
    renderProduct(index, true)
    renderTotal()
  })

  add.addEventListener('click', () => {
    const selected = selections[mode].filter(Boolean)
    if (!selected.length) return
    const count = addSet(selected)
    const key = count === 0 ? 'line.limit' : count < selected.length ? 'line.partial' : 'line.added'
    feedback = { key, params: { count, total: selected.length } }
    cart.hidden = false
    showFeedback()
  })
  cart.addEventListener('click', openCart)

  onLanguageChange(translate)
  translate()
  section.hidden = false
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    playTrack()
    observer.disconnect()
  }, { threshold: .28 })
  observer.observe(stage)
}
