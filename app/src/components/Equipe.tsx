import { useRef } from 'react'
import { useVisto } from '../movimento'

/** Fotos só enquadradas e reduzidas, sem retoque nem metadados (public/equipe). `l` = larguras dos arquivos. */
const SOCIOS = [
  { nome: 'Matheus', sobrenome: 'Beck', arquivo: 'matheus', l: [360, 516] },
  { nome: 'Eduarda', sobrenome: 'Karloh', arquivo: 'eduarda', l: [360, 720] },
  { nome: 'Gabriel', sobrenome: 'Machado', arquivo: 'gabriel', l: [372] },
]

export default function Equipe() {
  const ref = useRef<HTMLElement>(null)
  useVisto(ref, 0.25)
  return (
    <section ref={ref} className="equipe">
      <h2>Quem vai cuidar da sua empresa.</h2>
      <ul>
        {SOCIOS.map((s, i) => (
          <li key={s.arquivo} style={{ '--i': i } as React.CSSProperties}>
            <div className="retrato">
              <img
                src={`./equipe/${s.arquivo}-${s.l[0]}.webp`}
                srcSet={s.l.map((l) => `./equipe/${s.arquivo}-${l}.webp ${l}w`).join(', ')}
                sizes="(min-aspect-ratio: 1/1) and (min-width: 768px) min(17vw, 36vh), 29vw"
                width={360}
                height={480}
                alt={`${s.nome} ${s.sobrenome}`}
                loading="lazy"
                decoding="async"
              />
            </div>
            <p>
              {s.nome} <span>{s.sobrenome}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
