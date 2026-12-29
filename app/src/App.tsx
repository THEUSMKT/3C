import { useCallback, useEffect, useState } from 'react'
import type { Cartao } from './components/Abertura'
import Contato from './components/Contato'
import Guia from './components/Guia'
import Hero from './components/Hero'
import Intro from './components/Intro'
import Significado from './components/Significado'
import { direto } from './guia'

export default function App() {
  const [cartao, setCartao] = useState<Cartao>(direto ? 'pronto' : '')
  const aoCartao = useCallback((animado: boolean) => setCartao((c) => c || (animado ? 'vivo' : 'pronto')), [])
  useEffect(() => {
    // garantia: o cartão aparece de qualquer jeito
    const id = setTimeout(() => aoCartao(true), 8000)
    return () => clearTimeout(id)
  }, [aoCartao])
  return (
    <main className="relative">
      <Hero cartao={cartao} />
      <Significado />
      <Contato />
      <Guia aoCartao={aoCartao} />
      <Intro />
    </main>
  )
}
