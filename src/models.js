import * as THREE from 'three'

const SIZE = Math.PI * 2
const graphite = '#15191c'
const acid = '#d2f443'
const cobalt = '#323ff1'
const bone = '#e5dfd0'

const packages = {
  whey: { kind: 'jar', name: ['WHEY'], note: 'PROTEIN / WANILIA', size: '900 G', base: '#242728', ink: bone, accent: acid, number: '01', radius: .59, height: 1.56 },
  creatine: { kind: 'pouch', name: ['CREATINE'], note: 'MONOHYDRAT / BEZ SMAKU', size: '500 G', base: '#282c2c', ink: bone, accent: acid, number: '02', width: 1.26, height: 1.62 },
  isolate: { kind: 'jar', name: ['ISO', 'WHEY'], note: 'IZOLAT / SŁONA WANILIA', size: '700 G', base: '#e5dfd0', ink: '#181b24', accent: cobalt, number: '03', radius: .54, height: 1.49 },
  'pre-workout': { kind: 'jar', name: ['PRE', 'WORKOUT'], note: 'MIX / CYTRYNA', size: '250 G', base: '#a9cd32', ink: '#151917', accent: '#25321b', number: '04', radius: .54, height: 1.23 },
  electrolytes: { kind: 'pouch', name: ['ELECTRO', 'LYTES'], note: 'HYDRATION / CYTRUSY', size: '300 G', base: '#343fdd', ink: '#f2f0db', accent: '#c3e443', number: '05', width: 1.15, height: 1.48 },
}

function studioMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .63, ...options })
}

function addMesh(group, geometry, material, x = 0, y = 0, z = 0) {
  const part = new THREE.Mesh(geometry, material)
  part.position.set(x, y, z)
  part.castShadow = true
  part.receiveShadow = true
  group.add(part)
  return part
}

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function write(ctx, value, x, y, size, color, weight = 800) {
  ctx.fillStyle = color
  ctx.font = weight + ' ' + size + 'px Arial, sans-serif'
  ctx.fillText(value, x, y)
}

function spectrum(ctx, x, y, height, color, reverse = false) {
  ctx.fillStyle = color
  for (let line = 0; line < 7; line++) {
    const shift = reverse ? -line * 16 : line * 16
    const width = line * 1.7 + 3
    ctx.beginPath()
    ctx.moveTo(x + shift, y)
    ctx.lineTo(x + shift + height * .33, y + height)
    ctx.lineTo(x + shift + height * .33 + width, y + height)
    ctx.lineTo(x + shift + width, y)
    ctx.closePath()
    ctx.fill()
  }
}

function labelHeadline(ctx, line, x, y, width, color, size) {
  ctx.save()
  ctx.transform(1, 0, -.10, 1, x, y)
  ctx.fillStyle = color
  ctx.font = '900 ' + size + 'px Impact, "Arial Narrow", sans-serif'
  const measured = ctx.measureText(line).width
  ctx.scale(Math.min(1, width / measured), 1)
  ctx.fillText(line, 0, 0)
  ctx.restore()
}

function barcode(ctx, x, y, color) {
  ctx.fillStyle = color
  let cursor = x
  for (let i = 0; i < 46; i++) {
    const width = [2, 4, 2, 3, 6, 2, 4][(i * 3 + i % 4) % 7]
    ctx.fillRect(cursor, y, width, 60 - (i % 5 === 2 ? 4 : 0))
    cursor += width + (i % 4 === 1 ? 4 : 2)
  }
}

