import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { guia } from '../guia'
import { useVisto } from '../movimento'
import Caminho, { PASSOS, Proximo } from './Caminho'
import { Rede } from './Cenas'
import type { Desenho } from './Cenas'
import Duvidas from './Duvidas'
import Entrega from './Entrega'
import Funil, { Fluxo } from './Funil'
import Equipe from './Equipe'
import Estudos from './Estudos'
import Icone from './Icones'
import Painel from './Painel'
import Pouso from './Pouso'
import Simbolo from './Simbolo'
import Vitrine from './Vitrine'

const ETAPAS = [
  {
    clipe: 'conectar',
    palavra: 'Conectar',
    linha: 'Redes sociais e marketing para chegar a quem compra.',
    itens: ['Conteúdo para o mês inteiro', 'Captação de tudo em um dia só'],
    alt: 'Mascote da 3C de braços abertos, no centro de uma rede de conexões',
  },
  {
    clipe: 'criar',
    palavra: 'Criar',
    linha: 'Sites e posts com a cara da sua empresa.',
    itens: ['Página própria da sua empresa', 'No ar em até 24h após fechar'],
    alt: 'Mascote da 3C montando o site de uma empresa com a ponta do dedo',
  },
  {
    clipe: 'converter',
    palavra: 'Converter',
    linha: 'Marketing e página não são enfeite: são para trazer cliente.',
    itens: ['Análise todo mês do que deu certo'],
    alt: 'Mascote da 3C comemorando no fim do funil que leva até o cliente',
  },
] as const

function Etapa({ etapa: e, indice }: { etapa: (typeof ETAPAS)[number]; indice: number }) {
  const ref = useRef<HTMLElement>(null)
  const rede: RefObject<Desenho | null> = useRef(null)
  const [aberto, setAberto] = useState(false)
  useEffect(() => {
    // recarregou com o painel aberto: a marca no histórico não vale mais
    if (history.state?.painel) history.replaceState({ ...history.state, painel: undefined }, '')
  }, [])
  useVisto(ref, 0.25)
  // a rede do Conectar anda no relógio do mascote enquanto ele está no passo
  useEffect(() => {
    if (e.clipe !== 'conectar') return
    guia.ouvintes.set(1, (t) => rede.current?.(t))
    return () => void guia.ouvintes.delete(1)
  }, [e.clipe])
  return (
    <section ref={ref} id={`passo-${indice + 1}`} className={`etapa ${indice % 2 ? 'invertida' : ''} ${e.clipe === 'criar' ? 'com-parede' : ''}`}>
      {e.clipe === 'criar' && <Vitrine />}
      <div className="etapa-texto">
        <h3>{e.palavra}</h3>
        <p className="linha">{e.linha}</p>
        {e.clipe === 'converter' && <Fluxo />}
        <ul className="itens">
          {e.itens.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
        {e.clipe === 'conectar' && (
          <button type="button" className="ver-estudos" aria-haspopup="dialog" onClick={() => setAberto(true)}>
            Ver os estudos
            <Icone nome="seta" />
          </button>
        )}
      </div>
      <div className="etapa-cena">
        {e.clipe === 'converter' && <Funil />}
        <Pouso
          lugar={indice + 1}
          clipe={e.clipe}
          alt={e.alt}
          larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(66vh, 40vw), min(40vh, 82vw)"
          className="etapa-mascote"
          atras={e.clipe === 'conectar' ? <Rede desenho={rede} /> : undefined}
        />
      </div>
      {aberto && (
        <Painel titulo="estudos-titulo" aoFechar={() => setAberto(false)}>
          <Estudos />
        </Painel>
      )}
      <Proximo para={`passo-${indice + 2}`} nome={PASSOS[indice + 1]} />
    </section>
  )
}

export default function Significado() {
  return (
    <Caminho>
      {ETAPAS.map((e, i) => (
        <Etapa key={e.palavra} etapa={e} indice={i} />
      ))}
      {/* Passo 4: as três fitas se unem no 3C, o que a pessoa recebe e quem faz */}
      <div id="passo-4">
        <section className="nome">
          <div>
            <h2>A gente faz com você.</h2>
          </div>
          <Simbolo />
          <Pouso
            lugar={4}
            clipe="junto"
            alt="Mascote da 3C apresentando o símbolo da agência"
            larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) 26vw, 50vw"
            className="nome-mascote"
          />
        </section>
        <Entrega />
        <Equipe />
        <Duvidas />
        <Proximo para="contato" nome="Diagnóstico grátis" />
      </div>
    </Caminho>
  )
}
