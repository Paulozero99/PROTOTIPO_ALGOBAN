// Fundo animado em WebGL: espiral de "tinta" em pixels grandes, no estilo do Balatro.
const VERTICE = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAGMENTO = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

const vec3 ROSA = vec3(1.0, 0.18, 0.58);
const vec3 AZUL = vec3(0.0, 0.64, 1.0);
const vec3 ESCURO = vec3(0.07, 0.03, 0.17);

void main() {
    // "pixel" grande: dá o visual retrô
    float tam = length(uRes) / 300.0;
    vec2 p = (floor(gl_FragCoord.xy / tam) * tam - 0.5 * uRes) / length(uRes);
    float r = length(p);

    // espiral girando devagar
    float ang = atan(p.y, p.x) + 0.6 - 4.0 * (0.3 * r + 0.7) + uTime * 0.05;
    vec2 q = vec2(cos(ang), sin(ang)) * r * 26.0;
    vec2 w = vec2(q.x + q.y);
    float t = uTime * 1.2;

    // dobras da "tinta"
    for (int i = 0; i < 5; i++) {
        w += sin(max(q.x, q.y)) + q;
        q += 0.5 * vec2(cos(5.1 + 0.35 * w.y + t * 0.13), sin(w.x - 0.11 * t));
        q -= cos(q.x + q.y) - sin(q.x * 0.71 - q.y);
    }

    float f = clamp(length(q) * 0.04, 0.0, 2.0);
    float a = max(0.0, 1.0 - 1.6 * abs(1.0 - f));
    float b = max(0.0, 1.0 - 1.6 * abs(f));
    float k = 1.0 - min(1.0, a + b);

    vec3 cor = ROSA * a + AZUL * b + ESCURO * k;
    cor *= 0.75 * (1.0 - 0.8 * r); // mais escuro, com vinheta
    gl_FragColor = vec4(cor, 1.0);
}
`

export interface Fundo {
    ligar(): void
    desligar(): void
}

export default function criarFundo(canvas: HTMLCanvasElement): Fundo {
    const gl = canvas.getContext('webgl')
    const semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Sem WebGL: o canvas some e fica só a cor de fundo da página.
    if (!gl) {
        canvas.hidden = true
        return { ligar() {}, desligar() {} }
    }

    const compilar = (tipo: number, codigo: string) => {
        const shader = gl.createShader(tipo)!
        gl.shaderSource(shader, codigo)
        gl.compileShader(shader)
        return shader
    }

    const programa = gl.createProgram()!
    gl.attachShader(programa, compilar(gl.VERTEX_SHADER, VERTICE))
    gl.attachShader(programa, compilar(gl.FRAGMENT_SHADER, FRAGMENTO))
    gl.linkProgram(programa)

    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
        canvas.hidden = true
        return { ligar() {}, desligar() {} }
    }

    gl.useProgram(programa)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

    const posicao = gl.getAttribLocation(programa, 'aPos')
    gl.enableVertexAttribArray(posicao)
    gl.vertexAttribPointer(posicao, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(programa, 'uRes')
    const uTime = gl.getUniformLocation(programa, 'uTime')

    let quadro = 0
    let ligado = false

    function desenharFundo(tempoMs: number): void {
        if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
            canvas.width = canvas.clientWidth
            canvas.height = canvas.clientHeight
        }

        gl!.viewport(0, 0, canvas.width, canvas.height)
        gl!.uniform2f(uRes, canvas.width, canvas.height)
        gl!.uniform1f(uTime, tempoMs / 1000)
        gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)

        if (ligado && !semAnimacao) quadro = requestAnimationFrame(desenharFundo)
    }

    window.addEventListener('resize', () => {
        if (ligado) desenharFundo(performance.now())
    })

    return {
        ligar() {
            if (ligado) return
            ligado = true
            canvas.hidden = false
            quadro = requestAnimationFrame(desenharFundo)
        },
        desligar() {
            ligado = false
            cancelAnimationFrame(quadro)
            canvas.hidden = true
        },
    }
}
