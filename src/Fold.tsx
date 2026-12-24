import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowDownRight } from 'lucide-react'
import { createSculpture } from './sculpture'
import { projects } from './stories'
import first from './fold-0.webp'
import second from './fold-1.webp'
import third from './fold-2.webp'

type Pose = [number, number, number]
const frames: { image: string; pose: Pose }[] = [
  { image: first, pose: [0.05, 0.12, 1.34] },
  { image: second, pose: [0.59, 0.45, 0.56] },
  { image: third, pose: [-0.43, 0.3, -0.57] },
]

// Pointer handling and easing stay outside React's render loop. The WebGL
// context is created on demand. No frames are submitted while the form rests.
function attachMotion(canvas: HTMLCanvasElement, button: HTMLButtonElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let gpu: ReturnType<typeof createSculpture> = null
  let unavailable = false
  let visible = true
  let frame = 0,
    previousTime = 0,
    slowFrames = 0
  let quality = 1.5
  let index = 0
  let current: Pose = [...frames[index].pose]
  let target: Pose = [...current]
  let pointer: number | null = null,
    lastX = 0,
    lastY = 0,
    distance = 0
  let hoverOrigin: Pose | null = null

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    previousTime = 0
    slowFrames = 0
  }
  function reset() {
    stop()
    pointer = null
    hoverOrigin = null
    button.classList.remove('dragging', 'rendered')
    current = [...frames[index].pose]
    target = [...current]
  }
  function resize() {
    const pixels = Math.max(1, Math.min(800, Math.round(button.clientWidth * quality)))
    if (canvas.width !== pixels || canvas.height !== pixels) canvas.width = canvas.height = pixels
  }
  function init() {
    if (reduce.matches || unavailable || !visible || document.hidden) return false
    if (!gpu) {
      resize()
      try {
        gpu = createSculpture(canvas)
      } catch {
        gpu = null
      }
      if (!gpu) {
        unavailable = true
        return false
      }
    }
    return true
  }
  function schedule() {
    if (!frame && init()) frame = requestAnimationFrame(tick)
  }
  function tick(now: number) {
    frame = 0
    if (!gpu || !visible || document.hidden || reduce.matches) return
    const dt = previousTime ? now - previousTime : 16
    previousTime = now
    if (dt > 23 && dt < 120) slowFrames++
    else slowFrames = Math.max(0, slowFrames - 1)
    if (slowFrames > 3) {
      quality = Math.max(0.65, quality * 0.72)
      resize()
      slowFrames = 0
    }
    const gain = 1 - Math.exp(-Math.min(dt, 55) / (pointer === null ? 100 : 32))
    let moving = false
    for (let i = 0; i < 3; i++) {
      const delta = target[i] - current[i]
      if (Math.abs(delta) > 0.0015) {
        current[i] += delta * gain
        moving = true
      } else current[i] = target[i]
    }
    gpu.draw(...current)
    button.classList.add('rendered')
    if (moving) schedule()
    else previousTime = 0
  }
  function down(e: PointerEvent) {
    distance = 0
    if (!e.isPrimary || e.button !== 0 || !init()) return
    hoverOrigin = null
    lastX = e.clientX
    lastY = e.clientY
    pointer = e.pointerId
    button.setPointerCapture(e.pointerId)
    button.classList.add('dragging')
  }
  function move(e: PointerEvent) {
    if (pointer === null && e.pointerType === 'mouse' && !e.buttons && init()) {
      hoverOrigin ??= [...target]
      const bounds = button.getBoundingClientRect()
      target[0] = hoverOrigin[0] + ((e.clientX - bounds.left) / bounds.width - 0.5) * 0.22
      target[1] = hoverOrigin[1] + ((e.clientY - bounds.top) / bounds.height - 0.5) * 0.16
      schedule()
      return
    }
    if (e.pointerId !== pointer) return
    const dx = e.clientX - lastX,
      dy = e.clientY - lastY
    lastX = e.clientX
    lastY = e.clientY
    distance += Math.abs(dx) + Math.abs(dy)
    if (distance < 5) return
    target[0] += dx * 0.009
    target[1] += dy * 0.008
    schedule()
  }
  function leave() {
    if (hoverOrigin) {
      target = hoverOrigin
      hoverOrigin = null
      schedule()
    }
  }
  function end(e: PointerEvent) {
    if (pointer !== e.pointerId) return
    pointer = null
    button.classList.remove('dragging')
    if (button.hasPointerCapture(e.pointerId)) button.releasePointerCapture(e.pointerId)
  }
  function preventClickAfterDrag(e: MouseEvent) {
    if (distance >= 5 && e.detail > 0) {
      e.preventDefault()
      e.stopPropagation()
    }
    distance = 0
  }
  function contextLost(e: Event) {
    e.preventDefault()
    gpu = null
    unavailable = true
    reset()
  }
  function restored() {
    unavailable = false
  }
  function visibility() {
    if (document.hidden) reset()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) reset()
  })
  observer.observe(canvas)
  const sizes = new ResizeObserver(() => {
    if (gpu) {
      resize()
      schedule()
    }
  })
  sizes.observe(button)
  const listeners = new AbortController()
  const options = { signal: listeners.signal }
  button.addEventListener('pointerdown', down, options)
  button.addEventListener('pointermove', move, options)
  button.addEventListener('pointerleave', leave, options)
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    button.addEventListener(name, end, options)
  button.addEventListener('click', preventClickAfterDrag, options)
  canvas.addEventListener('webglcontextlost', contextLost, options)
  canvas.addEventListener('webglcontextrestored', restored, options)
  document.addEventListener('visibilitychange', visibility, options)
  reduce.addEventListener('change', reset, options)
  return {
    select(next: number) {
      if (index === next) return
      index = next
      hoverOrigin = null
      if (!init()) {
        reset()
        return
      }
      if (!button.classList.contains('rendered')) {
        gpu?.draw(...current)
        button.classList.add('rendered')
      }
      target = [...frames[index].pose]
      for (const axis of [0, 1]) {
        current[axis] -= Math.round((current[axis] - target[axis]) / (Math.PI * 2)) * Math.PI * 2
      }
      schedule()
    },
    dispose() {
      stop()
      observer.disconnect()
      sizes.disconnect()
      listeners.abort()
      gpu?.dispose()
    },
  }
}

