import { useEffect, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { useMenosMovimento } from '../movimento'
import Icone from './Icones'

/**
 * Trilho horizontal. No toque, o arraste é o do próprio navegador (com encaixe), então a rolagem vertical da página segue livre.
 * O código só soma arraste com o mouse, setas, teclado e a barra de posição.
 */
export default function Carrossel({ nome, children }: { nome: string; children: ReactNode }) {
  const trilho = useRef<HTMLDivElement>(null)
  const barra = useRef<HTMLElement>(null)
  const volta = useRef<HTMLButtonElement>(null)
  const segue = useRef<HTMLButtonElement>(null)
  const parado = useMenosMovimento()

  /** posição de encaixe de cada card */
  const paradas = () => {
    const t = trilho.current!
    const margem = parseFloat(getComputedStyle(t).paddingLeft)
    const fim = t.scrollWidth - t.clientWidth
    return [...t.children].map((c) => Math.min(fim, Math.max(0, (c as HTMLElement).offsetLeft - margem)))
  }
  const ir = (x: number) => trilho.current?.scrollTo({ left: x, behavior: parado ? 'auto' : 'smooth' })
  const passo = (lado: 1 | -1) => {
    const x = trilho.current!.scrollLeft
    const p = paradas()
    ir(lado > 0 ? (p.find((v) => v > x + 8) ?? p[p.length - 1]) : (p.reverse().find((v) => v < x - 8) ?? 0))
  }
  const tecla = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') passo(1)
    else if (e.key === 'ArrowLeft') passo(-1)
    else if (e.key === 'Home') ir(0)
    else if (e.key === 'End') ir(trilho.current!.scrollWidth)
    else return
    e.preventDefault()
  }

  useEffect(() => {
    const t = trilho.current
    if (!t) return
    let quadro = 0
    const marcar = () => {
      quadro = 0
      const fim = t.scrollWidth - t.clientWidth
      const parte = t.clientWidth / t.scrollWidth
      if (barra.current) {
        barra.current.style.width = `${parte * 100}%`
        barra.current.style.transform = `translateX(${(Math.min(fim, Math.max(0, t.scrollLeft)) / t.clientWidth) * 100}%)`
      }
      if (volta.current) volta.current.disabled = t.scrollLeft < 8
      if (segue.current) segue.current.disabled = t.scrollLeft > fim - 8
    }
    const pedir = () => {
      if (!quadro) quadro = requestAnimationFrame(marcar)
    }
    marcar()
    t.addEventListener('scroll', pedir, { passive: true })
    const ro = new ResizeObserver(pedir)
    ro.observe(t)

    // arraste com o mouse
    let inicio: { x: number; rolado: number } | null = null
    let moveu = false
    let antes = { x: 0, t: 0 }
    let vel = 0
    const aperta = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      inicio = { x: e.clientX, rolado: t.scrollLeft }
      antes = { x: e.clientX, t: e.timeStamp }
      vel = 0
      moveu = false
    }
    const move = (e: PointerEvent) => {
      if (!inicio) return
      const d = e.clientX - inicio.x
      if (!moveu && Math.abs(d) < 5) return
      moveu = true
      t.dataset.arrasta = ''
      t.scrollLeft = inicio.rolado - d
      vel = (e.clientX - antes.x) / Math.max(1, e.timeStamp - antes.t)
      antes = { x: e.clientX, t: e.timeStamp }
    }
    const solta = (e: PointerEvent) => {
      if (!inicio) return
      inicio = null
      if (!moveu) return
      const alvo = t.scrollLeft - (e.timeStamp - antes.t < 80 ? vel * 260 : 0)
      const p = paradas()
      const x = p.reduce((a, b) => (Math.abs(b - alvo) < Math.abs(a - alvo) ? b : a))
      ir(x)
      // o encaixe volta quando a animação termina; antes disso ele cortaria o movimento
      const ate = performance.now() + 700
      const espera = () => {
        if (inicio) return
        if (Math.abs(t.scrollLeft - x) > 1 && performance.now() < ate) return void requestAnimationFrame(espera)
        delete t.dataset.arrasta
      }
      espera()
    }
    const clique = (e: MouseEvent) => {
      // soltar o arraste em cima de um link não abre o link
      if (!moveu) return
      moveu = false
      e.preventDefault()
      e.stopPropagation()
    }
    const semFantasma = (e: Event) => e.preventDefault()
    t.addEventListener('pointerdown', aperta)
    addEventListener('pointermove', move)
    addEventListener('pointerup', solta)
    addEventListener('pointercancel', solta)
    t.addEventListener('click', clique, true)
    t.addEventListener('dragstart', semFantasma)
    return () => {
      cancelAnimationFrame(quadro)
      ro.disconnect()
      t.removeEventListener('scroll', pedir)
      t.removeEventListener('pointerdown', aperta)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', solta)
      removeEventListener('pointercancel', solta)
      t.removeEventListener('click', clique, true)
      t.removeEventListener('dragstart', semFantasma)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parado])

  return (
    <div className="carrossel" role="region" aria-roledescription="carrossel" aria-label={nome}>
      <div ref={trilho} className="trilho" tabIndex={0} aria-label={`${nome}: arraste para o lado ou use as setas`} role="group" onKeyDown={tecla}>
        {children}
      </div>
      <div className="carrossel-pe">
        <span className="posicao" aria-hidden>
          <i ref={barra} />
        </span>
        <div className="carrossel-setas">
          <button ref={volta} type="button" aria-label="Estudo anterior" onClick={() => passo(-1)}>
            <Icone nome="seta" className="rotate-180" />
          </button>
          <button ref={segue} type="button" aria-label="Próximo estudo" onClick={() => passo(1)}>
            <Icone nome="seta" />
          </button>
        </div>
      </div>
    </div>
  )
}
