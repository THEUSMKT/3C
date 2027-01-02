import Botao from './Botao'
import { Rolar } from './Caminho'
import Icone from './Icones'
import Onda from './Onda'
import Pouso from './Pouso'

/** Abertura sóbria: uma onda de luz revela a tela e depois o mascote vem do fundo da logo. */
export default function Hero() {
  return (
    <section className="hero">
      <header className="topo">
        <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} />
      </header>
      {/* o mascote sai de dentro da logo grande e espera ali, pronto para saltar */}
      <div className="hero-cena">
        <img className="hero-marca" src="./marca/simbolo.webp" alt="" aria-hidden />
        <Pouso lugar={0} clipe="hero" alt="Mascote da 3C, um robô de casaco preto e laranja" larguras="min(80vw, 50vh)" className="hero-boneco" />
      </div>
      <div className="hero-texto">
        <p className="sobre">Agência 3C</p>
        <h1 className="manchete">Mais clientes para a sua empresa.</h1>
        <p className="linha">Site, redes sociais e marketing para a sua empresa receber contatos no WhatsApp.</p>
        <div className="hero-acoes">
          <Botao curto className="botao-hero" />
          <Rolar para="passo-1" className="saiba botao-desce">
            Saiba mais
            <Icone nome="seta" className="rotate-90" />
          </Rolar>
        </div>
      </div>
      <Onda />
    </section>
  )
}
