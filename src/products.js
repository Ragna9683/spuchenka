import { catalogMedia } from './catalog-media.js'
import { productCopy } from './product-copy.js'
import { gearExpansion } from './catalog-expansion-gear.js'
import { nutritionExpansion } from './catalog-expansion-nutrition.js'

export const categories = [
  { id: 'all', label: 'Wszystkie' },
  { id: 'nutrition', label: 'Suplementy' },
  { id: 'gear', label: 'Sprzęt treningowy' },
]

const offers = [
  { id: 'whey', category: 'nutrition', price: 169, model: 'whey' },
  { id: 'lifting-straps', category: 'gear', price: 59 },
  { id: 'creatine', category: 'nutrition', price: 119, model: 'pre-workout' },
  { id: 'shaker', category: 'gear', price: 149 },
  { id: 'isolate', category: 'nutrition', price: 229 },
  { id: 'bottle', category: 'gear', price: 49 },
  { id: 'pre-workout', category: 'nutrition', price: 129 },
  { id: 'bands', category: 'gear', price: 189 },
  { id: 'electrolytes', category: 'nutrition', price: 79 },
  { id: 'jump-rope', category: 'gear', price: 159 },
]

const categoryLabels = {
  nutrition: { pl: 'Suplementy', en: 'Supplements', ru: 'Спортпит' },
  gear: { pl: 'Sprzęt treningowy', en: 'Training gear', ru: 'Экипировка' },
}

function storefrontProduct({ id, category, price, model }, media, translations) {
  const copy = Object.fromEntries(Object.entries(translations).map(([language, fields]) => [language, {
    categoryLabel: categoryLabels[category][language],
    ...fields,
  }]))
  return {
    id,
    category,
    price,
    model,
    name: media.name,
    brand: media.brand,
    size: media.size,
    variant: media.variant,
    images: media.images,
    ...copy.pl,
    source: typeof media.source === 'string'
      ? { url: media.campaignSource ?? media.source, label: media.photoCredit ?? media.brand }
      : media.source,
    photoCount: media.images.length,
    mediaLabels: Array.isArray(media.photoLabels) ? { en: media.photoLabels } : media.photoLabels,
    copy,
  }
}

export const products = [
  ...offers.map((offer) => storefrontProduct(offer, catalogMedia[offer.id], productCopy[offer.id])),
  ...gearExpansion.map((item) => storefrontProduct({ ...item, category: 'gear' }, item, item.copy)),
  ...nutritionExpansion.map((item) => storefrontProduct({ ...item, category: 'nutrition' }, item, item.copy)),
]
