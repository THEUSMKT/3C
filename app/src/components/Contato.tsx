import { useRef } from 'react'
import { ARROBA, COR, LINK_CONTATO, LINK_PERFIL } from '../config'
import { useVisto } from '../movimento'
import Icone from './Icones'
import Mascote from './Mascote'
import Pulsos from './Pulsos'
import TituloEmpilhado from './TituloEmpilhado'

const CAMADAS = [COR.laranja, COR.noite, COR.azul, COR.branco] as [string, string, string, string]

export default function Contato() {
  const conversa = useRef<HTMLDivElement>(null)
  useVisto(conversa, 0.5)
  return (
    <section id="contato" className="contato tema-noite grade relative z-10 flex min-h-screen w-full flex-col text-white supports-[height:100svh]:min-h-[100svh]">
      <Pulsos cor="#4f86ff" colunas={[[1, 10, 4], [3, 13, 1]]} />
      <h2 className="relative px-[4vw] pt-[4svh] desk:px-[3vw] desk:pt-[6vh]">
        <span className="sr-only">Bora vender mais?</span>
        <span aria-hidden className="hidden desk:block">
          <TituloEmpilhado texto="Bora vender mais?" cores={CAMADAS} />
        </span>
        <span aria-hidden className="block space-y-[1.4vh] desk:hidden">
          <TituloEmpilhado texto="Bora" cores={CAMADAS} alturaMax={0.118} />
          <TituloEmpilhado texto="vender" cores={CAMADAS} alturaMax={0.118} />
          <TituloEmpilhado texto="mais?" cores={CAMADAS} alturaMax={0.118} />
        </span>
      </h2>

      <div className="relative flex flex-1 flex-col desk:block">
        <div className="relative z-20 px-[5vw] pt-[3.4svh] desk:w-[52vw] desk:px-[3.4vw] desk:pt-[6.5vh]">
          <p className="frase desk:max-w-[17em]">
            Chame a gente no <mark>WhatsApp</mark> e conte o que a sua empresa faz.
          </p>
          {/* O que acontece depois do toque: a conversa já aberta, com a mensagem pronta */}
          <div ref={conversa} className="direct">
            <p className="direct-topo">
              <img src="./marca/simbolo.webp" alt="" width={256} height={248} loading="lazy" />
              <b>3C Agência</b>
              <span>WhatsApp</span>
            </p>
            <div className="direct-falas" aria-hidden>
              <p className="fala-voce">Oi! Quero vender mais.</p>
              <p className="fala-3c">Oi! O que a sua empresa faz?</p>
            </div>
            <a href={LINK_CONTATO} target="_blank" rel="noopener" className="botao camadas">
              <span>Chamar no WhatsApp</span>
              <Icone nome="enviar" />
            </a>
          </div>
          <p className="mt-6 font-texto text-base font-medium desk:mt-8 desk:text-lg">
            Quer conhecer a gente antes?{' '}
            <a href={LINK_PERFIL} target="_blank" rel="noopener" className="inline-block py-1 underline decoration-2 underline-offset-4 hover:text-claro">
              Veja o perfil {ARROBA}
            </a>
          </p>
        </div>
        <div className="mt-auto flex justify-center desk:static">
          <Mascote
            clipe="cta"
            alt="Mascote da 3C apontando para você"
            larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(66vh, 43vw), min(44vh, 80vw)"
            className="relative w-[min(100vw,56svh)] desk:absolute! desk:right-[2vw] desk:bottom-0 desk:w-[min(76vh,47vw)]"
          />
        </div>
      </div>

      <footer className="relative z-20 flex flex-col gap-4 bg-noite px-[5vw] py-7 font-texto text-[0.95rem] font-medium desk:flex-row desk:items-center desk:justify-between desk:px-[3.4vw]">
        <div className="flex items-center gap-4">
          <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} loading="lazy" className="h-12 w-auto" />
          <span>Conectar. Criar. Converter.</span>
        </div>
        <p>Sócios: Eduarda Karloh, Matheus Beck e Gabriel Machado</p>
      </footer>
    </section>
  )
}
