import { Fragment } from 'react'

const PALAVRAS = ['Conectar', 'Criar', 'Converter', 'Sites', 'Redes sociais', 'Marketing', 'Mais clientes', 'Mais vendas']

/** 4 cópias idênticas: andar -50% emenda sem salto. */
export default function Marquee() {
  return (
    <div className="relative z-20 w-full overflow-hidden bg-white py-6 desk:py-8">
      <p className="sr-only">Conectar, criar e converter: sites, redes sociais e marketing para ter mais clientes.</p>
      <div aria-hidden className="marquee-track flex w-max whitespace-nowrap">
        {[0, 1, 2, 3].map((copia) => (
          <div key={copia} className="titulo flex shrink-0 items-center text-[clamp(2.5rem,6vw,5rem)] leading-none text-laranja select-none">
            {PALAVRAS.map((p, i) => (
              <Fragment key={p}>
                <span>{p}</span>
                <span className={`mx-[0.38em] inline-block size-[0.22em] rounded-full ${i % 2 ? 'bg-noite' : 'bg-azul'}`} />
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
