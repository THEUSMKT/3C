import Botao from './Botao'
import { Rolar } from './Caminho'
import Pouso from './Pouso'

/** Abertura sóbria: marca grande ao fundo, frase e um botão. O mascote só aparece a partir dos passos. */
export default function Hero() {
  return (
    <section className="hero">
      <img className="hero-marca" src="./marca/simbolo.webp" alt="" aria-hidden />
      <header className="topo">
        <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} />
      </header>
      <div className="hero-texto">
        <p className="sobre">Agência 3C</p>
        <h1 className="manchete">Mais clientes para a sua empresa.</h1>
        <p className="linha">Site, redes sociais e marketing para a sua empresa receber contatos no WhatsApp.</p>
        <div className="hero-acoes">
          <Botao curto className="botao-hero" />
          <Rolar para="passo-1" className="saiba">
            Saiba mais ↓
          </Rolar>
        </div>
      </div>
      {/* de onde o mascote salta para o primeiro passo; não aparece aqui */}
      <div className="hero-ponto" aria-hidden>
        <Pouso lugar={0} clipe="hero" alt="" larguras="200px" />
      </div>
    </section>
  )
}
