import { useRef, useState, useEffect } from 'react'
import { ArrowDown, ArrowUp, Check, ChevronDown, Copy, Download, MapPin, Mouse } from 'lucide-react'
import { github, linkedIn, email, intro, about, exploring, skills, entries } from './bio'
import { Reveal } from './Reveal'
import { Fold } from './Fold'
import cv from './Mohammed-Hussein-CV.pdf?url'
function Socials() {
  return (
    <div className="socials flex items-center">
      <a aria-label="GitHub" href={github} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.8-.25.8-.56v-2.16c-3.24.7-3.92-1.36-3.92-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.06-.73.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.74-1.56-2.58-.3-5.3-1.3-5.3-5.76 0-1.28.46-2.32 1.2-3.14-.12-.3-.51-1.49.12-3.1 0 0 .98-.32 3.2 1.19a11 11 0 0 1 5.84 0c2.22-1.51 3.2-1.2 3.2-1.2.64 1.62.24 2.81.12 3.11.75.82 1.2 1.86 1.2 3.14 0 4.48-2.72 5.46-5.32 5.75.42.36.79 1.08.79 2.18v3.15c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
        </svg>
      </a>
      <a aria-label="LinkedIn" href={linkedIn} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2Zm1.4 8.2v10.4h3.2V9.2ZM6 4a1.85 1.85 0 1 0 0 3.7A1.85 1.85 0 1 0 6 4Zm4 5.2v10.4h3.2v-5.15c0-1.38.25-2.7 1.95-2.7 1.67 0 1.7 1.55 1.7 2.8v5.05H20v-5.7c0-2.8-.61-4.96-3.88-4.96a3.45 3.45 0 0 0-3.1 1.7h-.04V9.2Z"
          />
        </svg>
      </a>
    </div>
  )
}

export function Intro() {
  return (
    <section id="home" tabIndex={-1} aria-label="Introduction">
      <div className="opening">
        <div className="intro">
          <p className="location inline-flex items-center gap-2">
            <MapPin size={19} />
            Cairo, Egypt
          </p>
          <h1>
            Mohammed Hussein<span>.</span>
          </h1>
          <p className="role">Aspiring AI / Machine Learning Engineer</p>
          <p className="lead">{intro}</p>
          <div className="actions flex flex-wrap items-center">
            <a className="button primary" href="#projects">
              Explore My Work <ArrowDown size={18} />
            </a>
            <a className="button" download="Mohammed-Hussein-CV.pdf" href={cv}>
              <Download size={18} />
              Download CV
            </a>
            <Socials />
          </div>
        </div>
        <Fold />
      </div>
      <a className="scroll-cue inline-flex items-center gap-3" href="#projects">
        <Mouse size={17} />
        Scroll to explore
        <ArrowDown size={15} />
      </a>
    </section>
  )
}

export function Background() {
  return (
    <>
      <section className="section split" id="about">
        <h2>About me</h2>
        <Reveal>
          <p>{about}</p>
          <h3>Currently exploring</h3>
          <p>{exploring}</p>
          <details>
            <summary>
              Technical skills <ChevronDown size={19} />
            </summary>
            <dl>
              {skills.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </details>
        </Reveal>
      </section>
      <section className="section split" id="experience">
        <h2>Experience &amp; education</h2>
        <Reveal>
          {entries.map(([name, role, detail]) => (
            <details key={name}>
              <summary>
                <span>
                  {name}
                  <small>{role}</small>
                </span>
                <ChevronDown size={19} />
              </summary>
              <p>{detail}</p>
            </details>
          ))}
        </Reveal>
      </section>
    </>
  )
}

export function Contact() {
  const [state, setState] = useState('')
  const address = useRef<HTMLAnchorElement>(null)
  const reset = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(reset.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setState('Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(address.current!)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
      setState('Email selected. Copy to save it.')
    }
    clearTimeout(reset.current)
    reset.current = window.setTimeout(() => setState(''), 2500)
  }
  return (
    <section id="contact" className="section">
      <Reveal>
        <h2>Get in touch</h2>
        <p>Have a question about my work or an opportunity in AI engineering?</p>
        <div className="email flex items-center gap-2">
          <a ref={address} href={'mailto:' + email}>
            {email}
          </a>
          <button className="round" aria-label="Copy email address" onClick={copy}>
            {state === 'Copied' ? <Check size={17} /> : <Copy size={17} />}
          </button>
        </div>
        <div className="status" role="status">
          {state}
        </div>
      </Reveal>
      <footer className="flex items-center justify-between">
        <Socials />
        <a href="#home" className="link">
          Back to top <ArrowUp size={17} />
        </a>
      </footer>
    </section>
  )
}
