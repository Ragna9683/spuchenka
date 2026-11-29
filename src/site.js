import { initShop } from './shop.js'
import { initLocale } from './locale.js'
import { initTrainingLine } from './training-line.js'

initLocale()
const shop = initShop()
if (shop) initTrainingLine(shop)
