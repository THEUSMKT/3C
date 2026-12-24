import { useRef } from 'react'
import { ARROBA, COR, LINK_CONTATO, LINK_PERFIL } from '../config'
import { limitar, useMenosMovimento, useRolagem } from '../movimento'
import Mascote from './Mascote'
import TituloEmpilhado from './TituloEmpilhado'

// Esquerda: o que a 3C faz. Direita: o que isso traz para a empresa.
const ESQUERDA = ['sites', 'posts', 'redes', 'marca']
const DIREITA = ['visita', 'contato', 'cliente', 'venda']
const CAMADAS = [COR.azul, COR.laranja, COR.noite, COR.branco] as [string, string, string, string]

const Mensagem = ({ className }: { className: string }) => (
  <p className={`font-texto leading-[1.25] font-semibold tracking-[-0.01em] text-balance ${className}`}>
    A 3C faz a sua empresa aparecer na internet e ganhar mais clientes.
  </p>
)

const Botao = ({ className }: { className: string }) => (
  <a
    href={LINK_CONTATO}
    target="_blank"
    rel="noopener"
    className={`block px-5 py-4 text-center font-texto leading-tight font-semibold transition-colors ${className}`}
  >
    Quero mais clientes
    <span className="mt-1 block text-[0.9rem] font-medium">Mande QUERO no nosso Instagram</span>
  </a>
)

function Colunas({ className }: { className: string }) {
  const coluna = (lista: string[], lado: -1 | 1) => (
    <div className={`flex flex-col gap-0.5 desk:gap-2 ${lado === 1 ? 'items-end text-right' : ''}`} style={{ opacity: 'var(--palavras, .35)' }}>
      {lista.map((p, i) => (
        <span
          key={p}
          data-lado={lado}
          data-i={i}
          className="font-texto text-[clamp(1.5rem,5.4vw,7.5rem)] desk:text-[min(5.4vw,8.8vh)] leading-[1.1] font-medium text-white uppercase select-none"
          style={{ transition: 'transform 0.05s linear' }}
        >
          {p}
        </span>
      ))}
    </div>
  )
  return (
    <div aria-hidden className={`pointer-events-none justify-between ${className}`}>
      {coluna(ESQUERDA, -1)}
      {coluna(DIREITA, 1)}
    </div>
  )
}

export default function Hero() {
  const secao = useRef<HTMLElement>(null)
  const parado = useMenosMovimento()

  useRolagem(secao, (r) => {
    const progresso = parado ? 1 : limitar(-r.top / (r.height - innerHeight))
    const escala = innerWidth < 768 ? 0.5 : 1
    secao.current?.querySelectorAll<HTMLElement>('[data-lado]').forEach((el) => {
      const deslocamento = Number(el.dataset.lado) * (60 + Number(el.dataset.i) * 40) * escala
      el.style.transform = `translateX(${deslocamento * (1 - progresso)}px)`
    })
    secao.current?.style.setProperty('--palavras', (0.35 + progresso * 0.65).toFixed(3))
  })

  return (
    <section ref={secao} className="relative h-[128svh] min-h-[780px] overflow-x-clip desk:h-[120vh] desk:min-h-[720px] w-full bg-laranja" style={{ overflow: 'clip' }}>
      {/* Mascote: na frente do título, sobe por cima dele com a rolagem */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[min(71svh,calc(100svh-205px))] overflow-clip desk:inset-0 desk:h-auto desk:overflow-visible">
        <Mascote
          clipe="hero"
          prioridade
          alt="Mascote da 3C, um robô de casaco preto e laranja com o símbolo da 3C no peito, acenando"
          className="absolute! top-[27svh] desk:top-auto left-1/2 w-[min(68svh,122vw)] -translate-x-1/2 desk:bottom-0 desk:w-[min(98vh,68vw)]"
        />
      </div>

      <div className="sticky top-0 z-[5] h-[100svh] min-h-[600px] desk:h-screen w-full">
        <header className="flex items-center justify-between px-[4vw] pt-[1.6vh] desk:px-[3vw] desk:pt-[2.2vh]">
          <img src="./marca/simbolo.webp" alt="3C" width={160} height={155} className="h-10 w-auto desk:h-13" />
          <a href={LINK_PERFIL} target="_blank" rel="noopener" className="py-2 font-texto text-[0.95rem] font-semibold text-noite desk:text-lg">
            {ARROBA}
          </a>
        </header>
        <h1 className="px-[4vw] pt-[1.4vh] desk:px-[3vw] desk:pt-[1.6vh]">
          <span className="sr-only">Venda mais pela internet com a 3C</span>
          <span aria-hidden className="hidden desk:block">
            <TituloEmpilhado texto="Venda mais" cores={CAMADAS} alturaMax={0.225} className="mx-auto" />
          </span>
          <span aria-hidden className="block space-y-[1.4vh] desk:hidden">
            <TituloEmpilhado texto="Venda" cores={CAMADAS} alturaMax={0.16} className="mx-auto" />
            <TituloEmpilhado texto="mais" cores={CAMADAS} alturaMax={0.16} className="mx-auto" />
          </span>
        </h1>
        {/* Computador: mensagem e botão ao lado da cabeça do mascote */}
        <div className="mt-[7.5vh] hidden items-start justify-between px-[6vw] text-noite desk:flex">
          <Mensagem className="w-[22vw] text-[clamp(1.05rem,min(1.85vw,3.3vh),2.2rem)]" />
          <Botao className="w-[22vw] bg-noite text-[clamp(1rem,1.5vw,1.5rem)] text-white hover:bg-azul" />
        </div>
        <Colunas className="absolute inset-x-0 bottom-[3vh] hidden px-[6vw] desk:flex" />
      </div>

      {/* Celular: a mensagem e o botão formam a base, na frente do mascote */}
      <div className="absolute inset-x-0 top-[min(71svh,calc(100svh-205px))] min-h-[330px] overflow-hidden bottom-0 z-20 bg-noite px-[5vw] pt-5 text-white desk:hidden">
        <Mensagem className="text-[clamp(1.12rem,2.9vw,1.9rem)]" />
        <Botao className="mt-4 bg-laranja text-noite" />
        <Colunas className="mt-7 flex" />
      </div>
    </section>
  )
}