function packageTexture(item, face = 'front', illustrative = false) {
  const wrap = face === 'wrap'
  const dimensions = wrap ? [2048, 700] : [1024, 1250]
  return canvasTexture(...dimensions, (ctx, w, h) => {
    ctx.fillStyle = item.base
    ctx.fillRect(0, 0, w, h)

    if (!wrap) {
      const gradient = ctx.createLinearGradient(0, 0, w, h)
      gradient.addColorStop(0, '#05080460')
      gradient.addColorStop(.38, '#ffffff02')
      gradient.addColorStop(1, '#03080555')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#080c0c58'
      ctx.fillRect(0, 0, w, h * .084)
      ctx.fillRect(0, h * .934, w, h * .066)
      ctx.strokeStyle = '#e7edd435'
      for (const offset of [.041, .051, .062, .948]) {
        ctx.beginPath()
        ctx.moveTo(0, h * offset)
        ctx.lineTo(w, h * offset)
        ctx.stroke()
      }
    }

    if (illustrative) return

    if (wrap || face === 'back') {
      const x = wrap ? 58 : 127
      const y = wrap ? 104 : 215
      const length = wrap ? 394 : 754
      write(ctx, 'SPUCHENKA / ' + item.number, x, y, wrap ? 31 : 45, item.ink)
      write(ctx, 'O PRODUKCIE', x, y + 70, wrap ? 22 : 41, item.ink)
      ctx.strokeStyle = item.ink
      ctx.lineWidth = 1
      for (let i = 0; i < 5; i++) {
        const top = y + 95 + i * 39
        ctx.beginPath()
        ctx.moveTo(x, top)
        ctx.lineTo(x + length, top)
        ctx.stroke()
      }
      write(ctx, item.note, x, y + 121, wrap ? 17 : 24, item.ink)
      write(ctx, 'MASA NETTO', x, y + 160, wrap ? 17 : 24, item.ink)
      write(ctx, item.size, x + length - 75, y + 160, wrap ? 17 : 22, item.ink)
      write(ctx, 'SPUCHENKA TRAINING GOODS', x, h - 155, wrap ? 20 : 29, item.ink)
      barcode(ctx, x, h - 126, item.ink)
      if (!wrap) return
    }

    const x = wrap ? 753 : 120
    const workingWidth = wrap ? 542 : 735
    const top = wrap ? 122 : 269
    const headlineY = wrap ? 330 : 595
    const lowerY = wrap ? 440 : 923
    const strap = wrap ? 201 : 316

    ctx.save()
    ctx.globalAlpha = .26
    spectrum(ctx, x + workingWidth - (wrap ? 99 : 157), top + 10, strap, item.accent)
    ctx.restore()
    write(ctx, 'SPUCHENKA', x, top, wrap ? 40 : 64, item.ink)
    write(ctx, 'TRAINING GOODS', x + 1, top + (wrap ? 33 : 45), wrap ? 17 : 24, item.ink)
    for (let row = 0; row < item.name.length; row++) {
      const gap = wrap ? 120 : 158
      const stacked = item.name.length > 1 && wrap
      labelHeadline(ctx, item.name[row], x, headlineY + row * gap - (stacked ? 28 : 0), workingWidth, item.ink, stacked ? 132 : 158)
    }
    ctx.fillStyle = item.accent
    ctx.fillRect(x, lowerY + (item.name.length > 1 && wrap ? 23 : 0), workingWidth, wrap ? 7 : 13)
    write(ctx, item.note, x, lowerY + (wrap ? 70 : 70), wrap ? 25 : 35, item.ink)
    write(ctx, item.size, x, h - (wrap ? 83 : 174), wrap ? 38 : 62, item.ink)
    ctx.textAlign = 'right'
    write(ctx, 'SERIA ' + item.number, x + workingWidth, h - (wrap ? 87 : 181), wrap ? 19 : 30, item.ink)
    ctx.textAlign = 'left'
  })
}

function lathe(profile, segments = 72) {
  return new THREE.LatheGeometry(profile.map(([radius, y]) => new THREE.Vector2(radius, y)), segments)
}

