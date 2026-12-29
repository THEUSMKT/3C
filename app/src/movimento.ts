import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export function useMenosMovimento() {
  const [menos] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  return menos
}

/** Chama `aoRolar` (no máximo uma vez por quadro) com a posição do elemento na tela. */
export function useRolagem(ref: RefObject<HTMLElement | null>, aoRolar: (r: DOMRect) => void) {
  useEffect(() => {
    let id = 0
    const medir = () => {
      id = 0
      if (ref.current) aoRolar(ref.current.getBoundingClientRect())
    }
    const pedir = () => {
      if (!id) id = requestAnimationFrame(medir)
    }
    medir()
    addEventListener('scroll', pedir, { passive: true })
    addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(id)
      removeEventListener('scroll', pedir)
      removeEventListener('resize', pedir)
    }
    // aoRolar só usa refs; não precisa reassinar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref])
}

/** Marca `data-visto` no elemento quando ele entra na tela (uma vez). O CSS faz a entrada. */
export function useVisto(ref: RefObject<HTMLElement | null>, limite = 0.3) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.dataset.visto = ''
        io.disconnect()
      },
      { threshold: limite },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, limite])
}

/**
 * Rolagem dos botões "Saiba mais" e "Próximo", no mesmo ritmo do salto do mascote.
 * Qualquer toque, roda do mouse ou tecla devolve o controle na hora.
 */
let soltar = () => {}
export function rolarAte(el: HTMLElement, aoFim: () => void, ms = 1050) {
  soltar() // outro botão no meio do caminho: só troca o destino
  const y0 = scrollY
  const t0 = performance.now() + 110
  let id = 0
  const eventos = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const
  const parar = () => {
    soltar()
    aoFim()
  }
  soltar = () => {
    cancelAnimationFrame(id)
    eventos.forEach((e) => removeEventListener(e, parar))
    soltar = () => {}
  }
  const passo = (agora: number) => {
    const u = limitar((agora - t0) / ms)
    const fim = document.documentElement.scrollHeight - innerHeight
    const alvo = limitar(el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0), 0, fim)
    const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2
    if (u > 0) scrollTo({ top: y0 + (alvo - y0) * e, behavior: 'instant' })
    if (u < 1) id = requestAnimationFrame(passo)
    else parar()
  }
  id = requestAnimationFrame(passo)
  eventos.forEach((e) => addEventListener(e, parar, { passive: true }))
}
