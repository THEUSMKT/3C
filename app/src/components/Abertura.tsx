import { CAMERAS } from '../clipes'
import Icone from './Icones'
import Pouso from './Pouso'

/** vivo: nasce animado na ponta do dedo | pronto: já estava lá */
export type Cartao = '' | 'vivo' | 'pronto'

/** Palco da abertura: o lugar do mascote-guia (Guia.tsx), o chão e o cartão dos estudos, que nasce na ponta do dedo dele. */
/** onde ficam os pés dele dentro da caixa */
const c = CAMERAS.hero
const PES = { left: `${(0.5 - c.x / c.vh) * 100}%`, top: `${(0.5 + c.y / c.vh) * 100}%` }

export default function Abertura({ cartao, aoAbrir }: { cartao: Cartao; aoAbrir: () => void }) {
  return (
    <div className="abertura" data-chegou={cartao ? '' : undefined}>
      <span className="chao" aria-hidden />
      {/* suspense: algo está chegando onde ele vai aparecer; some quando ele aponta */}
      <div className="portal" style={PES} aria-hidden>
        <i />
        <i />
        <i />
        <em />
        <p>
          Olha quem vem aí<b>.</b>
          <b>.</b>
          <b>.</b>
        </p>
      </div>
      <Pouso
        lugar={0}
        clipe="hero"
        alt="Mascote da 3C, um robô de casaco preto e laranja com o símbolo da 3C no peito, apontando para o cartão dos estudos"
        larguras="(min-aspect-ratio: 1/1) and (min-width: 768px) min(62vh, 39vw), min(32vh, 80vw)"
        className="absolute inset-0"
      />
      <button type="button" className="cartao" aria-haspopup="dialog" onClick={aoAbrir} data-vivo={cartao === 'vivo' ? '' : undefined} data-pronto={cartao === 'pronto' ? '' : undefined}>
        <b>A diferença que um bom marketing faz</b>
        <span>
          Ver os estudos
          <Icone nome="seta" />
        </span>
      </button>
    </div>
  )
}