function jar(item, illustrative) {
  const group = new THREE.Group()
  const radius = item.radius
  const height = item.height
  const bodyMaterial = studioMaterial(item.base, { roughness: .47 })
  const lidMaterial = studioMaterial('#1a1d1d', { roughness: .44 })
  addMesh(group, lathe([
    [0, .015], [radius * .88, .015], [radius * .97, .045], [radius, .095],
    [radius, height - .28], [radius * .99, height - .23], [radius * .94, height - .18],
    [radius * .85, height - .15], [radius * .85, height - .05], [0, height - .05],
  ]), bodyMaterial)
  if (!illustrative) {
    const labelLength = height - .425
    const label = addMesh(group, new THREE.CylinderGeometry(radius + .003, radius + .003, labelLength, 96, 1, true),
      studioMaterial('#ffffff', { map: packageTexture(item, 'wrap'), roughness: .76 }), 0, .105 + labelLength / 2)
    label.rotation.y = Math.PI
  }

  const lidRadius = radius * .912
  addMesh(group, lathe([
    [0, height - .147], [lidRadius * .94, height - .147], [lidRadius, height - .128],
    [lidRadius, height + .008], [lidRadius * .97, height + .029],
    [lidRadius * .91, height + .047], [0, height + .047],
  ]), lidMaterial)
  addMesh(group, new THREE.TorusGeometry(lidRadius * .87, .009, 8, 72), studioMaterial('#353939'), 0, height + .048).rotation.x = Math.PI / 2

  const ribMaterial = studioMaterial('#2e3030', { roughness: .64 })
  const rib = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, .111, .018), ribMaterial, 76)
  const dummy = new THREE.Object3D()
  for (let i = 0; i < rib.count; i++) {
    const angle = i / rib.count * SIZE
    dummy.position.set(Math.sin(angle) * lidRadius, height - .065, Math.cos(angle) * lidRadius)
    dummy.rotation.set(0, angle, 0)
    dummy.updateMatrix()
    rib.setMatrixAt(i, dummy.matrix)
  }
  rib.castShadow = true
  group.add(rib)
  return group
}

function pouch(item, illustrative) {
  const group = new THREE.Group()
  const w = item.width
  const h = item.height
  const d = .37
  const shape = new THREE.BoxGeometry(w, h, d, 38, 47, 7)
  const coordinates = shape.attributes.position
  for (let index = 0; index < coordinates.count; index++) {
    const x = coordinates.getX(index)
    const y = coordinates.getY(index)
    const z = coordinates.getZ(index)
    const u = x / (w / 2)
    const v = y / (h / 2)
    const body = Math.pow(Math.max(0, 1 - Math.abs(v)), .55)
    const edge = Math.pow(Math.max(0, 1 - Math.abs(u)), .48)
    const crease = Math.sin(u * 17 + v * 6) * .011 + Math.sin(u * 26 - v * 9) * .005
    const pocket = .15 + .93 * body * (.24 + .76 * edge)
    const spread = .96 + v * .035 + Math.sin((v + 1) * .8) * .025
    const edgeCrumple = Math.sin(v * 14 + .4) * Math.pow(Math.abs(u), 5) * .009
    const outlinedX = x * spread + edgeCrumple
    const outlinedY = y + h / 2 + Math.sin(u * 7) * Math.pow(Math.abs(v), 6) * .011
    coordinates.setXYZ(index, outlinedX, outlinedY, z * pocket + crease * (1 - Math.abs(v) * .5) * .42)
  }
  shape.computeVertexNormals()
  const foil = studioMaterial(item.base, { metalness: .08, roughness: .6 })
  const front = studioMaterial('#ffffff', { map: packageTexture(item, 'front', illustrative), metalness: .05, roughness: .59 })
  const back = studioMaterial('#ffffff', { map: packageTexture(item, 'back', illustrative), metalness: .05, roughness: .67 })
  addMesh(group, shape, [foil, foil, foil, foil, front, back])
  return group
}

function wordTexture(ink, name) {
  return canvasTexture(1024, 512, (ctx, w) => {
    ctx.textAlign = 'center'
    write(ctx, 'SPUCHENKA', w / 2, 247, 98, ink)
    write(ctx, name, w / 2, 310, 34, ink, 600)
  })
}

function cylindricalPrint(group, radius, height, y, ink, value) {
  const mesh = addMesh(group, new THREE.CylinderGeometry(radius, radius, height, 72, 1, true, -Math.PI * .37, Math.PI * .74),
    studioMaterial('#ffffff', { map: wordTexture(ink, value), transparent: true, depthWrite: false, roughness: .75 }), 0, y)
  mesh.castShadow = false
  mesh.renderOrder = 2
}

