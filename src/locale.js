import { shopCopy } from './shop-copy.js'
import { trainingCopy } from './training-copy.js'

const siteCopy = {
  pl: {
    'site.title': 'Spuchenka — Suplementy i sprzęt treningowy',
    'site.description': 'Spuchenka. Suplementy i sprzęt treningowy. Przeglądaj katalog, porównuj produkty i przygotuj zapytanie.',
    'site.skip': 'Przejdź do katalogu',
    'site.home': 'Spuchenka, początek strony',
    'site.nav': 'Główna nawigacja',
    'site.catalog': 'Katalog',
    'site.nutrition': 'Suplementy',
    'site.gear': 'Sprzęt',
    'site.language': 'Język',
    'site.cart': 'Koszyk',
    'site.headline': 'Forma jest',
    'site.headlineAccent': 'w ruchu.',
    'site.intro': 'Sprzęt na salę, akcesoria i suplementy do Twojego treningu.',
    'site.browse': 'Przeglądaj katalog',
    'site.inquiry': 'Złóż zapytanie',
    'site.demonstration': 'Projekt sklepu demonstracyjnego.',
    'site.photoCredit': 'Fotografia treningowa: Victor Freitas / Pexels',
    'site.top': 'Do góry',
  },
  en: {
    'site.title': 'Spuchenka — Supplements and training gear',
    'site.description': 'Spuchenka. Browse supplements and training gear, compare products and prepare an inquiry.',
    'site.skip': 'Skip to the catalogue',
    'site.home': 'Spuchenka, homepage',
    'site.nav': 'Main navigation',
    'site.catalog': 'Catalogue',
    'site.nutrition': 'Supplements',
    'site.gear': 'Gear',
    'site.language': 'Language',
    'site.cart': 'Cart',
    'site.headline': 'Built to',
    'site.headlineAccent': 'move.',
    'site.intro': 'Gym equipment, accessories and supplements for your training.',
    'site.browse': 'Browse catalogue',
    'site.inquiry': 'Make an inquiry',
    'site.demonstration': 'A demo storefront.',
    'site.photoCredit': 'Training photo: Victor Freitas / Pexels',
    'site.top': 'Back to top',
  },
  ru: {
    'site.title': 'Spuchenka — Спортпит и экипировка',
    'site.description': 'Spuchenka. Спортивное питание и экипировка. Сравнивайте товары и оформляйте заявки.',
    'site.skip': 'Перейти к каталогу',
    'site.home': 'Spuchenka, главная страница',
    'site.nav': 'Основная навигация',
    'site.catalog': 'Каталог',
    'site.nutrition': 'Спортпит',
    'site.gear': 'Экипировка',
    'site.language': 'Язык',
    'site.cart': 'Корзина',
    'site.headline': 'Форма',
    'site.headlineAccent': 'в движении.',
    'site.intro': 'Экипировка, аксессуары и спортивное питание для тренировок.',
    'site.browse': 'В каталог',
    'site.inquiry': 'Оформить заявку',
    'site.demonstration': 'Демонстрационный магазин.',
    'site.photoCredit': 'Фото тренировки: Victor Freitas / Pexels',
    'site.top': 'Наверх',
  },
}

const locales = { pl: 'pl-PL', en: 'en-GB', ru: 'ru-RU' }
const storageKey = 'spuchenka-language'
const listeners = new Set()

function savedLanguage() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (Object.hasOwn(locales, saved)) return saved
  } catch { /* Locale still works when storage is unavailable. */ }
  return 'pl'
}

let language = savedLanguage()

export function getLanguage() {
  return language
}

export function getLocale() {
  return locales[language]
}

export function t(key, params = {}) {
  const translation = siteCopy[language][key] ?? shopCopy[language]?.[key] ?? trainingCopy[language]?.[key]
    ?? siteCopy.pl[key] ?? shopCopy.pl[key] ?? trainingCopy.pl[key] ?? key
  return translation.replace(/\{(\w+)\}/g, (placeholder, name) => params[name] ?? placeholder)
}

export function onLanguageChange(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function initLocale() {
  const picker = document.querySelector('[data-language]')
  const indicator = document.querySelector('.store-language-current')
  function translateSite() {
    document.documentElement.lang = language
    document.title = t('site.title')
    document.querySelectorAll('[data-i18n]').forEach((element) => { element.textContent = t(element.dataset.i18n) })
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => { element.setAttribute('aria-label', t(element.dataset.i18nAria)) })
    document.querySelectorAll('[data-i18n-content]').forEach((element) => { element.setAttribute('content', t(element.dataset.i18nContent)) })
    if (picker) picker.value = language
    if (indicator) indicator.textContent = language.toUpperCase()
  }
  translateSite()
  picker?.addEventListener('change', () => {
    if (!Object.hasOwn(locales, picker.value) || language === picker.value) return
    language = picker.value
    try { localStorage.setItem(storageKey, language) } catch { /* Keep the selection for the current page. */ }
    translateSite()
    listeners.forEach((listener) => listener(language))
  })
}
