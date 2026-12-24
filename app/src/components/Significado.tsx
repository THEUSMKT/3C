import { useEffect, useRef } from 'react'
import { COR } from '../config'
import { limitar, useMenosMovimento, useRolagem } from '../movimento'
import Mascote from './Mascote'
import TituloEmpilhado from './TituloEmpilhado'

type Etapa = {
  palavra: string
  clipe: string
  frase: string
  texto: string
  alt: string
  fundo: string
  tinta: string
  cores: [string, string, string, string]
  mascoteNaEsquerda?: boolean
}

const ETAPAS: Etapa[] = [
  {
    palavra: 'Conectar',
    clipe: 'conectar',
    frase: 'Sua marca na frente das pessoas certas.',
    texto: 'Cuidamos das redes sociais e do marketing para que você seja visto por quem pode mesmo comprar de você, e não por qualquer um.',
    alt: 'Mascote da 3C de braços abertos, ligando várias pessoas em volta dele',
    fundo: COR.azul,
    tinta: COR.branco,
    cores: [COR.laranja, COR.azul, COR.noite, COR.branco],
  },
  {
    palavra: 'Criar',
    clipe: 'criar',
    frase: 'Um site e conteúdos que explicam e vendem.',
    texto: 'Sua empresa ganha uma página própria, com a cara dela, feita para levar cada visitante até o contato. E posts que falam a mesma língua.',
    alt: 'Mascote da 3C montando a página de uma empresa com a ponta do dedo',
    fundo: COR.branco,
    tinta: COR.noite,
    cores: [COR.laranja, COR.branco, COR.azul, COR.noite],
    mascoteNaEsquerda: true,
  },
  {
    palavra: 'Converter',
    clipe: 'converter',
    frase: 'Atenção vira contato. Contato vira cliente.',
    texto: 'Curtida não paga conta. Por isso tudo o que fazemos tem um próximo passo claro: a pessoa entrar em contato com a sua empresa.',
    alt: 'Mascote da 3C pulando de alegria enquanto chegam mensagens de clientes',
    fundo: COR.laranja,
    tinta: COR.noite,
    cores: [COR.azul, COR.laranja, COR.noite, COR.branco],
  },
]

function Painel({ etapa: e }: { etapa: Etapa }) {
  const ref = useRef<HTMLElement>(null)
  const parado = useMenosMovimento()
  // As camadas do título se abrem conforme o painel sobe
  useRolagem(ref, (r) => {
    const p = parado ? 1 : limitar(1 - r.top / innerHeight)
    ref.current?.style.setProperty('--abre', p.toFixed(3))
  })
  return (
    <section
      ref={ref}
      className="painel flex min-h-screen w-full flex-col overflow-hidden supports-[height:100svh]:min-h-[100svh] desk:block"
      style={{ backgroundColor: e.fundo, color: e.tinta }}
    >
      <h3 className="px-[4vw] pt-[5vh] desk:px-[3vw] desk:pt-[5vh]" aria-label={e.palavra}>
        <TituloEmpilhado texto={e.palavra} cores={e.cores} alturaMax={0.31} />
      </h3>
      <div
        className={`relative z-20 px-[5vw] pt-[4.5vh] desk:absolute desk:bottom-[9vh] desk:w-[41vw] desk:p-0 ${e.mascoteNaEsquerda ? 'desk:right-[5vw]' : 'desk:left-[3.4vw]'}`}
      >
        <p className="font-texto text-[clamp(1.45rem,3.3vw,3.4rem)] leading-[1.12] font-semibold tracking-[-0.02em] text-balance">{e.frase}</p>
        <p className="mt-3 max-w-[34em] font-texto text-base leading-relaxed font-medium desk:mt-5 desk:text-[clamp(1.05rem,1.35vw,1.35rem)]">{e.texto}</p>
      </div>
      <div className="relative mt-auto flex justify-center desk:static">
        <Mascote
          clipe={e.clipe}
          alt={e.alt}
          className={`relative w-[min(100vw,max(52svh,260px))] desk:absolute! desk:bottom-0 desk:w-[min(86vh,56vw)] ${e.mascoteNaEsquerda ? 'desk:left-0' : 'desk:right-0'}`}
        />
      </div>
    </section>
  )
}

function LogoAnimada() {
  const ref = useRef<HTMLVideoElement>(null)
  const parado = useMenosMovimento()
  useEffect(() => {
    const v = ref.current
    if (!v || parado) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.ended) v.currentTime = 0
          v.play().catch(() => {})
        } else v.pause()
      },
      { threshold: 0.45 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [parado])
  return (
    <video
      ref={ref}
      src={parado ? undefined : './marca/logo-animada.mp4'}
      poster="./marca/logo-animada.webp"
      muted
      playsInline
      preload="metadata"
      width={720}
      height={860}
      aria-label="Animação da marca: conectar, criar e converter formam o símbolo da 3C"
      className="mx-auto h-auto w-[min(76vw,46vh)] desk:w-[min(38vw,68vh)]"
      style={{ maskImage: 'radial-gradient(closest-side, #000 72%, transparent)', WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent)' }}
    />
  )
}

export default function Significado() {
  return (
    <>
      <section
        className="grid min-h-screen w-full items-center gap-6 overflow-hidden px-[5vw] py-12 text-white desk:grid-cols-[1.15fr_1fr] desk:px-[3.4vw]"
        style={{ background: 'radial-gradient(60vw 60vw at 100% 50%, #010f5a, transparent 75%), #020418' }}
      >
        <div>
          <h2 className="titulo text-[clamp(2.3rem,6.1vw,7rem)] leading-[1.02]">
            O nome 3C diz o que a gente faz
          </h2>
          <p className="mt-6 max-w-[30em] font-texto text-[clamp(1.1rem,1.75vw,1.75rem)] leading-snug font-medium desk:mt-9">
            Conectar, Criar e Converter. São os três passos entre alguém que nunca ouviu falar da sua empresa e um cliente novo.
          </p>
        </div>
        <LogoAnimada />
      </section>
      <div className="relative">
        {ETAPAS.map((e) => (
          <Painel key={e.palavra} etapa={e} />
        ))}
      </div>
    </>
  )
}
