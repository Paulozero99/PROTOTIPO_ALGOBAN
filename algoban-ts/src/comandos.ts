export type Direcao = 'up' | 'down' | 'left' | 'right'

/** Quanto o jogador anda (em células) para cada comando. */
export const PASSO: Record<Direcao, { dirX: number, dirY: number }> = {
    up: { dirX: 0, dirY: -1 },
    down: { dirX: 0, dirY: 1 },
    left: { dirX: -1, dirY: 0 },
    right: { dirX: 1, dirY: 0 },
}

export const ICONE: Record<Direcao, string> = { up: '↑', down: '↓', left: '←', right: '→' }
export const NOME: Record<Direcao, string> = { up: 'Cima', down: 'Baixo', left: 'Esquerda', right: 'Direita' }