function cylindricalLid(group, radius, bottom, top, material) {
  addMesh(group, lathe([[0, bottom], [radius * .94, bottom], [radius, bottom + .019], [radius, top - .034],
    [radius * .96, top - .012], [radius * .91, top], [0, top]]), material)
  const highlight = studioMaterial('#272b2c', { roughness: .46 })
  for (let i = 0; i < 3; i++) {
    addMesh(group, new THREE.TorusGeometry(radius, .008, 5, 72), highlight, 0, bottom + .03 + i * .027).rotation.x = Math.PI / 2
  }
}

function shaker() {
  const group = new THREE.Group()
  const cap = studioMaterial('#171b1d', { roughness: .4 })
  const smoke = new THREE.MeshPhysicalMaterial({ color: '#4c5854', roughness: .29, metalness: .04,
    clearcoat: .29, transmission: .23, thickness: .035, attenuationColor: '#c4dbb9', attenuationDistance: .72 })
  addMesh(group, lathe([
    [0, .021], [.311, .021], [.349, .057], [.37, .143], [.398, 1.36],
    [.405, 1.49], [.416, 1.55], [.416, 1.585], [.385, 1.585],
    [.376, 1.5], [.37, 1.35], [.342, .149], [.31, .075], [0, .075],
  ]), smoke)
  addMesh(group, new THREE.TorusGeometry(.325, .021, 7, 64), cap, 0, .047).rotation.x = Math.PI / 2
  cylindricalPrint(group, .407, .53, .937, bone, 'SHAKER / 700 ML')
  const marks = studioMaterial('#b1b8aa')
  for (let index = 0; index < 7; index++) {
    addMesh(group, new THREE.BoxGeometry(.05 + .028 * (index % 2), .007, .007), marks, .178, .36 + index * .153, -.37)
  }
  cylindricalLid(group, .452, 1.49, 1.67, cap)
  addMesh(group, new THREE.CylinderGeometry(.116, .139, .17, 44), cap, 0, 1.728, .176)
  const flip = addMesh(group, new THREE.BoxGeometry(.257, .082, .307, 5, 2, 5),
    studioMaterial(acid, { roughness: .56 }), 0, 1.82, .183)
  flip.rotation.x = -.09
  addMesh(group, new THREE.TorusGeometry(.126, .032, 10, 40), cap, 0, 1.735, -.275).rotation.x = -.35
  return group
}

function bottle() {
  const group = new THREE.Group()
  const shell = studioMaterial('#2e3740', { roughness: .4, metalness: .18 })
  const cap = studioMaterial(graphite, { roughness: .5 })
  const stainless = studioMaterial('#858b94', { roughness: .37, metalness: .73 })
  addMesh(group, lathe([
    [0, .018], [.291, .018], [.332, .049], [.341, .09], [.342, 1.535],
    [.33, 1.612], [.28, 1.68], [.225, 1.735], [.203, 1.794],
    [.202, 1.83], [0, 1.83],
  ]), shell)
  for (const y of [.09, .109]) {
    addMesh(group, new THREE.TorusGeometry(.338, .009, 8, 64), stainless, 0, y).rotation.x = Math.PI / 2
  }
  cylindricalPrint(group, .3438, .59, .97, bone, 'STEEL / 750 ML')
  cylindricalLid(group, .239, 1.769, 1.968, cap)
  addMesh(group, new THREE.TorusGeometry(.142, .033, 14, 48), cap, 0, 2.014, -.031)
  addMesh(group, new THREE.CylinderGeometry(.156, .166, .028, 48), stainless, 0, 1.782)
  return group
}

function textileMap(ink, thread) {
  const texture = canvasTexture(192, 192, (ctx, w, h) => {
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = thread
    ctx.lineWidth = 1.8
    for (let row = -w; row < w * 2; row += 6) {
      ctx.beginPath()
      ctx.moveTo(row, 0)
      ctx.lineTo(row + h * .57, h)
      ctx.stroke()
    }
    ctx.strokeStyle = '#ffffff25'
    ctx.lineWidth = 1
    for (let y = 1; y < h; y += 8) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
  })
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(10, 1)
  return texture
}

