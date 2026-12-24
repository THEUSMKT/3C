import { ARROBA, LINK_PERFIL } from '../config'
import Botao from './Botao'
import Mascote from './Mascote'
import Pulsos from './Pulsos'

export default function Hero() {
  return (
    <section className="hero">
      <div className="malha" aria-hidden>
        <Pulsos cor="#3997f9" linhas={[[5, 11, 1], [9, 14, 6]]} colunas={[[-2, 12, 3], [3, 15, 8]]} />
      </div>
      <header className="topo">
        <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} />
        <a href={LINK_PERFIL} target="_blank" rel="noopener">
          {ARROBA}
        </a>
      </header>
      <div className="hero-texto">
        <h1>Mais clientes para&nbsp;a&nbsp;sua empresa.</h1>
        <p className="linha">Sites, redes sociais e marketing.</p>
        <Botao className="so-desk" />
      </div>
      <Mascote
        clipe="hero"
        prioridade
        larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(70vh, 41vw), min(44vh, 88vw)"
        alt="Mascote da 3C, um robô de casaco preto e laranja com o símbolo da 3C no peito, acenando"
        className="hero-mascote"
      />
      <div className="hero-base so-cel">
        <Botao />
      </div>
    </section>
  )
}
