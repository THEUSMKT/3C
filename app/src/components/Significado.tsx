import { Fragment, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import { ARROBA, COR } from '../config'
import { limitar, useMenosMovimento, useRolagem, useVisto } from '../movimento'
import { Conversa, Editor, Rede } from './Cenas'
import type { Desenho } from './Cenas'
import Icone from './Icones'
import type { NomeIcone } from './Icones'
import Mascote from './Mascote'
import Pulsos from './Pulsos'
import Simbolo from './Simbolo'
import TituloEmpilhado from './TituloEmpilhado'

type Etapa = {
  palavra: string
  clipe: 'conectar' | 'criar' | 'converter'
  frase: ReactNode
  texto: string
  fichas: [NomeIcone, string][]
  /** a primeira ficha vira a segunda */
  vira?: boolean
  alt: string
  tema: string
  cores: [string, string, string, string]
  mascoteNaEsquerda?: boolean
}

const ETAPAS: Etapa[] = [
  {
    palavra: 'Conectar',
    clipe: 'conectar',
    frase: (
      <>
        Sua marca na frente das <mark>pessoas certas.</mark>
      </>
    ),
    texto: 'Cuidamos das redes sociais e do marketing para você ser visto por quem pode mesmo comprar, e não por qualquer um.',
    fichas: [
      ['redes', 'Redes sociais'],
      ['marketing', 'Marketing'],
    ],
    alt: 'Mascote da 3C de braços abertos, ligando várias pessoas em volta dele',
    tema: 'tema-azul',
    cores: [COR.laranja, COR.azul, COR.noite, COR.branco],
  },
  {
    palavra: 'Criar',
    clipe: 'criar',
    frase: (
      <>
        Um site e conteúdos que <mark>explicam e vendem.</mark>
      </>
    ),
    texto: 'Sua empresa ganha uma página própria, com a cara dela, feita para levar cada visitante até o contato. E posts que falam a mesma língua.',
    fichas: [
      ['site', 'Site próprio'],
      ['redes', 'Posts'],
    ],
    alt: 'Mascote da 3C montando a página de uma empresa com a ponta do dedo',
    tema: 'tema-branco',
    cores: [COR.laranja, COR.branco, COR.azul, COR.noite],
    mascoteNaEsquerda: true,
  },
  {
    palavra: 'Converter',
    clipe: 'converter',
    frase: (
      <>
        Atenção vira contato. Contato <mark>vira cliente.</mark>
      </>
    ),
    texto: 'Curtida não paga conta. Por isso tudo o que fazemos tem um próximo passo claro: a pessoa entrar em contato com a sua empresa.',
    fichas: [
      ['mensagem', 'Mensagem'],
      ['cliente', 'Cliente'],
    ],
    vira: true,
    alt: 'Mascote da 3C pulando de alegria enquanto chegam mensagens de clientes',
    tema: 'tema-laranja',
    cores: [COR.azul, COR.laranja, COR.noite, COR.branco],
  },
]

function Painel({ etapa: e, indice }: { etapa: Etapa; indice: number }) {
  const ref = useRef<HTMLElement>(null)
  const rede: RefObject<Desenho | null> = useRef(null)
  const parado = useMenosMovimento()
  useVisto(ref, 0.4)
  // As camadas do título se abrem e a barrinha do passo enche conforme o painel sobe
  useRolagem(ref, (r) => {
    const p = parado ? 1 : limitar(1 - r.top / innerHeight)
    ref.current?.style.setProperty('--abre', p.toFixed(3))
  })
  return (
    <section ref={ref} className={`painel grade ${e.tema} flex min-h-screen w-full flex-col supports-[height:100svh]:min-h-[100svh] desk:block`}>
      {/* Cabeçalho de story: três passos, o atual enchendo */}
      <div className="story">
        <div className="story-barras" aria-hidden>
          {ETAPAS.map((x, i) => (
            <span key={x.palavra}>
              <i style={{ transform: `scaleX(${i < indice ? 1 : i > indice ? 0 : 'var(--abre, 1)'})` }} />
            </span>
          ))}
        </div>
        <p>
          <img src="./marca/simbolo.webp" alt="" width={256} height={248} loading="lazy" />
          <span>{ARROBA}</span>
          <b>Passo {indice + 1} de 3</b>
        </p>
      </div>
      <h3 className="px-[4vw] pt-[1.4svh] desk:px-[3vw] desk:pt-[1.2vh]" aria-label={e.palavra}>
        <TituloEmpilhado texto={e.palavra} cores={e.cores} alturaMax={0.255} />
      </h3>
      <div className={`painel-texto relative z-20 px-[5vw] desk:absolute desk:p-0 ${e.mascoteNaEsquerda ? 'desk:right-[5vw]' : 'desk:left-[3.4vw]'}`}>
        <p className="frase">{e.frase}</p>
        <p className="texto">{e.texto}</p>
        <ul className="fichas">
          {e.fichas.map(([icone, nome], i) => (
            <Fragment key={nome}>
              {e.vira && i > 0 && (
                <li className="seta" aria-hidden>
                  <Icone nome="seta" />
                </li>
              )}
              <li>
                <Icone nome={icone} />
                {nome}
              </li>
            </Fragment>
          ))}
        </ul>
      </div>
      <div className="painel-chao">
        <Mascote
          clipe={e.clipe}
          alt={e.alt}
          larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(66vh, 42vw), min(32vh, 72vw)"
          className={`painel-mascote ${e.mascoteNaEsquerda ? 'na-esquerda' : ''}`}
          atras={e.clipe === 'conectar' ? <Rede desenho={rede} /> : e.clipe === 'criar' ? <Editor /> : <Conversa />}
          aoTempo={e.clipe === 'conectar' ? (t) => rede.current?.(t) : undefined}
        />
      </div>
    </section>
  )
}

const VERBOS = ['Conectar', 'Criar', 'Converter']

export default function Significado() {
  const verbos = useRef<HTMLParagraphElement>(null)
  const acender = (passo: number) => {
    verbos.current?.querySelectorAll<HTMLElement>('[data-verbo]').forEach((v, i) => (v.dataset.agora = i === passo ? '1' : '0'))
  }
  return (
    <>
      <section className="nome tema-noite grade relative grid min-h-screen w-full items-center content-center gap-4 overflow-hidden px-[5vw] py-10 text-white supports-[height:100svh]:min-h-[100svh] desk:grid-cols-[1.1fr_1fr] desk:px-[3.4vw]">
        <Pulsos cor="#4f86ff" colunas={[[-4, 12, 0.5], [4, 10, 4]]} />
        <div className="relative">
          <h2 className="titulo text-[clamp(2.3rem,min(6.1vw,11vh),7rem)] leading-[1.02] text-balance desk:text-[clamp(2.3rem,min(5.9vw,11vh),7rem)]">
            O nome 3C diz o que a gente faz
          </h2>
          <p ref={verbos} className="mt-5 max-w-[30em] font-texto text-[clamp(1.1rem,1.65vw,1.75rem)] leading-normal font-medium desk:mt-9">
            {VERBOS.map((v, i) => (
              <span key={v}>
                <b data-verbo className="verbo">
                  {v}
                </b>
                {i === 0 ? ', ' : i === 1 ? ' e ' : '. '}
              </span>
            ))}
            São os três passos entre alguém que nunca ouviu falar da sua empresa e um cliente novo.
          </p>
        </div>
        <Simbolo aoPasso={acender} />
      </section>
      <div className="relative">
        {ETAPAS.map((e, i) => (
          <Painel key={e.palavra} etapa={e} indice={i} />
        ))}
      </div>
    </>
  )
}
