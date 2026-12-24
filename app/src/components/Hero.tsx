import { useRef } from 'react'
import { ARROBA, COR, LINK_CONTATO, LINK_PERFIL } from '../config'
import Icone from './Icones'
import Mascote from './Mascote'
import Pulsos from './Pulsos'
import Sistema from './Sistema'
import TituloEmpilhado from './TituloEmpilhado'

const CAMADAS = [COR.azul, COR.laranja, COR.noite, COR.branco] as [string, string, string, string]

const Mensagem = ({ className }: { className: string }) => (
  <p className={`font-texto leading-[1.32] font-semibold tracking-[-0.01em] ${className}`}>
    A 3C faz a sua empresa aparecer na internet e <mark>ganhar mais clientes.</mark>
  </p>
)

const Botao = ({ className }: { className: string }) => (
  <a href={LINK_CONTATO} target="_blank" rel="noopener" className={`botao camadas ${className}`}>
    <span>
      Quero mais clientes
      <small>Chame a gente no WhatsApp</small>
    </span>
    <Icone nome="enviar" />
  </a>
)

export default function Hero() {
  const sistema = useRef<HTMLDivElement>(null)

  return (
    <section className="hero tema-laranja relative w-full bg-laranja" style={{ overflow: 'clip' }}>
      <div className="grade absolute inset-0" aria-hidden>
        <Pulsos cor="#ffd9c2" linhas={[[5, 9, 0.8], [9, 12, 5]]} colunas={[[-3, 11, 2.6], [4, 13, 7]]} />
      </div>

      {/* Mascote: na frente do título, sobe por cima dele com a rolagem */}
      <div className="hero-mascote pointer-events-none absolute inset-x-0 top-0 z-10 overflow-clip desk:inset-0 desk:overflow-visible">
        <Mascote
          clipe="hero"
          prioridade
          seguidor={sistema}
          larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(74vh, 52vw), min(48vh, 88vw)"
          alt="Mascote da 3C, um robô de casaco preto e laranja com o símbolo da 3C no peito, acenando"
          className="absolute!"
        />
      </div>

      <div className="hero-texto sticky top-0 z-[5] w-full">
        <header className="flex items-center justify-between px-[5vw] pt-3 desk:px-[6vw] desk:pt-[2.2vh]">
          <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} className="h-10 w-auto desk:h-13" />
          <a href={LINK_PERFIL} target="_blank" rel="noopener" className="py-2 font-texto text-[0.95rem] font-semibold text-noite desk:text-lg">
            {ARROBA}
          </a>
        </header>
        <h1 className="px-[4vw] pt-[1.2svh] desk:px-[3vw] desk:pt-[1.4vh]">
          <span className="sr-only">Venda mais pela internet com a 3C</span>
          <span aria-hidden className="hidden desk:block">
            <TituloEmpilhado texto="Venda mais" cores={CAMADAS} alturaMax={0.225} className="mx-auto" />
          </span>
          <span aria-hidden className="block space-y-[1.4vh] desk:hidden">
            <TituloEmpilhado texto="Venda" cores={CAMADAS} alturaMax={0.16} className="mx-auto" />
            <TituloEmpilhado texto="mais" cores={CAMADAS} alturaMax={0.16} className="mx-auto" />
          </span>
        </h1>
        {/* Computador: mensagem e botão ao lado da cabeça do mascote; embaixo, o sistema passa por trás dele */}
        <div className="hero-lados hidden items-start justify-between px-[6vw] text-noite desk:flex">
          <Mensagem className="w-[var(--coluna)] text-[clamp(1.05rem,min(1.7vw,3.1vh),2.2rem)]" />
          <Botao className="w-[var(--coluna)]" />
        </div>
        <Sistema ref={sistema} className="absolute inset-x-0 bottom-[4.5vh] hidden px-[6vw] desk:block" />
      </div>

      {/* Celular: a mensagem, o botão e o sistema formam a base, na frente do mascote */}
      <div className="hero-base tema-noite relative z-20 bg-noite px-[5vw] text-white desk:hidden">
        <Mensagem className="text-[clamp(1.06rem,4.72vw,1.9rem)]" />
        <Botao className="mt-4" />
        <Sistema className="mt-9" />
      </div>
    </section>
  )
}
