import { useEffect, useRef, useState } from 'react'
import { m, useMotionValue } from 'motion/react'
import { Menu, Moon, X, Sun, ArrowUpRight } from 'lucide-react'
const nav = ['Projects', 'About', 'Experience', 'Contact']

export function Header() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const progress = useMotionValue(0)
  useEffect(() => {
    const mode = light ? 'light' : 'dark'
    document.documentElement.dataset.theme = mode
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', light ? '#fafbf9' : '#0e0f10')
    try {
      localStorage.setItem('mh-mode', mode)
    } catch {
      /* In private windows keep the choice for this visit. */
    }
  }, [light])
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'))
    let positions: number[] = []
    let distance = 1
    let last = ''
    const update = () => {
      const fraction = Math.max(0, Math.min(1, scrollY / distance))
      progress.set(fraction)
      const line = scrollY + innerHeight * 0.42
      let id = ''
      for (let i = 0; i < sections.length; i++) if (positions[i] <= line) id = sections[i].id
      if (scrollY >= distance - 2) id = 'contact'
      if (last !== id) {
        last = id
        setCurrent(id)
      }
    }
    const measure = () => {
      positions = sections.map((section) => section.getBoundingClientRect().top + scrollY)
      distance = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      update()
    }
    const observer = new ResizeObserver(measure)
    sections.forEach((section) => observer.observe(section))
    measure()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      removeEventListener('scroll', update)
      removeEventListener('resize', measure)
    }
  }, [progress])
  useEffect(() => {
    if (!open) return
    const closeOutside = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('header')) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])
  return (
    <header
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <div className="frame bar flex items-center justify-between">
        <a
          className="logo"
          href="#home"
          aria-label="Mohammed Hussein, home"
          onClick={() => setOpen(false)}
        >
          MH<span>.</span>
        </a>
        <div className="flex items-center top-actions">
          <button
            className="round mode"
            onClick={() => setLight(!light)}
            aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
            title={light ? 'Dark mode' : 'Light mode'}
          >
            {light ? <Moon size={19} /> : <Sun size={20} />}
          </button>
          <button
            className="round mobile"
            ref={trigger}
            aria-controls="nav"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav aria-label="Main navigation" id="nav" className={open ? 'opened' : ''}>
            {nav.map((label) => (
              <a
                key={label}
                aria-current={current === label.toLowerCase() ? 'location' : undefined}
                href={'#' + label.toLowerCase()}
                onClick={() => setOpen(false)}
              >
                {label}
                {label === 'Contact' && <ArrowUpRight size={17} />}
              </a>
            ))}
          </nav>
        </div>
        <m.div className="progress" aria-hidden="true" style={{ scaleX: progress }} />
      </div>
    </header>
  )
}
