/** Tamanho padrão de cada célula do tabuleiro, em pixels. */
export const CELULA_PADRAO = 32

/** Fase grande (mais de 42 colunas ou mais de 24 linhas): células menores. */
export const CELULA_FASE_GRANDE = 16
export const MAX_COLUNAS = 42
export const MAX_LINHAS = 24

/** Lado da célula da fase atual. Muda sozinho conforme o tamanho do mapa. */
export let TAMANHO_CELULA = CELULA_PADRAO

export function ajustarTamanhoCelula(colunas: number, linhas: number): void {
    const grande = colunas > MAX_COLUNAS || linhas > MAX_LINHAS
    TAMANHO_CELULA = grande ? CELULA_FASE_GRANDE : CELULA_PADRAO
}