function beltLoop(radiusX, radiusZ, width, thickness) {
  const count = 96
  const positions = []
  const uvs = []
  const indices = []
  const profile = [[-1, 0], [-.85, -1], [.85, -1], [1, 0], [.85, 1], [-.85, 1]]
  for (let i = 0; i <= count; i++) {
    const alpha = i / count * SIZE
    const ax = Math.cos(alpha)
    const az = Math.sin(alpha)
    for (let edge = 0; edge < profile.length; edge++) {
      const [span, depth] = profile[edge]
      const flex = Math.sin(alpha * 2) * .017 + Math.cos(alpha) * .014
      positions.push((radiusX + span * width / 2) * ax, thickness / 2 + depth * thickness / 2 + flex,
        (radiusZ + span * width / 2) * az)
      uvs.push(i / count, edge / profile.length)
    }
    if (i === count) continue
    const start = i * profile.length
    for (let edge = 0; edge < profile.length; edge++) {
      const next = (edge + 1) % profile.length
      indices.push(start + edge, start + profile.length + edge, start + next,
        start + next, start + profile.length + edge, start + profile.length + next)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function logoPatch(group, x, y, z, angle, text, color = bone) {
  const surface = canvasTexture(384, 112, (ctx, w, h) => {
    ctx.fillStyle = '#1c201f'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#7f8275'
    ctx.lineWidth = 3
    ctx.strokeRect(7, 7, w - 14, h - 14)
    ctx.textAlign = 'center'
    write(ctx, 'SPUCHENKA', w / 2, 55, 39, color)
    write(ctx, text, w / 2, 86, 17, color, 600)
  })
  const tag = addMesh(group, new THREE.PlaneGeometry(.40, .115), studioMaterial('#ffffff', { map: surface }), x, y, z)
  tag.rotation.set(-Math.PI / 2, 0, angle)
  tag.castShadow = false
}

function bands() {
  const group = new THREE.Group()
  const layers = [
    { color: '#212728', thread: '#525a59', x: -.09, y: .048, z: .25, turn: -.21, level: 'LIGHT' },
    { color: '#3747bc', thread: '#697eca', x: -.03, y: .102, z: .04, turn: .113, level: 'MEDIUM' },
    { color: '#aeca38', thread: '#d8ef68', x: .055, y: .157, z: -.19, turn: .32, level: 'HEAVY' },
  ]
  for (const layer of layers) {
    const loop = addMesh(group, beltLoop(.77, .332, .128, .049),
      studioMaterial('#ffffff', { map: textileMap(layer.color, layer.thread), side: THREE.DoubleSide, roughness: .93 }),
      layer.x, layer.y, layer.z)
    loop.rotation.y = layer.turn
    if (layer.level === 'HEAVY') {
      logoPatch(group, layer.x + Math.sin(layer.turn) * .325, layer.y + .079, layer.z + Math.cos(layer.turn) * .332,
        -layer.turn, layer.level, acid)
    }
  }
  return group
}

function strapSurface(path, width, material) {
  const positions = []
  const uvs = []
  const indices = []
  const steps = 48
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const position = path.getPointAt(u)
    const tangent = path.getTangentAt(u)
    const cross = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize().multiplyScalar(width / 2)
    for (const sign of [-1, 1]) {
      positions.push(position.x + cross.x * sign, position.y, position.z + cross.z * sign)
      uvs.push(u, (sign + 1) / 2)
    }
    if (i < steps) indices.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, material)
}

function liftingStraps() {
  const group = new THREE.Group()
  const fabric = studioMaterial('#ffffff', { map: textileMap('#1c2221', '#414748'), side: THREE.DoubleSide, roughness: .97 })
  const edge = studioMaterial('#121817', { roughness: .97 })
  for (let index = 0; index < 2; index++) {
    const strap = new THREE.Group()
    const loop = addMesh(strap, beltLoop(.23, .31, .13, .07), fabric, -.44, .05, -.035)
    loop.rotation.y = .45
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-.35, .12, .05), new THREE.Vector3(-.12, .14, .11),
      new THREE.Vector3(.12, .15, .17), new THREE.Vector3(.39, .113, .13),
      new THREE.Vector3(.68, .083, .02), new THREE.Vector3(.92, .065, -.07),
    ])
    const ribbon = strapSurface(path, .136, fabric)
    ribbon.castShadow = true
    ribbon.receiveShadow = true
    strap.add(ribbon)
    for (const edgeOffset of [-.067, .067]) {
      const points = path.getPoints(24).map((point) => point.clone().add(new THREE.Vector3(0, -.003, edgeOffset)))
      addMesh(strap, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 35, .012, 6, false), edge)
    }
    logoPatch(strap, -.42, .141, .087, -.48, 'GRIP', acid)
    strap.position.set(index === 0 ? -.03 : .045, index * .047, index === 0 ? -.28 : .21)
    strap.rotation.y = index === 0 ? -.17 : .14
    group.add(strap)
  }
  return group
}

