// Cores vêm do style.css.
const NOMES = ['--bg', '--floor', '--wall', '--wall-line', '--goal', '--box', '--box-done'] as const

type Nome = typeof NOMES[number]

export const cores = {} as Record<Nome, string>

export function carregarCores(): void {
    const estilo = getComputedStyle(document.documentElement)

    for (const nome of NOMES) {
        cores[nome] = estilo.getPropertyValue(nome).trim()
    }
}

carregarCores()
