// Arrastar e soltar blocos de comando (funciona com mouse e com toque).
// Usa "pointer events" porque o drag-and-drop nativo do HTML não funciona bem no celular.
import { ICONE, type Direcao } from './comandos'

const LIMITE_ARRASTO_PX = 6 // abaixo disso, é um clique e não um arrasto

export interface ConfigArrasto {
    zona: HTMLElement                             // o quadrado onde os comandos ficam
    obterComandos: () => readonly Direcao[]
    definirComandos: (comandos: Direcao[]) => void
    bloqueado: () => boolean                      // true enquanto o programa está rodando
}

interface Arrasto {
    direcao: Direcao
    indiceOrigem: number | null                   // posição no quadrado; null = veio da paleta
    inicioX: number
    inicioY: number
    ativo: boolean                                // já passou do limite e virou arrasto
    origem: HTMLElement
    fantasma: HTMLElement | null
    indiceDestino: number | null                  // onde vai entrar; null = fora do quadrado
}

export default function ativarArrastar(config: ConfigArrasto): void {
    const { zona } = config
    let arrasto: Arrasto | null = null

    const blocosNaZona = () => Array.from(zona.querySelectorAll<HTMLElement>('.chip'))

    /** Descobre em que posição da fila o bloco entraria, olhando o ponteiro. */
    function indiceEm(x: number, y: number): number {
        const blocos = blocosNaZona()

        for (let i = 0; i < blocos.length; i++) {
            const retangulo = blocos[i]!.getBoundingClientRect()
            const acimaDaLinha = y < retangulo.top
            const mesmaLinhaAntes = y <= retangulo.bottom && x < retangulo.left + retangulo.width / 2

            if (acimaDaLinha || mesmaLinhaAntes) return i
        }

        return blocos.length
    }

    function limparMarcador(): void {
        zona.classList.remove('over')
        zona.querySelectorAll('.drop-before, .drop-after').forEach((bloco) => bloco.classList.remove('drop-before', 'drop-after'))
    }

    function mostrarMarcador(indice: number | null): void {
        limparMarcador()
        if (indice === null) return

        zona.classList.add('over')
        const blocos = blocosNaZona()

        if (indice < blocos.length) blocos[indice]!.classList.add('drop-before')
        else blocos.at(-1)?.classList.add('drop-after')
    }

    function comecarArrasto(a: Arrasto): void {
        a.ativo = true
        a.fantasma = document.createElement('div')
        a.fantasma.className = 'ghost'
        a.fantasma.textContent = ICONE[a.direcao]
        document.body.append(a.fantasma)

        if (a.indiceOrigem !== null) a.origem.classList.add('dragging')
    }

    function criarArrasto(evento: PointerEvent, direcao: Direcao, indiceOrigem: number | null, origem: HTMLElement): Arrasto {
        return { direcao, indiceOrigem, inicioX: evento.clientX, inicioY: evento.clientY, ativo: false, origem, fantasma: null, indiceDestino: null }
    }

    function aoPressionar(evento: PointerEvent): void {
        if (config.bloqueado() || (evento.pointerType === 'mouse' && evento.button !== 0)) return

        const alvo = evento.target as HTMLElement
        const botaoPaleta = alvo.closest<HTMLElement>('[data-dir]')
        const bloco = alvo.closest<HTMLElement>('.chip')

        if (botaoPaleta) {
            arrasto = criarArrasto(evento, botaoPaleta.dataset.dir as Direcao, null, botaoPaleta)
        } else if (bloco) {
            const indice = blocosNaZona().indexOf(bloco)
            const direcao = config.obterComandos()[indice]

            if (direcao) arrasto = criarArrasto(evento, direcao, indice, bloco)
        }

        if (!arrasto) return

        window.addEventListener('pointermove', aoMover)
        window.addEventListener('pointerup', aoSoltar)
        window.addEventListener('pointercancel', aoCancelar)
    }

    function aoMover(evento: PointerEvent): void {
        if (!arrasto) return

        const distancia = Math.hypot(evento.clientX - arrasto.inicioX, evento.clientY - arrasto.inicioY)

        if (!arrasto.ativo && distancia > LIMITE_ARRASTO_PX) comecarArrasto(arrasto)
        if (!arrasto.ativo || !arrasto.fantasma) return

        arrasto.fantasma.style.transform = `translate(${evento.clientX + 8}px, ${evento.clientY + 8}px)`

        const caixa = zona.getBoundingClientRect()
        const dentro =
            evento.clientX >= caixa.left && evento.clientX <= caixa.right &&
            evento.clientY >= caixa.top && evento.clientY <= caixa.bottom

        arrasto.indiceDestino = dentro ? indiceEm(evento.clientX, evento.clientY) : null
        mostrarMarcador(arrasto.indiceDestino)
    }

    function aoSoltar(): void { terminar(false) }
    function aoCancelar(): void { terminar(true) }

    function terminar(cancelado: boolean): void {
        window.removeEventListener('pointermove', aoMover)
        window.removeEventListener('pointerup', aoSoltar)
        window.removeEventListener('pointercancel', aoCancelar)

        const terminado = arrasto
        arrasto = null

        if (!terminado?.ativo) return // foi só um clique: os botões tratam sozinhos

        terminado.fantasma?.remove()
        terminado.origem.classList.remove('dragging')
        limparMarcador()
        engolirProximoClique()

        if (!cancelado && terminado.indiceDestino !== null) aplicarSolta(terminado, terminado.indiceDestino)
    }

    function aplicarSolta(a: Arrasto, indiceDestino: number): void {
        const lista = [...config.obterComandos()]
        let posicao = indiceDestino

        if (a.indiceOrigem !== null) {
            lista.splice(a.indiceOrigem, 1)
            if (posicao > a.indiceOrigem) posicao-- // a lista encolheu antes do ponto de entrada
        }

        lista.splice(posicao, 0, a.direcao)
        config.definirComandos(lista)
    }

    /** Depois de arrastar, o navegador dispara um "click"; ignoramos esse clique. */
    function engolirProximoClique(): void {
        const bloquear = (evento: Event) => { evento.stopPropagation(); evento.preventDefault() }

        window.addEventListener('click', bloquear, { capture: true, once: true })
        setTimeout(() => window.removeEventListener('click', bloquear, true), 0)
    }

    window.addEventListener('pointerdown', aoPressionar)
}
