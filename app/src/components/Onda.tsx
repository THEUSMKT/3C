import { useEffect, useRef } from 'react'

const DUR = 1700 // ms do flash, do primeiro canto até sair da tela
const raiz = document.documentElement

const VERTICE = 'attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; v.y = 1.0 - v.y; gl_Position = vec4(p, 0.0, 1.0); }'
// a frente branca atravessa na diagonal; atrás dela a imagem balança como água e vai assentando
const PIXEL = `precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 tam; uniform float k;
const vec3 FUNDO = vec3(0.008, 0.012, 0.039);
void main(){
  vec2 px = v * tam; vec2 dir = normalize(vec2(1.0, 0.55)); vec2 lado = vec2(-dir.y, dir.x);
  float fim = dot(tam, dir);
  float ao = dot(px, dir) + 14.0 * sin(dot(px, lado) * 0.018 + k * 9.0);
  float frente = mix(-90.0, fim + 420.0, k);
  float d = frente - ao;
  float atras = step(0.0, d);
  float forca = atras * exp(-d / 150.0) * smoothstep(0.0, 26.0, d) * (1.0 - smoothstep(0.86, 1.0, k));
  float onda = sin(d * 0.075) * forca;
  vec2 desvio = dir * onda * 24.0 + lado * cos(d * 0.052 + dot(px, lado) * 0.028) * forca * 11.0;
  vec2 uv = (px + desvio) / tam;
  vec3 cor = vec3(texture2D(t, uv + dir * onda * 3.0 / tam).r, texture2D(t, uv).g, texture2D(t, uv - dir * onda * 3.0 / tam).b);
  cor = mix(FUNDO, cor, smoothstep(-6.0, 40.0, d));
  float crista = pow(max(0.0, sin(d * 0.075 + 0.9)), 8.0) * forca;
  float flash = exp(-d * d / 260.0) + 0.35 * exp(-d * d / 5200.0);
  cor += vec3(0.78, 0.85, 1.0) * (flash * 0.85 + crista * 0.35) * (1.0 - smoothstep(0.9, 1.0, k));
  gl_FragColor = vec4(cor, 1.0);
}`

/** Copia a abertura para um canvas, letra por letra, para a onda poder distorcer. */
function retrato(hero: HTMLElement, d: number) {
  const b = hero.getBoundingClientRect()
  const c = document.createElement('canvas')
  c.width = Math.round(b.width * d)
  c.height = Math.round(b.height * d)
  const g = c.getContext('2d')!
  g.scale(d, d)
  g.fillStyle = '#02030a'
  g.fillRect(0, 0, b.width, b.height)
  const onde = (e: Element) => {
    const r = e.getBoundingClientRect()
    return [r.left - b.left, r.top - b.top, r.width, r.height] as const
  }
  const marca = hero.querySelector<HTMLImageElement>('.hero-marca')
  if (marca) {
    const [x, y, w, h] = onde(marca)
    const m = document.createElement('canvas')
    m.width = Math.round(w * d)
    m.height = Math.round(h * d)
    const mg = m.getContext('2d')!
    mg.drawImage(marca, 0, 0, m.width, m.height)
    if (innerWidth < 768) {
      const s = mg.createLinearGradient(0, 0, 0, m.height)
      s.addColorStop(0.55, '#000')
      s.addColorStop(0.95, 'transparent')
      mg.globalCompositeOperation = 'destination-in'
      mg.fillStyle = s
      mg.fillRect(0, 0, m.width, m.height)
    }
    g.globalAlpha = 0.24
    g.drawImage(m, x, y, w, h)
    g.globalAlpha = 1
  }
  const logo = hero.querySelector<HTMLImageElement>('.topo img')
  if (logo) g.drawImage(logo, ...onde(logo))
  const desenhar = (seletor: string) => {
    const img = hero.querySelector<HTMLImageElement>(seletor)
    if (img?.complete && img.naturalWidth) g.drawImage(img, ...onde(img))
  }
  // o mascote antes dos botões: o corpo fica atrás
  desenhar('.hero-cena:not(.hero-frente) .hero-boneco img')
  hero.querySelectorAll<HTMLElement>('.pendura, .hero-acoes > *').forEach((a) => {
    if (!a.offsetWidth) return
    const [x, y, w, h] = onde(a)
    const e = getComputedStyle(a)
    g.beginPath()
    const r = Math.min(40, h / 2)
    g.moveTo(x + r, y)
    g.arcTo(x + w, y, x + w, y + h, r)
    g.arcTo(x + w, y + h, x, y + h, r)
    g.arcTo(x, y + h, x, y, r)
    g.arcTo(x, y, x + w, y, r)
    g.fillStyle = a.classList.contains('pendura') ? '#ff6a0a' : e.backgroundColor
    g.fill()
    if (parseFloat(e.borderTopWidth)) {
      g.lineWidth = parseFloat(e.borderTopWidth)
      g.strokeStyle = e.borderTopColor
      g.stroke()
    }
    const seta = a.querySelector('svg')
    if (seta) {
      const [sx, sy, sw, sh] = onde(seta)
      const cx = sx + sw / 2
      g.strokeStyle = e.color
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(cx, sy + 2)
      g.lineTo(cx, sy + sh - 2)
      g.moveTo(cx - 5, sy + sh - 7)
      g.lineTo(cx, sy + sh - 2)
      g.lineTo(cx + 5, sy + sh - 7)
      g.stroke()
    }
  })
  const trecho = document.createRange()
  const nos = [...hero.querySelectorAll('.pendura, .hero-texto')].flatMap((raizDoTexto) => {
    const passo = document.createTreeWalker(raizDoTexto, NodeFilter.SHOW_TEXT)
    const achados: Node[] = []
    for (let no = passo.nextNode(); no; no = passo.nextNode()) achados.push(no)
    return achados
  })
  for (const no of nos) {
    const el = no.parentElement!
    const e = getComputedStyle(el)
    if (e.display === 'none' || !el.offsetWidth) continue
    g.font = `${e.fontWeight} ${e.fontSize} ${e.fontFamily}`
    const m = g.measureText('Mg')
    const sobe = m.fontBoundingBoxAscent ?? parseFloat(e.fontSize) * 0.95
    const desce = m.fontBoundingBoxDescent ?? parseFloat(e.fontSize) * 0.25
    let cor: string | CanvasGradient = e.color
    if (el.tagName === 'H1') {
      const [, y, , h] = onde(el)
      const s = g.createLinearGradient(0, y, 0, y + h)
      s.addColorStop(0.25, '#eef0f7')
      s.addColorStop(1, '#8f98b5')
      cor = s
    }
    g.fillStyle = cor
    const letras = no.textContent ?? ''
    for (let i = 0; i < letras.length; i++) {
      trecho.setStart(no, i)
      trecho.setEnd(no, i + 1)
      const r = trecho.getClientRects()[0]
      if (!r) continue
      const letra = e.textTransform === 'uppercase' ? letras[i].toUpperCase() : letras[i]
      g.fillText(letra, r.left - b.left, r.top - b.top + (r.height - sobe - desce) / 2 + sobe)
    }
  }
  // as mãos por último, por cima do botão
  desenhar('.maos')
  return c
}

