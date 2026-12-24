import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

export const limitar = (v: number) => Math.min(1, Math.max(0, v))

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
