import { TAMANHO_CELULA } from './constantes'
import { cores } from './cores'

export default class Caixa {
    posicaoX: number
    posicaoY: number
    largura = TAMANHO_CELULA
    altura = TAMANHO_CELULA

    constructor(posicaoX: number, posicaoY: number) {
        this.posicaoX = posicaoX
        this.posicaoY = posicaoY
    }

    desenhar(ctx: CanvasRenderingContext2D, noDestino: boolean): void {
        ctx.fillStyle = cores[noDestino ? '--box-done' : '--box']
        ctx.fillRect(this.posicaoX, this.posicaoY, this.largura, this.altura)

        ctx.strokeStyle = cores['--bg']
        ctx.lineWidth = this.largura * 0.08
        ctx.beginPath()

        if (noDestino) {
            // ✓
            ctx.moveTo(this.posicaoX + this.largura * 0.3, this.posicaoY + this.altura * 0.52)
            ctx.lineTo(this.posicaoX + this.largura * 0.45, this.posicaoY + this.altura * 0.68)
            ctx.lineTo(this.posicaoX + this.largura * 0.72, this.posicaoY + this.altura * 0.34)
        } else {
            // X
            ctx.moveTo(this.posicaoX + this.largura * 0.3, this.posicaoY + this.altura * 0.3)
            ctx.lineTo(this.posicaoX + this.largura * 0.7, this.posicaoY + this.altura * 0.7)
            ctx.moveTo(this.posicaoX + this.largura * 0.7, this.posicaoY + this.altura * 0.3)
            ctx.lineTo(this.posicaoX + this.largura * 0.3, this.posicaoY + this.altura * 0.7)
        }

        ctx.stroke()
    }
}
