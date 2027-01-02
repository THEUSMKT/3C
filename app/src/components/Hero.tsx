import Abertura from './Abertura'
import type { Cartao } from './Abertura'
import Botao from './Botao'
import { Rolar } from './Caminho'
import Icone from './Icones'
import Pulsos from './Pulsos'

const Acoes = ({ className }: { className: string }) => (
  <div className={`acoes ${className}`}>
    <Botao curto />
    <Rolar para="passo-1" className="botao botao-vazado botao-desce">
      Saiba mais
      <Icone nome="seta" className="rotate-90" />
    </Rolar>
  </div>
)

export default function Hero({ cartao }: { cartao: Cartao }) {
  return (
    <section className="hero">
      <div className="malha" aria-hidden>
        <Pulsos cor="#3997f9" linhas={[[5, 11, 1], [9, 14, 6]]} colunas={[[-2, 12, 3], [3, 15, 8]]} />
      </div>
      <header className="topo">
        <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} />
      </header>
      <div className="hero-texto">
        <h1 className="manchete">
          <span className="m1">
            <span>
              <i>Mais</i>
            </span>{' '}
            <span>
              <i>clientes</i>
            </span>
          </span>{' '}
          <span className="m2">
            <span>para a sua empresa</span>
          </span>
        </h1>
        <p className="linha">Site e redes sociais<span className="publico"> para trazer contatos no seu WhatsApp</span>.</p>
        <Acoes className="so-desk" />
      </div>
      <div className="hero-palco">
        <Abertura cartao={cartao} />
      </div>
      <Acoes className="hero-base so-cel" />
    </section>
  )
}
