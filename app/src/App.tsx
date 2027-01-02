import Contato from './components/Contato'
import Guia from './components/Guia'
import Hero from './components/Hero'
import Significado from './components/Significado'

export default function App() {
  return (
    <main className="relative">
      <Hero />
      <Significado />
      <Contato />
      <Guia />
    </main>
  )
}
