import Botao from './Botao'
import { Rolar } from './Caminho'
import Onda from './Onda'
import Pouso from './Pouso'

/** Abertura sóbria: uma onda de luz revela a tela, com o mascote já pendurado no botão. */
export default function Hero() {
  return (
    <section className="hero">
      <header className="topo">
        <img src="./marca/simbolo.webp" alt="3C" width={256} height={248} />
      </header>
      {/* o mascote já está em cena, pendurado atrás do botão; ao clicar ele cai para a apresentação */}
      <div className="hero-teatro">
        <div className="hero-cena">
          <img className="hero-marca" src="./marca/simbolo.webp" alt="" aria-hidden />
          <Pouso lugar={0} clipe="hero" alt="Mascote da 3C, um robô de casaco preto e laranja, pendurado no botão" larguras="min(80vw, 50vh)" className="hero-boneco" />
        </div>
        {/* camada da frente, com a mesma medida: o botão cobre o corpo e só as mãos passam por cima dele */}
        <div className="hero-cena hero-frente">
          <div className="hero-boneco aspect-square">
            <Rolar para="passo-1" className="pendura" atraso={420}>
              <span>Clique aqui</span>
            </Rolar>
            <img className="maos" src="./mascote/hero-maos.webp" alt="" aria-hidden />
          </div>
        </div>
      </div>
      <div className="hero-texto">
        <p className="sobre">Agência 3C</p>
        <h1 className="manchete">Mais clientes para a sua empresa.</h1>
        <p className="linha">Site, redes sociais e marketing para a sua empresa receber contatos no WhatsApp.</p>
        <div className="hero-acoes">
          <Botao curto className="botao-hero" />
        </div>
      </div>
      <Onda />
    </section>
  )
}
