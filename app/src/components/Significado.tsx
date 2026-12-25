import { Fragment, useRef } from 'react'
import type { RefObject } from 'react'
import { useVisto } from '../movimento'
import { Rede } from './Cenas'
import type { Desenho } from './Cenas'
import Conversas from './Conversas'
import Estudos from './Estudos'
import Mascote from './Mascote'
import Simbolo from './Simbolo'
import Vitrine from './Vitrine'

const ETAPAS = [
  {
    clipe: 'conectar',
    palavra: 'Conectar',
    linha: 'Redes sociais e marketing para chegar a quem compra.',
    alt: 'Mascote da 3C de braços abertos, no centro de uma rede de conexões',
  },
  {
    clipe: 'criar',
    palavra: 'Criar',
    linha: 'Sites e posts com a cara da sua empresa.',
    alt: 'Mascote da 3C montando o site de uma empresa com a ponta do dedo',
  },
  {
    clipe: 'converter',
    palavra: 'Converter',
    linha: 'Um caminho direto da visita até o seu WhatsApp.',
    alt: 'Mascote da 3C comemorando a chegada de um cliente',
  },
] as const

function Etapa({ etapa: e, indice }: { etapa: (typeof ETAPAS)[number]; indice: number }) {
  const ref = useRef<HTMLElement>(null)
  const rede: RefObject<Desenho | null> = useRef(null)
  useVisto(ref, 0.25)
  return (
    <section ref={ref} className={`etapa ${indice % 2 ? 'invertida' : ''} ${e.clipe === 'conectar' ? '' : 'com-parede'}`}>
      {e.clipe === 'criar' && <Vitrine />}
      {e.clipe === 'converter' && <Conversas />}
      <div className="etapa-texto">
        <span className="numero" aria-hidden>
          0{indice + 1}
        </span>
        <h3>{e.palavra}</h3>
        <p className="linha">{e.linha}</p>
      </div>
      <div className="etapa-cena">
        <Mascote
          clipe={e.clipe}
          alt={e.alt}
          larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(66vh, 40vw), min(40vh, 82vw)"
          className="etapa-mascote"
          atras={e.clipe === 'conectar' ? <Rede desenho={rede} /> : undefined}
          aoTempo={e.clipe === 'conectar' ? (t) => rede.current?.(t) : undefined}
        />
      </div>
    </section>
  )
}

export default function Significado() {
  return (
    <>
      <section className="nome">
        <h2>Três passos até o seu cliente.</h2>
        <Simbolo />
      </section>
      {ETAPAS.map((e, i) => (
        <Fragment key={e.palavra}>
          <Etapa etapa={e} indice={i} />
          {e.clipe === 'conectar' && <Estudos />}
        </Fragment>
      ))}
    </>
  )
}
