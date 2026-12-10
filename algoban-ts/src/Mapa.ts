import { TAMANHO_CELULA, ajustarTamanhoCelula } from './constantes'
import { cores } from './cores'

export interface Posicao {
    posicaoX: number
    posicaoY: number
}

/** Parte fixa da fase: paredes e destinos. Também guarda onde o jogador e as caixas começam. */
export default class Mapa {
    readonly colunas: number
    readonly linhas: number
    readonly inicioJogador: Posicao
    readonly inicioCaixas: Posicao[] = []

    #paredes: boolean[]
    #destinos: boolean[]
    #chao: boolean[] // chão alcançável (dentro das paredes)

    constructor(linhasOriginais: readonly string[]) {
        // tira o recuo em branco à esquerda, para não sobrar espaço vazio no tabuleiro
        const recuo = Math.min(...linhasOriginais.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length))
        const linhasTexto = linhasOriginais.map((linha) => linha.slice(recuo))

        this.linhas = linhasTexto.length
        this.colunas = Math.max(...linhasTexto.map((linha) => linha.length))

        ajustarTamanhoCelula(this.colunas, this.linhas) // antes de calcular as posições

        const total = this.colunas * this.linhas
        this.#paredes = new Array<boolean>(total).fill(false)
        this.#destinos = new Array<boolean>(total).fill(false)

        let jogadores = 0
        let destinos = 0
        let inicioJogador: Posicao = { posicaoX: 0, posicaoY: 0 }

        linhasTexto.forEach((linha, y) => {
            for (let x = 0; x < this.colunas; x++) {
                const simbolo = linha[x] ?? ' '
                const i = y * this.colunas + x
                const posicao = { posicaoX: x * TAMANHO_CELULA, posicaoY: y * TAMANHO_CELULA }

                if (simbolo === '#') this.#paredes[i] = true
                if ('.*+'.includes(simbolo)) { this.#destinos[i] = true; destinos++ }
                if ('$*'.includes(simbolo)) this.inicioCaixas.push(posicao)
                if ('@+'.includes(simbolo)) { inicioJogador = posicao; jogadores++ }
            }
        })

        this.inicioJogador = inicioJogador
        this.#chao = this.#descobrirChao(inicioJogador)

        if (jogadores !== 1 || this.inicioCaixas.length === 0 || this.inicioCaixas.length !== destinos) {
            throw new Error('Mapa inválido: precisa de 1 jogador e o mesmo número de caixas e destinos.')
        }
    }

    get largura(): number {
        return this.colunas * TAMANHO_CELULA
    }

    get altura(): number {
        return this.linhas * TAMANHO_CELULA
    }

    /** Fora do mapa conta como parede. */
    ehParede(posicaoX: number, posicaoY: number): boolean {
        const i = this.#indice(posicaoX, posicaoY)
        return i === null || this.#paredes[i] === true
    }

    temDestino(posicaoX: number, posicaoY: number): boolean {
        const i = this.#indice(posicaoX, posicaoY)
        return i !== null && this.#destinos[i] === true
    }

    desenhar(ctx: CanvasRenderingContext2D): void {
        const t = TAMANHO_CELULA

        for (let y = 0; y < this.linhas; y++) {
            for (let x = 0; x < this.colunas; x++) {
                const esquerda = x * t
                const topo = y * t
                const i = y * this.colunas + x

                if (this.#paredes[i]) {
                    ctx.fillStyle = cores['--wall']
                    ctx.fillRect(esquerda, topo, t, t)

                    // uma divisa por célula
                    ctx.strokeStyle = cores['--wall-line']
                    ctx.lineWidth = 1
                    ctx.strokeRect(esquerda + 0.5, topo + 0.5, t - 1, t - 1)
                    continue
                }

                if (!this.#chao[i]) continue // fora das paredes: não desenha nada

                ctx.fillStyle = cores['--floor']
                ctx.fillRect(esquerda, topo, t, t)

                if (this.#destinos[i]) {
                    // contorno verde com a mesma área do jogador e da caixa
                    ctx.strokeStyle = cores['--goal']
                    ctx.lineWidth = 2
                    ctx.strokeRect(esquerda + 1, topo + 1, t - 2, t - 2)
                }
            }
        }
    }

    /** Preenche a partir do jogador, parando nas paredes. */
    #descobrirChao(inicio: Posicao): boolean[] {
        const chao = new Array<boolean>(this.colunas * this.linhas).fill(false)
        const pendentes = [[inicio.posicaoX / TAMANHO_CELULA, inicio.posicaoY / TAMANHO_CELULA]]

        while (pendentes.length) {
            const [x, y] = pendentes.pop()!
            const i = y! * this.colunas + x!

            if (x! < 0 || y! < 0 || x! >= this.colunas || y! >= this.linhas) continue
            if (chao[i] || this.#paredes[i]) continue

            chao[i] = true
            pendentes.push([x! + 1, y!], [x! - 1, y!], [x!, y! + 1], [x!, y! - 1])
        }

        return chao
    }

    #indice(posicaoX: number, posicaoY: number): number | null {
        const x = Math.floor(posicaoX / TAMANHO_CELULA)
        const y = Math.floor(posicaoY / TAMANHO_CELULA)

        if (x < 0 || y < 0 || x >= this.colunas || y >= this.linhas) return null
        return y * this.colunas + x
    }
}
