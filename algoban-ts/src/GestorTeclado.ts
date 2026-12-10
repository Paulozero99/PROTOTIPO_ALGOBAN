export default class GestorEntrada {
    #teclasBloqueadas = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']

    #teclas = new Set<string>()
    #pressionadas = new Set<string>()
    #soltas = new Set<string>()

    #ultimaTecla: string | null = null

    constructor() {
        window.addEventListener('keydown', (evento) => {
            if (this.#elementoEditavel(document.activeElement)) return

            if (this.#teclasBloqueadas.includes(evento.code)) {
                evento.preventDefault()
            }

            if (evento.repeat) return

            this.#teclas.add(evento.code)
            this.#pressionadas.add(evento.code)
            this.#ultimaTecla = evento.code
        })

        window.addEventListener('keyup', (evento) => {
            const estevePressionada = this.#teclas.delete(evento.code)

            if (estevePressionada && !this.#elementoEditavel(document.activeElement)) {
                this.#soltas.add(evento.code)
            }
        })

        window.addEventListener('blur', () => this.#limparTudo())

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) this.#limparTudo()
        })
    }

    teclaEstaPressionada(tecla: string): boolean {
        return this.#teclas.has(tecla)
    }

    teclaFoiPressionada(tecla: string): boolean {
        return this.#pressionadas.has(tecla)
    }

    teclaFoiSolta(tecla: string): boolean {
        return this.#soltas.has(tecla)
    }

    algumaTeclaPressionada(): boolean {
        return this.#teclas.size > 0
    }

    get ultimaTecla(): string | null {
        return this.#ultimaTecla
    }

    limparTecla(tecla: string): void {
        this.#teclas.delete(tecla)
        this.#pressionadas.delete(tecla)
        this.#soltas.delete(tecla)
    }

    atualizar(): void {
        this.#pressionadas.clear()
        this.#soltas.clear()
    }

    #limparTudo(): void {
        this.#teclas.clear()
        this.#pressionadas.clear()
        this.#soltas.clear()
    }

    #elementoEditavel(elemento: Element | null): boolean {
        if (!elemento) return false

        const tags = ['INPUT', 'TEXTAREA', 'SELECT']

        return (
            tags.includes(elemento.tagName) ||
            (elemento as HTMLElement).isContentEditable
        )
    }
}