function handle(group, from, to) {
  const direction = new THREE.Vector3().subVectors(to, from)
  const length = direction.length()
  const shaft = new THREE.Group()
  shaft.position.copy(from).lerp(to, .5)
  shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  const rubber = studioMaterial('#232827', { roughness: .68 })
  addMesh(shaft, lathe([
    [0, -length / 2], [.076, -length / 2], [.091, -length / 2 + .025],
    [.085, -.13], [.071, .23], [.063, length / 2],
    [0, length / 2],
  ], 42), rubber)
  for (let i = 0; i < 18; i++) {
    const y = -.31 + i * .032
    addMesh(shaft, new THREE.TorusGeometry(.081 - (i * .00072), .004, 5, 36), studioMaterial('#343c37'), 0, y).rotation.x = Math.PI / 2
  }
  const metal = studioMaterial(acid, { metalness: .12, roughness: .47 })
  addMesh(shaft, new THREE.CylinderGeometry(.065, .067, .091, 36), metal, 0, length / 2 - .021)
  addMesh(shaft, new THREE.CylinderGeometry(.078, .089, .043, 36), metal, 0, -length / 2 + .025)
  group.add(shaft)
}

function jumpRope() {
  const group = new THREE.Group()
  const handleEndA = new THREE.Vector3(-.59, .131, .38)
  const handleEndB = new THREE.Vector3(.57, .12, .41)
  const rope = new THREE.CatmullRomCurve3([
    handleEndA, new THREE.Vector3(-.67, .06, .11), new THREE.Vector3(-1.02, .049, -.28),
    new THREE.Vector3(-.76, .043, -.74), new THREE.Vector3(-.21, .054, -.83),
    new THREE.Vector3(.39, .046, -.84), new THREE.Vector3(.92, .051, -.6),
    new THREE.Vector3(.98, .052, -.26), new THREE.Vector3(.65, .106, .10),
    new THREE.Vector3(.38, .073, .24), new THREE.Vector3(.49, .052, .36), handleEndB,
  ])
  addMesh(group, new THREE.TubeGeometry(rope, 170, .031, 12, false), studioMaterial('#202623', { roughness: .56 }))
  handle(group, new THREE.Vector3(-.34, .153, 1.14), handleEndA)
  handle(group, new THREE.Vector3(.28, .14, 1.18), handleEndB)
  return group
}

const equipment = {
  shaker,
  bottle,
  bands,
  'lifting-straps': liftingStraps,
  'jump-rope': jumpRope,
}

export const modelIds = [...Object.keys(packages), ...Object.keys(equipment)]

export function createProduct(id, { illustrative = false } = {}) {
  const packageSpec = packages[id]
  const item = packageSpec && illustrative ? { ...packageSpec, base: '#292b2b' } : packageSpec
  const model = item ? (item.kind === 'pouch' ? pouch(item, illustrative) : jar(item, illustrative)) : equipment[id]?.()
  if (!model) throw new Error('Unknown product: ' + id)
  model.name = 'Spuchenka ' + id
  model.updateMatrixWorld(true)
  const bounds = new THREE.Box3().setFromObject(model)
  const center = bounds.getCenter(new THREE.Vector3())
  const centered = new THREE.Group()
  model.position.sub(center)
  centered.add(model)
  centered.userData.lookDown = id === 'bands' || id === 'lifting-straps' || id === 'jump-rope'
  return centered
}
