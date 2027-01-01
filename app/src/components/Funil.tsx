// O caminho até virar cliente: a mídia atrai, a página convence, a pessoa chama. Sem números: é o método, não um resultado.
const ETAPAS = [
  ['Mídia', 'atrai'],
  ['Página', 'convence'],
  ['Cliente', 'compra'],
]

export function Fluxo() {
  return (
    <ol className="fluxo" aria-label="A mídia atrai, a página convence, o cliente compra">
      {ETAPAS.map(([nome, faz]) => (
        <li key={nome}>
          <b>{nome}</b>
          <span>{faz}</span>
        </li>
      ))}
    </ol>
  )
}

const ARCOS = [
  [60, 185],
  [195, 120],
  [330, 62],
]

export default function Funil() {
  return (
    <svg className="funil" viewBox="0 0 400 390" aria-hidden>
      <path className="funil-parede" d="M15 60 L138 330 V385 M385 60 L262 330 V385" />
      {ARCOS.map(([y, rx], i) => (
        <ellipse key={y} className={`funil-arco a${i}`} cx="200" cy={y} rx={rx} ry={rx * 0.16} />
      ))}
      {/* muita gente entra em cinza e sai em laranja, afunilada */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = 40 + ((i * 97) % 320)
        const inicio = `-${(i * 0.31).toFixed(2)}s`
        return (
          <circle key={i} r="6" fill="#8fa6e0">
            <animateMotion dur="4.2s" begin={inicio} repeatCount="indefinite" path={`M${x} 20 Q${x} 150 ${200 + (x - 200) * 0.34} 230 T200 385`} />
            <animate attributeName="fill" dur="4.2s" begin={inicio} repeatCount="indefinite" values="#8fa6e0;#8fa6e0;#ff8a1f;#ff6200" keyTimes="0;0.4;0.62;1" />
            <animate attributeName="opacity" dur="4.2s" begin={inicio} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.1;0.88;1" />
          </circle>
        )
      })}
    </svg>
  )
}
