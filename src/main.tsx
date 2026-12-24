import { createRoot } from 'react-dom/client'
import { LazyMotion, domAnimation } from 'motion/react'
import { Header } from './Header'
import { Intro, Background, Contact } from './Profile'
import { Projects } from './Projects'
import './style.css'

function Portfolio() {
  return (
    <LazyMotion features={domAnimation}>
      <a href="#home" className="skip">
        Skip to main content
      </a>
      <Header />
      <main className="frame">
        <Intro />
        <Projects />
        <Background />
        <Contact />
      </main>
    </LazyMotion>
  )
}

createRoot(document.getElementById('root')!).render(<Portfolio />)
