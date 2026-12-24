import { m, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
export function Reveal({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      className="reveal"
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: reduce ? 0 : 0.46, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </m.div>
  )
}
