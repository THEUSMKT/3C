import { useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { LINK_CONTATO } from '../config'
import { guia } from '../guia'
import { limitar, rolarAte, useMenosMovimento, useRolagem } from '../movimento'
import Icone from './Icones'

export const PASSOS = ['Conectar', 'Criar', 'Converter', 'A gente faz com você']

const LUGAR: Record<string, number> = { contato: 5 }

/** Rola até um trecho da página, sem encher o histórico do navegador, e manda o mascote na frente. */
export function Rolar({ para, className, rotulo, atraso, children }: { para: string; className?: string; rotulo?: string; atraso?: number; children: ReactNode }) {
  const parado = useMenosMovimento()
  const ir = (e: MouseEvent) => {
    e.preventDefault()
    const alvo = document.getElementById(para)
    if (!alvo) return
    if (parado) return alvo.scrollIntoView({ behavior: 'instant', block: 'start' })
    const partir = () => {
      guia.ir(LUGAR[para] ?? Number(para.slice(-1)))
      rolarAte(alvo, () => {
        guia.rolando = false
        guia.aoRolar()
      })
      guia.rolando = true
    }
    if (!atraso) return partir()
    // o botão faz a animação dele antes
    const botao = e.currentTarget as HTMLElement
    if (botao.hasAttribute('data-solto')) return
    botao.setAttribute('data-solto', '')
    setTimeout(partir, atraso)
    setTimeout(() => botao.removeAttribute('data-solto'), 1900)
  }
  return (
    <a href={`#${para}`} onClick={ir} className={className} aria-label={rotulo}>
      {children}
    </a>
  )
}

export function Proximo({ para, nome }: { para: string; nome: string }) {
  return (
    <Rolar para={para} className="proximo" rotulo={`Continuar: ${nome}`}>
      <b>Continuar</b>
      <i aria-hidden>
        <Icone nome="seta" className="rotate-90" />
      </i>
    </Rolar>
  )
}

/**
 * Os quatro passos com a barra de progresso. A barra é parte da página: aparece embaixo da abertura, avisando que há mais,
 * e gruda no topo enquanto a pessoa percorre os passos.
 */
export default function Caminho({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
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
    if (barra.dataset.atual !== `${atual}`) {
      barra.dataset.atual = `${atual}`
      // na última parte, os três ficam acesos
      barra.querySelectorAll('div a').forEach((a, i) => (i === atual || atual === 3 ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')))
    }
  })
  return (
    <div ref={ref} className="caminho">
      <nav className="passos" aria-label="Conectar, Criar, Converter">
        <div>
          {PASSOS.slice(0, 3).map((p, i) => (
            <Rolar key={p} para={`passo-${i + 1}`}>
              <span>{p}</span>
              <b>
                <i style={{ transform: `scaleX(var(--p${i}, 0))` }} />
              </b>
            </Rolar>
          ))}
        </div>
        <a className="passos-zap" href={LINK_CONTATO} target="_blank" rel="noopener noreferrer" aria-label="Chamar a 3C no WhatsApp">
          WhatsApp
        </a>
      </nav>
      {children}
    </div>
  )
}
