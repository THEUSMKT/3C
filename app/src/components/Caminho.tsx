import { useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { guia } from '../guia'
import { limitar, rolarAte, useMenosMovimento, useRolagem } from '../movimento'
import Icone from './Icones'

export const PASSOS = ['Conectar', 'Criar', 'Converter', 'A gente faz com você']

const LUGAR: Record<string, number> = { contato: 5 }

/** Rola até um trecho da página, sem encher o histórico do navegador, e manda o mascote na frente. */
export function Rolar({ para, className, children }: { para: string; className?: string; children: ReactNode }) {
  const parado = useMenosMovimento()
  const ir = (e: MouseEvent) => {
    e.preventDefault()
    const alvo = document.getElementById(para)
    if (!alvo) return
    if (parado) return alvo.scrollIntoView({ behavior: 'instant', block: 'start' })
    guia.ir(LUGAR[para] ?? Number(para.slice(-1)))
    rolarAte(alvo, () => {
      guia.rolando = false
      guia.aoRolar()
    })
    guia.rolando = true
  }
  return (
    <a href={`#${para}`} onClick={ir} className={className}>
      {children}
    </a>
  )
}

export function Proximo({ para, nome }: { para: string; nome: string }) {
  return (
    <Rolar para={para} className="proximo">
      <span>
        Próximo: <b>{nome}</b>
      </span>
      <Icone nome="seta" className="rotate-90" />
    </Rolar>
  )
}

/**
 * Os quatro passos com a barra de progresso. A barra é parte da página: aparece embaixo da abertura, avisando que há mais,
 * e gruda no topo enquanto a pessoa percorre os passos.
 */
export default function Caminho({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const nome = useRef<HTMLSpanElement>(null)
  useRolagem(ref, () => {
    const c = ref.current!
    const barra = c.firstElementChild as HTMLElement
    const linha = barra.offsetHeight
    let atual = 0
    PASSOS.forEach((_, i) => {
      const r = document.getElementById(`passo-${i + 1}`)?.getBoundingClientRect()
      if (!r) return
      if (r.top < innerHeight * 0.45) atual = i
      const alto = Math.max(1, r.height - (i === PASSOS.length - 1 ? innerHeight - linha : 0))
      barra.style.setProperty(`--p${i}`, limitar((linha - r.top) / alto).toFixed(3))
    })
    barra.toggleAttribute('data-presa', c.getBoundingClientRect().top <= 0)
    const texto = `Passo ${atual + 1} de ${PASSOS.length}`
    if (barra.dataset.atual !== `${atual}`) {
      barra.dataset.atual = `${atual}`
      nome.current!.innerHTML = ''
      nome.current!.append(texto, Object.assign(document.createElement('b'), { textContent: PASSOS[atual] }))
      barra.querySelectorAll('a').forEach((a, i) => (i === atual ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')))
    }
  })
  return (
    <div ref={ref} className="caminho">
      <nav className="passos" aria-label="Passos">
        <p>
          <span ref={nome} />
          <Icone nome="seta" className="rotate-90" />
        </p>
        <div>
          {PASSOS.map((p, i) => (
            <Rolar key={p} para={`passo-${i + 1}`}>
              <span className="sr-only">{`Passo ${i + 1}: ${p}`}</span>
              <i style={{ transform: `scaleX(var(--p${i}, 0))` }} />
            </Rolar>
          ))}
        </div>
      </nav>
      {children}
    </div>
  )
}
