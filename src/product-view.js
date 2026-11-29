import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createProduct } from './models.js'

const quarterTurn = Math.PI / 4

function createShadow(width, height) {
  const surface = document.createElement('canvas')
  surface.width = surface.height = 128
  const context = surface.getContext('2d')
  const ink = context.createRadialGradient(64, 64, 2, 64, 64, 64)
  ink.addColorStop(0, 'rgba(23, 27, 22, .44)')
  ink.addColorStop(.46, 'rgba(23, 27, 22, .21)')
  ink.addColorStop(1, 'rgba(23, 27, 22, 0)')
  context.fillStyle = ink
  context.fillRect(0, 0, 128, 128)
  const map = new THREE.CanvasTexture(surface)
  map.colorSpace = THREE.SRGBColorSpace
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.52, width * 1.30),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(width * .14, -height / 2 - .018, 0)
  return shadow
}

export function mountProductView(stage, id, onFailure) {
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08

  const scene = new THREE.Scene()
  const studio = new RoomEnvironment()
  const environment = new THREE.PMREMGenerator(renderer)
  const reflection = environment.fromScene(studio, .07)
  scene.environment = reflection.texture
  scene.environmentIntensity = .74
  studio.dispose()
  environment.dispose()

  const product = createProduct(id, { illustrative: true })
  const bounds = new THREE.Box3().setFromObject(product)
  const size = bounds.getSize(new THREE.Vector3())
  product.position.sub(bounds.getCenter(new THREE.Vector3()))
  const platform = new THREE.Group()
  platform.add(product)
  const width = Math.max(size.x, size.z)
  const shadow = createShadow(width, size.y)
  scene.add(platform, shadow)

  const key = new THREE.DirectionalLight(0xffeece, 2.4)
  const fill = new THREE.DirectionalLight(0xdce4ff, .65)
  const rim = new THREE.DirectionalLight(0xf7ffff, 1.8)
  key.position.set(-4, 6, 4)
  fill.position.set(5, 1, 3)
  rim.position.set(2, 4, -5)
  scene.add(key, fill, rim)

  const frameScale = Math.max(size.x, size.y, size.z)
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, frameScale * 20)
  const elevation = product.userData.lookDown ? 1.04 : .145
  camera.position.set(0, Math.sin(elevation) * frameScale * 3.5, Math.cos(elevation) * frameScale * 3.5)
  camera.lookAt(0, -size.y * .015, 0)

  const canvas = renderer.domElement
  canvas.className = 'sp-viewer-canvas'
  canvas.dataset.spCanvas = ''
  canvas.setAttribute('aria-hidden', 'true')
  stage.prepend(canvas)

  const eventScope = new AbortController()
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let angle = product.userData.lookDown ? .24 : .11
  let destination = angle
  let pointer = null
  let frame = 0

  function draw() {
    platform.rotation.y = angle
    renderer.render(scene, camera)
  }

  function resize() {
    const { width: pixelsWide, height: pixelsHigh } = stage.getBoundingClientRect()
    if (!pixelsWide || !pixelsHigh) return
    const aspect = pixelsWide / pixelsHigh
    const span = Math.max(size.y + width * .29, Math.hypot(size.x, size.z) / aspect) * 1.24
    camera.left = span * aspect / -2
    camera.right = span * aspect / 2
    camera.top = span / 2
    camera.bottom = -span / 2
    camera.updateProjectionMatrix()
    renderer.setSize(pixelsWide, pixelsHigh, false)
    draw()
  }

  function update() {
    frame = 0
    angle += (destination - angle) * .24
    if (Math.abs(angle - destination) < .0008) angle = destination
    draw()
    if (angle !== destination) frame = requestAnimationFrame(update)
  }

  function rotate(delta) {
    destination += delta
    if (reducedMotion.matches) {
      angle = destination
      draw()
    } else if (!frame) frame = requestAnimationFrame(update)
  }

  stage.addEventListener('pointerdown', (event) => {
    if (event.button || pointer || event.target.closest('button')) return
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false }
  }, { signal: eventScope.signal })

  stage.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer?.id) return
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    if (!pointer.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
      if (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) {
        pointer = null
        return
      }
      pointer.dragging = true
      stage.setPointerCapture(event.pointerId)
      stage.dataset.dragging = ''
    }
    rotate(dx * .012)
    pointer.x = event.clientX
  }, { signal: eventScope.signal })

  function release(event) {
    if (event.pointerId !== pointer?.id) return
    pointer = null
    delete stage.dataset.dragging
  }

  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
    stage.addEventListener(event, release, { signal: eventScope.signal })
  }

  stage.addEventListener('keydown', (event) => {
    if (event.target !== stage || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    rotate(event.key === 'ArrowLeft' ? -quarterTurn : quarterTurn)
  }, { signal: eventScope.signal })

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    onFailure()
  }, { signal: eventScope.signal })

  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  resize()

  return {
    turn(direction) {
      rotate(direction * quarterTurn)
    },
    dispose() {
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
      eventScope.abort()
      const textures = new Set()
      const materials = new Set()
      const geometries = new Set()
      scene.traverse((node) => {
        if (!node.isMesh) return
        geometries.add(node.geometry)
        for (const material of [node.material].flat()) {
          materials.add(material)
          Object.values(material).forEach((value) => {
            if (value?.isTexture) textures.add(value)
          })
        }
      })
      textures.forEach((texture) => texture.dispose())
      materials.forEach((material) => material.dispose())
      geometries.forEach((geometry) => geometry.dispose())
      reflection.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
      delete stage.dataset.dragging
    },
  }
}
