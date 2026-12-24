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