export function Fold() {
  const [index, setIndex] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const animation = useRef<ReturnType<typeof attachMotion> | null>(null)
  useEffect(() => {
    const motion = attachMotion(canvas.current!, button.current!)
    animation.current = motion
    return () => motion.dispose()
  }, [])
  useLayoutEffect(() => {
    animation.current?.select(index)
  }, [index])
  const step = (by: number) => setIndex((i) => (i + by + frames.length) % frames.length)
  const project = projects[index]
  return (
    <figure
      className="fold"
      aria-label="Project explorer"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          step(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <button
        ref={button}
        onClick={() => step(1)}
        className="fold-stage"
        aria-label="Change the folded form and show the next project"
        title="Drag to rotate or select for the next project"
      >
        <img alt="" width="940" height="940" draggable={false} src={frames[index].image} />
        <canvas ref={canvas} aria-hidden="true" />
        <span aria-hidden="true" className="ticks">
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      <figcaption className="flex items-center justify-between">
        <div aria-live="polite" aria-atomic="true">
          <a
            className="figure-link"
            href={'#' + project.id}
            aria-label={project.topic + ' — go to ' + project.title}
          >
            <span className="counter">
              FIG. 0{index + 1} / 0{frames.length}
            </span>
            <span className="figure-title">{project.topic}</span>
            <ArrowDownRight size={15} />
          </a>
        </div>
        <div className="flex items-center gap-2">
          <button className="round" onClick={() => step(-1)} aria-label="Previous project">
            <ArrowLeft size={18} />
          </button>
          <button className="round" onClick={() => step(1)} aria-label="Next project">
            <ArrowRight size={18} />
          </button>
        </div>
      </figcaption>
    </figure>
  )
}
