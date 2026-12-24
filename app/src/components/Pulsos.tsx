import type { CSSProperties } from 'react'

type Trilho = [posicao: number, duracao: number, atraso: number]

/** Pontos de luz que correm pelas linhas da malha de fundo, como dados em movimento. */
export default function Pulsos({ cor, linhas = [], colunas = [] }: { cor: string; linhas?: Trilho[]; colunas?: Trilho[] }) {
  const estilo = ([n, d, a]: Trilho) => ({ '--n': n, '--d': `${d}s`, '--a': `${a}s`, '--cor': cor }) as CSSProperties
  return (
    <div className="pulsos" aria-hidden>
      {linhas.map((t) => (
        <i key={`l${t[0]}`} style={estilo(t)} />
      ))}
      {colunas.map((t) => (
        <i key={`c${t[0]}`} className="desce" style={estilo(t)} />
      ))}
    </div>
  )
}
