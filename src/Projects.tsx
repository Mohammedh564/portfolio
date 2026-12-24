import { useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, FileText, Search } from 'lucide-react'
import { github } from './bio'
import { projects, type Project } from './stories'
import { Reveal } from './Reveal'

function Handwriting({ letter, clean }: { letter: 'A' | 'B'; clean: boolean }) {
  return (
    <svg
      className="handwriting"
      role="img"
      aria-label={(clean ? 'Isolated letter ' : 'Handwritten letter ') + letter}
      viewBox="0 0 170 60"
    >
      {!clean && (
        <path stroke="currentColor" opacity=".28" d="M0 8h170M0 22h170M0 36h170M0 50h170" />
      )}
      <path
        className="ink"
        stroke="currentColor"
        fill="none"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        d={
          letter === 'A'
            ? 'M62 53Q77 16 88 6Q90 6 93 22T105 51M69 35Q83 34 101 32'
            : 'M73 12Q73 26 70 51M67 13C103 -7 107 18 77 28C112 20 105 56 70 51'
        }
      />
    </svg>
  )
}

function Walkthrough({ project }: { project: Project }) {
  const [step, setStep] = useState(0)
  const [alternative, setAlternative] = useState(false)
  const sample = project.examples[alternative ? 1 : 0]
  const steps = [sample.input, project.process, sample.result]
  const scene = steps[step]
  const Icon = [FileText, Search, BookOpen][step]
  return (
    <div className="demo" role="group" aria-label={project.title + ' example'}>
      <div className="example-head flex items-center justify-between">
        <span>Example walkthrough</span>
        <span>
          {step + 1} / {steps.length}
        </span>
      </div>
      <div className="tracks flex gap-2" aria-hidden="true">
        {steps.map(({ label }, i) => (
          <i key={label} className={i <= step ? 'filled' : ''} />
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="example-content" key={String(alternative) + step}>
          <div className="flex items-center gap-2 step-label">
            <Icon size={18} />
            {scene.label}
          </div>
          {sample.input.letter && step < 2 && (
            <Handwriting letter={sample.input.letter} clean={step === 1} />
          )}
          <p className="example-heading" {...(scene.arabic ? { dir: 'rtl', lang: 'ar' } : {})}>
            {scene.title}
          </p>
          <p className="explanation">{scene.body}</p>
          {scene.source && (
            <a className="link source" href={scene.source} rel="noreferrer" target="_blank">
              Read the source <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between demo-actions">
        <button onClick={() => (step === 0 ? setAlternative(!alternative) : setStep(step - 1))}>
          {step === 0 ? project.switchLabel : 'Back'}
        </button>
        <button className="link" onClick={() => setStep((step + 1) % steps.length)}>
          {step === steps.length - 1 ? 'Replay' : 'Next step'}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}

const fmt = (n: number) => String(n).padStart(2, '0')

export function Projects() {
  return (
    <section className="section" id="projects">
      <div className="flex justify-between items-center section-title">
        <h2>Selected projects</h2>
        <a className="link" href={github} target="_blank" rel="noreferrer">
          View GitHub <ArrowUpRight size={18} />
        </a>
      </div>
      {projects.map((project, i) => {
        const { title, summary, tech, icon: Icon, repo } = project
        return (
          <article id={project.id} key={title}>
            <Reveal>
              <div className="project grid items-center">
                <div>
                  <div className="project-id flex gap-3 items-center">
                    <Icon size={28} />
                    <span>
                      {fmt(i + 1)} / {fmt(projects.length)}
                    </span>
                  </div>
                  <h3>{title}</h3>
                  <p>{summary}</p>
                  <p className="tech">{tech.join('  ·  ')}</p>
                  <a
                    className="link"
                    aria-label={'View repository for ' + title}
                    href={repo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View repository <ArrowUpRight size={17} />
                  </a>
                </div>
                <Walkthrough project={project} />
              </div>
            </Reveal>
          </article>
        )
      })}
    </section>
  )
}
