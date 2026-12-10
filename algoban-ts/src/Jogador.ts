import { TAMANHO_CELULA } from './constantes'
import type Caixa from './Caixa'
import type Mapa from './Mapa'

export default class Jogador {
    posicaoX: number
    posicaoY: number
    altura: number
    largura: number
    cor: string

    constructor(posicaoX: number, posicaoY: number, altura = TAMANHO_CELULA, largura = TAMANHO_CELULA, cor = 'hotpink') {
        this.posicaoX = posicaoX
        this.posicaoY = posicaoY
        this.altura = altura
        this.largura = largura
        this.cor = cor
    }

    /**
     * Anda uma célula. Se houver caixa no caminho, empurra.
     * Retorna false (e não muda nada) se o caminho estiver bloqueado.
     * Como na base, não anda na diagonal: se vierem X e Y juntos, o X ganha.
     */
    moverPorCelula(dirX: number, dirY: number, mapa: Mapa, caixas: Caixa[]): boolean {
        if (dirX) dirY = 0

        const proximoX = this.posicaoX + dirX * TAMANHO_CELULA
        const proximoY = this.posicaoY + dirY * TAMANHO_CELULA

        if (mapa.ehParede(proximoX, proximoY)) return false

        const caixa = caixas.find((c) => c.posicaoX === proximoX && c.posicaoY === proximoY)

        if (caixa) {
            const caixaX = proximoX + dirX * TAMANHO_CELULA
            const caixaY = proximoY + dirY * TAMANHO_CELULA

            const bloqueada =
                mapa.ehParede(caixaX, caixaY) ||
                caixas.some((c) => c.posicaoX === caixaX && c.posicaoY === caixaY)

            if (bloqueada) return false

            caixa.posicaoX = caixaX
            caixa.posicaoY = caixaY
        }

        this.posicaoX = proximoX
        this.posicaoY = proximoY
        return true
    }

    /** Quadrado rosa com olhos, como o jogador da base. */
    desenhar(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.cor
        ctx.fillRect(this.posicaoX, this.posicaoY, this.largura, this.altura)

        ctx.fillStyle = 'black' // olhos
        for (const deslocamento of [0.3, 0.7]) {
            ctx.beginPath()
            ctx.arc(
                this.posicaoX + this.largura * deslocamento,
                this.posicaoY + this.altura * 0.4,
                this.largura * 0.07,
                0, Math.PI * 2
            )
            ctx.fill()
        }
    }
}
