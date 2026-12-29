import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import Icone from './Icones'

/**
 * Painel de tela cheia sobre a página. Fecha no X, no Esc e no botão voltar do celular.
 * A página de trás fica presa com `position: fixed`, que é o que segura a rolagem também no iPhone.
 */
export default function Painel({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const avisar = useRef(aoFechar)
  avisar.current = aoFechar
  // um só caminho para fechar: o histórico. X e Esc "voltam", como o botão do aparelho
  const fechar = () => (history.state?.painel ? history.back() : avisar.current())

  useEffect(() => {
    const d = ref.current!
    const foco = document.activeElement as HTMLElement | null
    const y = scrollY
    if (!history.state?.painel) history.pushState({ ...history.state, painel: true }, '')
    const b = document.body.style
    b.position = 'fixed'
    b.top = `-${y}px`
    b.left = b.right = '0'
    if (d.showModal) d.showModal()
    else d.setAttribute('open', '')
    const voltou = () => avisar.current()
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      fechar()
    }
    addEventListener('popstate', voltou)
    addEventListener('keydown', esc)
    return () => {
      removeEventListener('popstate', voltou)
      removeEventListener('keydown', esc)
      if (d.open) d.close?.()
      b.position = b.top = b.left = b.right = ''
      scrollTo({ top: y, behavior: 'instant' })
      foco?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className="painel"
      aria-modal="true"
      aria-labelledby={titulo}
      onCancel={(e) => {
        e.preventDefault()
        fechar()
      }}
    >
      <div className="painel-topo">
        <button type="button" className="fechar" aria-label="Fechar estudos" onClick={fechar}>
          <Icone nome="fechar" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
