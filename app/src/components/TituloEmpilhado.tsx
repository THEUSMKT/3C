import { useLayoutEffect, useRef } from 'react'

type Props = {
  texto: string
  /** cores das 4 camadas, de trás para a frente */
  cores: [string, string, string, string]
  /** altura máxima da letra, em fração da altura da tela */
  alturaMax?: number
  className?: string
}

/**
 * Título em 4 camadas deslocadas para baixo (efeito retrô do projeto original).
 * O tamanho é medido com a fonte que de fato carregou, então a palavra sempre ocupa a largura
 * certa, seja com a Bamboly ou com a fonte reserva. `--abre` (0 a 1) controla o deslocamento.
 */
export default function TituloEmpilhado({ texto, cores, alturaMax = 1, className = '' }: Props) {
  const caixa = useRef<HTMLSpanElement>(null)
  const frente = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const ajustar = () => {
      const c = caixa.current
      const f = frente.current
      const pai = c?.parentElement
      if (!c || !f || !pai) return
      const estilo = getComputedStyle(pai)
      const livre = pai.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight)
      const atual = parseFloat(getComputedStyle(c).fontSize)
      const largura = f.getBoundingClientRect().width / atual
      if (!largura) return
      const px = Math.min(livre / largura, innerHeight * alturaMax)
      c.style.fontSize = `${px.toFixed(1)}px`
    }
    ajustar()
    const ro = new ResizeObserver(ajustar)
    if (caixa.current?.parentElement) ro.observe(caixa.current.parentElement)
    document.fonts?.ready.then(ajustar)
    document.fonts?.addEventListener('loadingdone', ajustar)
    return () => {
      ro.disconnect()
      document.fonts?.removeEventListener('loadingdone', ajustar)
    }
  }, [texto, alturaMax])

  return (
    <span
      ref={caixa}
      className={`titulo relative block w-max text-[14vw] leading-[0.85] tracking-tight whitespace-nowrap select-none [--passo:6px] desk:[--passo:12px] ${className}`}
    >
      {cores.map((cor, i) => (
        <span
          key={i}
          ref={i === 3 ? frente : undefined}
          aria-hidden={i < 3}
          className={i === 3 ? 'relative inline-block' : 'absolute inset-0'}
          style={{ color: cor, transform: `translateY(calc(var(--passo) * ${3 - i} * var(--abre, 1)))` }}
        >
          {texto}
        </span>
      ))}
    </span>
  )
}
