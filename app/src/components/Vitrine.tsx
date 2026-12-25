import { useEffect, useRef } from 'react'
import { useMenosMovimento } from '../movimento'
import { criarParede } from '../parede'

/** Páginas de exemplo da 3C, tiradas do vídeo "Scroll de Sites" e endireitadas (app/sites-render). Largura 680. */
const PAGINAS = ['pizza', 'casa', 'clinica', 'academia']
/** Vão entre as páginas e velocidade, em larguras de página (por segundo) */
const VAO = 0.045
const VELOCIDADE = 0.3

const FRAGMENTO = `precision mediump float;uniform sampler2D t;uniform float alt;varying vec2 uv;
void main(){vec2 d=abs(vec2(uv.x-.5,(uv.y-.5)*alt))-vec2(.5,.5*alt)+.02;
float a=1.-smoothstep(.017,.02,length(max(d,0.)));gl_FragColor=vec4(texture2D(t,uv).rgb*a,a);}`

/** CRIAR: parede de sites rolando sem fim atrás do mascote. */
export default function Vitrine() {
  const ref = useRef<HTMLCanvasElement>(null)
  const parado = useMenosMovimento()

  useEffect(() => {
    if (!ref.current) return
    let lista: Awaited<ReturnType<typeof carregar>> = []
    const carregar = () =>
      Promise.all(
        PAGINAS.map(async (n) => {
          const im = new Image()
          im.src = `./sites/${n}.webp`
          await im.decode()
          return { im, tex: null, larg: 1, alt: im.naturalHeight / im.naturalWidth }
        }),
      )
    return criarParede(ref.current, {
      fragmento: FRAGMENTO,
      parado,
      inicio: 4.5,
      impulso: 1,
      // sempre perto do tamanho real da imagem, nunca esticada
      coluna: (W, H, d) => Math.min(700, Math.max(W * 0.5, 185 * d, Math.min(W * 0.2, 400 * d)) * (W > H ? 0.52 : 1.06)),
      figuras: async () => (lista = await carregar()),
      desenhar: (cena, tempo) => {
        const { gl, alcance } = cena
        const andou = tempo * VELOCIDADE
        const passo = 1 + VAO
        const total = lista.reduce((s, f) => s + f.alt + VAO, 0)
        const colunas = Math.ceil(alcance / passo) + 1
        for (let i = -colunas; i <= colunas; i++) {
          const par = ((i % 2) + 2) % 2
          // cada coluna começa em outro site e anda no sentido contrário da vizinha
          let y = ((((par ? -1 : 1) * andou + i * 0.9 + par * total * 0.52) % total) + total) % total
          y -= total * Math.ceil((y + alcance) / total)
          for (let k = 0; y < alcance; k++) {
            const f = lista[k % lista.length]
            if (y + f.alt > -alcance) {
              gl.uniform1f(cena.uniforme('alt'), f.alt)
              cena.figura(f, i * passo - 0.5, y, 1, f.alt)
            }
            y += f.alt + VAO
          }
        }
      },
    })
  }, [parado])

  return (
    <div className="parede" aria-hidden>
      <picture>
        <source media="(min-aspect-ratio: 1/1)" srcSet="./sites/parada-larga.webp" />
        <img src="./sites/parada.webp" alt="" loading="lazy" decoding="async" />
      </picture>
      <canvas ref={ref} />
    </div>
  )
}
