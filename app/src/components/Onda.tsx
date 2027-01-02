import { useEffect, useRef } from 'react'
import { guia } from '../guia'

const DUR = 950 // ms do flash, do primeiro canto até sair da tela

const VERTICE = 'attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; v.y = 1.0 - v.y; gl_Position = vec4(p, 0.0, 1.0); }'
// só luz, com fundo transparente: a frente branca cruza na diagonal e deixa anéis atrás, como na água
const PIXEL = `precision highp float; varying vec2 v; uniform vec2 tam; uniform float k;
void main(){
  vec2 px = v * tam; vec2 dir = normalize(vec2(1.0, 0.55)); vec2 lado = vec2(-dir.y, dir.x);
  float ao = dot(px, dir) + 14.0 * sin(dot(px, lado) * 0.018 + k * 9.0);
  float d = mix(-90.0, dot(tam, dir) + 420.0, k) - ao;
  float atras = step(0.0, d) * exp(-d / 150.0);
  float crista = pow(max(0.0, sin(d * 0.075 + 0.9)), 8.0) * atras;
  float flash = exp(-d * d / 260.0) + 0.35 * exp(-d * d / 5200.0);
  float a = clamp(flash * 0.85 + crista * 0.3, 0.0, 1.0) * (1.0 - smoothstep(0.9, 1.0, k));
  gl_FragColor = vec4(vec3(0.78, 0.85, 1.0) * a, a);
}`

/** O flash de entrada: passa na frente da abertura, que continua viva por baixo (nada é fotografado nem trocado). */
export default function Onda() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    if (scrollY > 10 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gl = canvas.getContext('webgl')
    if (!gl) return
    const prog = gl.createProgram()!
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, PIXEL]] as const) {
      const s = gl.createShader(tipo)!
      gl.shaderSource(s, fonte)
      gl.compileShader(s)
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    let quadro = 0
    let inicio = 0
    const pedido = performance.now()
    let vivoDesde = 0
    const acabar = () => {
      canvas.style.opacity = '0'
    }
    const desenhar = (agora: number) => {
      // espera o mascote começar a se mexer (no máximo 2,5 s), para o flash passar por uma cena viva
      vivoDesde ||= guia.ler() === 'vivo' ? agora : 0
      if (!inicio && !(vivoDesde && agora - vivoDesde > 350) && agora - pedido < 2500) {
        quadro = requestAnimationFrame(desenhar)
        return
      }
      if (!inicio) {
        inicio = agora
        const d = Math.min(2, devicePixelRatio || 1)
        canvas.width = Math.round(canvas.clientWidth * d)
        canvas.height = Math.round(canvas.clientHeight * d)
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.useProgram(prog)
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const p = gl.getAttribLocation(prog, 'p')
        gl.enableVertexAttribArray(p)
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
        gl.uniform2f(gl.getUniformLocation(prog, 'tam'), canvas.width / d, canvas.height / d)
        canvas.style.opacity = '1'
      }
      const t = Math.min(1, (agora - inicio) / DUR)
      gl.uniform1f(gl.getUniformLocation(prog, 'k'), t * t * (3 - 2 * t) * 0.6 + t * 0.4)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (t >= 1 || scrollY > 20) return acabar()
      quadro = requestAnimationFrame(desenhar)
    }
    quadro = requestAnimationFrame(desenhar)
    return () => cancelAnimationFrame(quadro)
  }, [])

  return <canvas ref={ref} className="onda-flash" aria-hidden />
}