/** O flash de entrada: uma onda de luz atravessa a abertura e a tela responde como água. */
export default function Onda() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!raiz.hasAttribute('data-entrada')) return
    const canvas = ref.current!
    const hero = canvas.parentElement!
    let quadro = 0
    let depois = 0
    let vivo = true
    const terminar = () => {
      cancelAnimationFrame(quadro)
      canvas.style.display = 'none'
      raiz.setAttribute('data-revelado', '')
      depois = window.setTimeout(() => {
        raiz.removeAttribute('data-entrada')
        raiz.removeAttribute('data-revelado')
      }, 2600)
    }
    const gl = canvas.getContext('webgl', { alpha: false })
    if (!gl || scrollY > 10 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      terminar()
      return () => clearTimeout(depois)
    }
    const imagens = [...hero.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))
    const espera = new Promise((ok) => setTimeout(ok, 900))
    Promise.race([Promise.all([document.fonts.ready, ...imagens]), espera]).then(() => {
      if (!vivo) return
      try {
        const d = Math.min(2, devicePixelRatio || 1)
        const foto = retrato(hero, d)
        canvas.width = foto.width
        canvas.height = foto.height
        const prog = gl.createProgram()!
        for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, PIXEL]] as const) {
          const s = gl.createShader(tipo)!
          gl.shaderSource(s, fonte)
          gl.compileShader(s)
          gl.attachShader(prog, s)
        }
        gl.linkProgram(prog)
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return terminar()
        gl.useProgram(prog)
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const p = gl.getAttribLocation(prog, 'p')
        gl.enableVertexAttribArray(p)
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto)
        for (const [n, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, n, v)
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.uniform2f(gl.getUniformLocation(prog, 'tam'), canvas.width / d, canvas.height / d)
        const k = gl.getUniformLocation(prog, 'k')
        let inicio = 0
        const desenhar = (agora: number) => {
          inicio ||= agora
          const t = Math.min(1, (agora - inicio) / DUR)
          gl.uniform1f(k, t * t * (3 - 2 * t) * 0.6 + t * 0.4)
          gl.drawArrays(gl.TRIANGLES, 0, 3)
          canvas.style.opacity = '1'
          if (t >= 1 || scrollY > 20) return terminar()
          quadro = requestAnimationFrame(desenhar)
        }
        quadro = requestAnimationFrame(desenhar)
      } catch {
        terminar()
      }
    })
    return () => {
      vivo = false
      cancelAnimationFrame(quadro)
      clearTimeout(depois)
    }
  }, [])

  return <canvas ref={ref} className="onda-flash" aria-hidden />
}
