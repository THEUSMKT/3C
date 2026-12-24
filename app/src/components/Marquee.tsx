import { Fragment } from 'react'

const PALAVRAS = ['Conectar', 'Criar', 'Converter', 'Sites', 'Redes sociais', 'Marketing', 'Mais clientes', 'Mais vendas']

/** Sinais do mundo digital no lugar dos pontos: tocar, curtir, conversar, avisar */
const SINAIS = [
  <path key="t" d="M5 3.800v16.400c0 .9 1 1.500 1.800 1L20 13c.8-.5.8-1.600 0-2L6.800 2.800c-.8-.5-1.800.1-1.800 1Z" />,
  <path key="c" d="M12 21S2.500 15.600 2.500 9.300A5.100 5.100 0 0 1 12 6.700a5.100 5.100 0 0 1 9.500 2.600C21.500 15.600 12 21 12 21Z" />,
  <path key="m" d="M12 3C6.500 3 2 6.800 2 11.500c0 2.400 1.200 4.600 3.100 6.100L4.300 22l4.900-2.200c.9.200 1.800.3 2.800.3 5.500 0 10-3.800 10-8.600S17.500 3 12 3Z" />,
  <path key="a" d="M12 2.500a6.500 6.500 0 0 0-6.500 6.500v4L3.600 16.500c-.4.700.1 1.500.9 1.500h15c.8 0 1.300-.8.900-1.500L18.500 13V9A6.500 6.500 0 0 0 12 2.500ZM9.300 19.500a2.800 2.800 0 0 0 5.400 0H9.300Z" />,
]

/** 4 cópias idênticas: andar -50% emenda sem salto. */
export default function Marquee() {
  return (
    <div className="relative z-20 w-full overflow-hidden bg-white py-5 desk:py-7">
      <p className="sr-only">Conectar, criar e converter: sites, redes sociais e marketing para ter mais clientes.</p>
      <div aria-hidden className="marquee-track flex w-max whitespace-nowrap">
        {[0, 1, 2, 3].map((copia) => (
          <div key={copia} className="titulo flex shrink-0 items-center text-[clamp(2.3rem,5.4vw,4.6rem)] leading-none text-laranja select-none">
            {PALAVRAS.map((p, i) => (
              <Fragment key={p}>
                <span>{p}</span>
                <svg viewBox="0 0 24 24" className={`mx-[0.42em] size-[0.56em] ${i % 2 ? 'fill-noite' : 'fill-azul'}`}>
                  {SINAIS[i % SINAIS.length]}
                </svg>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
