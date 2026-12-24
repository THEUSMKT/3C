import { ARROBA, COR, LINK_CONTATO, LINK_PERFIL } from '../config'
import Mascote from './Mascote'
import TituloEmpilhado from './TituloEmpilhado'

const CAMADAS = [COR.laranja, COR.noite, COR.azul, COR.branco] as [string, string, string, string]

export default function Contato() {
  return (
    <section
      id="contato"
      className="relative z-10 flex min-h-screen w-full flex-col overflow-hidden text-white"
      style={{ background: 'radial-gradient(70vw 60vh at 74% 100%, #0a4dff, #010f5a 45%, transparent 78%), #020418' }}
    >
      <h2 className="px-[4vw] pt-[7vh] desk:px-[3vw]">
        <span className="sr-only">Bora vender mais?</span>
        <span aria-hidden className="hidden desk:block">
          <TituloEmpilhado texto="Bora vender mais?" cores={CAMADAS} />
        </span>
        <span aria-hidden className="block space-y-[1.4vh] desk:hidden">
          <TituloEmpilhado texto="Bora" cores={CAMADAS} alturaMax={0.15} />
          <TituloEmpilhado texto="vender" cores={CAMADAS} alturaMax={0.15} />
          <TituloEmpilhado texto="mais?" cores={CAMADAS} alturaMax={0.15} />
        </span>
      </h2>

      <div className="relative flex flex-1 flex-col desk:block">
        <div className="relative z-20 px-[5vw] pt-[5vh] desk:w-[50vw] desk:px-[3.4vw] desk:pt-[8vh]">
          <p className="font-texto text-[clamp(1.35rem,2.6vw,2.7rem)] leading-[1.18] font-semibold tracking-[-0.015em] text-balance">
            Mande QUERO no nosso direct e conte o que a sua empresa faz.
          </p>
          <a
            href={LINK_CONTATO}
            target="_blank"
            rel="noopener"
            className="mt-6 inline-block w-full bg-laranja px-6 py-5 text-center font-texto text-[clamp(1.1rem,1.7vw,1.7rem)] leading-tight font-semibold text-noite transition-colors hover:bg-white desk:mt-9 desk:w-auto desk:px-10 desk:py-6"
          >
            Mandar QUERO no Instagram
          </a>
          <p className="mt-4 font-texto text-base font-medium desk:mt-5 desk:text-lg">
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
            className="relative w-[min(100vw,56vh)] desk:absolute! desk:right-[2vw] desk:bottom-0 desk:w-[min(74vh,48vw)]"
          />
        </div>
      </div>

      <footer className="relative z-20 flex flex-col gap-4 bg-noite px-[5vw] py-7 font-texto text-[0.95rem] font-medium desk:flex-row desk:items-center desk:justify-between desk:px-[3.4vw]">
        <div className="flex items-center gap-4">
          <img src="./marca/simbolo.webp" alt="3C" width={160} height={155} loading="lazy" className="h-12 w-auto" />
          <span>Conectar. Criar. Converter.</span>
        </div>
        <p>Sócios: Eduarda Karloh, Matheus Beck e Gabriel Machado</p>
      </footer>
    </section>
  )
}
