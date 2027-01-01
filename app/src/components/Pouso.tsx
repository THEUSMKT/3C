import type { ReactNode } from 'react'
import { CLIPES } from '../clipes'
import type { NomeLaco } from '../clipes'
import { useGuia } from '../guia'

type Props = {
  /** 0 abertura, 1 a 4 passos, 5 contato */
  lugar: number
  clipe: NomeLaco
  alt: string
  larguras: string
  className?: string
  /** cena desenhada atrás do mascote, na mesma caixa */
  atras?: ReactNode
}

/** Lugar onde o mascote-guia pousa. Se ele não puder voar, a imagem parada ocupa o lugar. */
export default function Pouso({ lugar, clipe, alt, larguras, className = '', atras }: Props) {
  const estado = useGuia()
  // enquanto o vídeo da entrada carrega, ele já aparece ali, em guarda
  const guarda = estado === 'espera' && lugar === 0
  const { recorte, base } = CLIPES[guarda ? 'soco' : clipe]
  const [x, y, l, a] = recorte.map((n) => `${(n * 100).toFixed(3)}%`)
  return (
    <div className={`mascote pointer-events-none aspect-square ${className}`} data-pouso={lugar} role="img" aria-label={alt}>
      {atras}
      {guarda && <img src={`./mascote/soco-${base.m}.webp`} alt="" className="absolute max-w-none" style={{ left: x, top: y, width: l, height: a }} />}
      {estado === 'parado' && (
        <img
          src={`./mascote/${clipe}-${base.m}.webp`}
          srcSet={Object.values(base).map((b) => `./mascote/${clipe}-${b}.webp ${Math.round(b * recorte[2])}w`).join(', ')}
          sizes={larguras}
          alt=""
          loading={lugar ? 'lazy' : 'eager'}
          decoding="async"
          className="absolute max-w-none"
          style={{ left: x, top: y, width: l, height: a }}
        />
      )}
    </div>
  )
}
