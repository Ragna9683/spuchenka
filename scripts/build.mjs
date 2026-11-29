import { access, copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { products } from '../src/products.js'

const project = fileURLToPath(new URL('..', import.meta.url))
const absolute = (path) => resolve(project, path)
const read = (path) => readFile(absolute(path), 'utf8')
const output = absolute('dist')
const bundle = (entryPoint, globalName) => build({
  absWorkingDir: project,
  entryPoints: [entryPoint],
  bundle: true,
  format: 'iife',
  globalName,
  target: ['es2020'],
  minify: true,
  legalComments: 'inline',
  write: false,
})
const fonts = [
  { package: '@fontsource/barlow-condensed', file: 'barlow-condensed', weight: '800', name: 'display', subsets: { latin: '', 'latin-ext': '-ext' } },
  { package: '@fontsource-variable/inter', file: 'inter', weight: 'wght', name: 'inter', subsets: { latin: '', 'latin-ext': '-ext', cyrillic: '-cyrillic' } },
]

const photoPaths = products.flatMap(({ images }) => images.map((path) => path.replace(/^\.\//, '')))
const siteAssets = ['assets/training.webp', 'assets/mark.svg', ...photoPaths]

await Promise.all([
  ...siteAssets.map((path) => access(absolute(path))),
])

const [html, shell, shop, training, js, viewer] = await Promise.all([
  read('index.html'),
  read('src/site.css'),
  read('src/shop.css'),
  read('src/training-line.css'),
  bundle('src/site.js'),
  bundle('src/product-view.js', 'SpuchenkaProductView'),
])

const fontDirectory = resolve(output, 'assets/fonts')
await Promise.all([
  mkdir(fontDirectory, { recursive: true }),
  mkdir(resolve(output, 'assets/catalog'), { recursive: true }),
])
await Promise.all([
  ...siteAssets.map((path) => copyFile(absolute(path), resolve(output, path))),
  writeFile(resolve(output, 'index.html'), html),
  writeFile(resolve(output, 'site.css'), [shell, shop.replaceAll('../assets/', './assets/'), training].join('\n')),
  writeFile(resolve(output, 'site.js'), js.outputFiles[0].contents),
  writeFile(resolve(output, 'product-view.js'), viewer.outputFiles[0].contents),
  ...fonts.flatMap((font) => {
    const installed = absolute('node_modules/' + font.package)
    return [
      copyFile(resolve(installed, 'LICENSE'), resolve(fontDirectory, font.name + '-OFL.txt')),
      ...Object.entries(font.subsets).map(([subset, suffix]) => copyFile(
        resolve(installed, 'files', [font.file, subset, font.weight, 'normal.woff2'].join('-')),
        resolve(fontDirectory, font.name + suffix + '.woff2'),
      )),
    ]
  }),
])

console.log(`Spuchenka built with ${products.length} products and ${photoPaths.length} catalog images.`)
