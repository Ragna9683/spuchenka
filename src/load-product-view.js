let pending

export function loadProductView() {
  if (globalThis.SpuchenkaProductView) return Promise.resolve(globalThis.SpuchenkaProductView)
  if (pending) return pending

  pending = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = './product-view.js'
    script.async = true
    script.addEventListener('load', () => {
      const viewer = globalThis.SpuchenkaProductView
      if (viewer) resolve(viewer)
      else reject(new Error('The 3D viewer did not register.'))
    }, { once: true })
    script.addEventListener('error', () => reject(new Error('The 3D viewer could not be loaded.')), { once: true })
    document.head.append(script)
  }).catch((error) => {
    pending = undefined
    throw error
  })

  return pending
}
