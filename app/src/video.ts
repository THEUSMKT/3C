// Desenho do vídeo com transparência: funciona igual no iPhone, no Android e no computador.
// Cada quadro do arquivo tem dois blocos lado a lado: COR | faixa de 16 px | TRANSPARÊNCIA.

const CALHA = 16

const VERTICE = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
// Catmull-Rom: o desenho sai no tamanho exato dos pixels da tela, sem o borrão da ampliação comum.
const FRAGMENTO = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D t;uniform vec2 bloco,tela,quadro;
vec4 le(vec2 p){
 vec2 c=floor(p-.5)+.5,f=p-c;
 vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;
 vec2 q=(c+w2/w)/quadro,a=(c-1.)/quadro,b=(c+2.)/quadro;
 vec4 s=texture2D(t,vec2(q.x,a.y))*w.x*w0.y+texture2D(t,vec2(a.x,q.y))*w0.x*w.y+texture2D(t,q)*w.x*w.y+texture2D(t,vec2(b.x,q.y))*w3.x*w.y+texture2D(t,vec2(q.x,b.y))*w.x*w3.y;
 return s/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,tela.y-gl_FragCoord.y)/tela*bloco;
 vec3 c=clamp(le(p).rgb,0.,1.);
 float a=clamp((le(p+vec2(bloco.x+${CALHA}.,0.)).g-.02)*1.042,0.,1.);
 gl_FragColor=vec4(c*a,a);}`

export type Pintor = (v: HTMLVideoElement) => boolean

export function criarPintor(canvas: HTMLCanvasElement): Pintor | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
    const s = gl.createShader(tipo)!
    gl.shaderSource(s, fonte)
    gl.compileShader(s)
    gl.attachShader(prog, s)
  }
  gl.bindAttribLocation(prog, 0, 'p')
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
  const [bloco, tela, quadro] = ['bloco', 'tela', 'quadro'].map((n) => gl.getUniformLocation(prog, n))
  return (v) => {
    const w = v.videoWidth
    const h = v.videoHeight
    if (!w || gl.isContextLost()) return false
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(bloco, (w - CALHA) / 2, h)
    gl.uniform2f(tela, canvas.width, canvas.height)
    gl.uniform2f(quadro, w, h)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return true
  }
}

/**
 * AV1 tem metade do peso com a mesma nitidez. No computador, vale sempre que o navegador entende.
 * No celular, só quando há chip para isso (não gasta bateria nem engasga); senão, H.264, que todo aparelho toca.
 */
let av1: Promise<boolean> | null = null
export function prefereAv1() {
  av1 ??= (async () => {
    const tipo = 'video/mp4; codecs="av01.0.12M.10"'
    if (document.createElement('video').canPlayType(tipo) !== 'probably') return false
    try {
      const r = await navigator.mediaCapabilities.decodingInfo({
        type: 'file',
        video: { contentType: tipo, width: 2192, height: 1328, bitrate: 1_500_000, framerate: 30 },
      })
      const celular = matchMedia('(pointer: coarse)').matches
      return r.supported && r.smooth && (r.powerEfficient || !celular)
    } catch {
      return false
    }
  })()
  return av1
}
