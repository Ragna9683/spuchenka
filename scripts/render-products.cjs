const { mkdir, writeFile } = require('node:fs/promises')
const { join, resolve } = require('node:path')
const { build } = require('esbuild')
const { chromium } = require('playwright')

const project = resolve(__dirname, '..')

const studioScript = String.raw`
  import * as THREE from 'three'
  import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
  import { createProduct } from './src/models.js'

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(900, 900)
  renderer.setPixelRatio(1)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const backdrop = document.createElement('canvas')
  backdrop.width = backdrop.height = 256
  const paper = backdrop.getContext('2d')
  const paperLight = paper.createRadialGradient(98, 80, 3, 127, 128, 190)
  paperLight.addColorStop(0, '#f0eee8')
  paperLight.addColorStop(.65, '#e6e2d9')
  paperLight.addColorStop(1, '#d9d5ca')
  paper.fillStyle = paperLight
  paper.fillRect(0, 0, 256, 256)
  scene.background = new THREE.CanvasTexture(backdrop)
  scene.background.colorSpace = THREE.SRGBColorSpace
  const generator = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environmentMap = generator.fromScene(room, .06)
  scene.environment = environmentMap.texture
  scene.environmentIntensity = .50
  room.dispose()
  generator.dispose()

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24),
    new THREE.ShadowMaterial({ opacity: .22 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const contactCanvas = document.createElement('canvas')
  contactCanvas.width = contactCanvas.height = 128
  const contactContext = contactCanvas.getContext('2d')
  const contactTint = contactContext.createRadialGradient(64, 64, 7, 64, 64, 62)
  contactTint.addColorStop(0, '#151917b3')
  contactTint.addColorStop(.43, '#15191755')
  contactTint.addColorStop(1, '#15191700')
  contactContext.fillStyle = contactTint
  contactContext.fillRect(0, 0, 128, 128)
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(2, 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(contactCanvas), transparent: true, opacity: .32, depthWrite: false }))
  contact.rotation.x = -Math.PI / 2
  scene.add(contact)

  const key = new THREE.DirectionalLight('#fff1d8', 2.56)
  key.position.set(-3.6, 6.3, 4.7)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -3
  key.shadow.camera.right = 3
  key.shadow.camera.top = 3
  key.shadow.camera.bottom = -3
  key.shadow.bias = -.00023
  key.shadow.normalBias = .008
  key.shadow.radius = 3
  scene.add(key)

  const rim = new THREE.DirectionalLight('#c7d6ff', 1.28)
  rim.position.set(3.7, 2.4, -4)
  scene.add(rim)
  const front = new THREE.DirectionalLight('#f4f9ff', .45)
  front.position.set(4.1, 2.4, 6)
  scene.add(front)

  const camera = new THREE.PerspectiveCamera(33, 1, .02, 38)
  const standingViews = [
    [-.11, .145, 2.36, .02],
    [-.74, .27, 2.29, .04],
    [Math.PI + .46, .16, 2.34, .02],
    [.49, .94, 2.28, .07],
    [.31, .25, 1.54, .12],
  ]
  const equipmentViews = [
    [-.24, 1.04, 2.04, .01],
    [-.76, .69, 2.09, .01],
    [Math.PI - .18, .88, 2.08, .01],
    [.27, 1.40, 2.04, .01],
    [.46, .69, 1.53, .04],
  ]

  let product
  let bounds
  let diameter

  function disposeModel(root) {
    const resources = new Set()
    root.traverse((element) => {
      if (element.geometry) resources.add(element.geometry)
      const materials = Array.isArray(element.material) ? element.material : [element.material]
      for (const material of materials) {
        if (!material) continue
        resources.add(material)
        if (material.map) resources.add(material.map)
      }
    })
    for (const resource of resources) resource.dispose()
  }

  window.productStudio = {
    select(id) {
      if (product) {
        scene.remove(product)
        disposeModel(product)
      }
      product = createProduct(id)
      scene.add(product)
      bounds = new THREE.Box3().setFromObject(product)
      const size = bounds.getSize(new THREE.Vector3())
      diameter = Math.max(size.x, size.y, size.z)
      floor.position.y = bounds.min.y - .002
      contact.position.y = bounds.min.y - .0008
      contact.scale.set(size.x * .61, size.z * .63, 1)
    },
    shot(view) {
      const [azimuth, elevation, factor, offset] = (product.userData.lookDown ? equipmentViews : standingViews)[view]
      const distance = diameter * factor
      const targetY = -diameter * offset
      camera.position.set(
        Math.sin(azimuth) * Math.cos(elevation) * distance,
        Math.sin(elevation) * distance + targetY,
        Math.cos(azimuth) * Math.cos(elevation) * distance,
      )
      camera.lookAt(0, targetY, 0)
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/webp', .91).split(',')[1]
    },
  }
`

async function main() {
  const { modelIds } = await import('../src/models.js')
  const preview = process.argv.includes('--preview')
  const requested = process.argv.slice(2).filter((part) => !part.startsWith('--'))
  const ids = requested.length ? requested : modelIds
  for (const id of ids) {
    if (!modelIds.includes(id)) throw new Error('Unknown product: ' + id)
  }
  const output = resolve(project, preview ? 'dist/studio-preview' : 'assets/products')
  await mkdir(output, { recursive: true })
  const bundled = await build({
    stdin: { contents: studioScript, resolveDir: project, loader: 'js' },
    platform: 'browser',
    format: 'iife',
    bundle: true,
    write: false,
  })

  const browser = await chromium.launch({
    channel: process.env.SPUCHENKA_BROWSER || undefined,
    headless: true,
    args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })

  try {
    const page = await browser.newPage()
    page.on('pageerror', (error) => console.error(error))
    await page.setContent('<!doctype html><html lang="pl"><meta charset="utf-8"><title>Spuchenka studio</title></html>')
    await page.addScriptTag({ content: bundled.outputFiles[0].text })
    for (const id of ids) {
      await page.evaluate((productId) => window.productStudio.select(productId), id)
      for (let shot = 0; shot < (preview ? 1 : 5); shot++) {
        const base64 = await page.evaluate((view) => window.productStudio.shot(view), shot)
        const photo = Buffer.from(base64, 'base64')
        if (photo.length < 10_000 || photo.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Invalid render for ' + id)
        await writeFile(join(output, id + '-' + (shot + 1) + '.webp'), photo)
      }
      console.log('Rendered ' + id)
    }
  } finally {
    await browser.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
