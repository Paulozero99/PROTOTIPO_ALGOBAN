/**
 * Legenda do mapa (cada linha é um texto):
 *   #  parede          .  destino        $  caixa
 *   *  caixa no destino   @  jogador      +  jogador no destino
 *   (espaço)  chão
 */
export interface Fase {
    nome: string
    mapa: string[]
}

export const FASES: Fase[] = [
    { nome: 'Primeiro empurrão', mapa: [
        '#######',
        '#     #',
        '# @$. #',
        '#     #',
        '#######',
    ]},
    { nome: 'Curva', mapa: [
        '########',
        '#      #',
        '# @$   #',
        '#      #',
        '#   #  #',
        '#    . #',
        '########',
    ]},
    { nome: 'Duas voltas', mapa: [
        '#########',
        '#       #',
        '# @ $ . #',
        '#  $ .  #',
        '#   #   #',
        '#       #',
        '#########',
    ]},
    { nome: 'Dois caixotes', mapa: [
        ' ######',
        ' #    #',
        ' # $$ #',
        ' # .. #',
        ' #  @ #',
        ' ######',
    ]},
    { nome: 'Dois lados', mapa: [
        '#######',
        '#  .  #',
        '# $@$ #',
        '#  .  #',
        '#######',
    ]},
    { nome: 'Três destinos', mapa: [
        ' #######',
        ' #  .  #',
        ' # $ $ #',
        ' #. @ .#',
        ' #  $  #',
        ' #     #',
        ' #######',
    ]},
    { nome: 'Três caixas', mapa: [
        '##########',
        '#        #',
        '# $ $ $  #',
        '#        #',
        '#  . . . #',
        '#   @    #',
        '##########',
    ]},
    { nome: 'Sala dividida', mapa: [
        '###########',
        '#    #    #',
        '# $  #  . #',
        '#    #    #',
        '# @     $ #',
        '#    #  . #',
        '#    #    #',
        '###########',
    ]},
    { nome: 'Portão estreito', mapa: [
        '##########',
        '#   #    #',
        '# $ # .  #',
        '#   $ .  #',
        '# @ # $. #',
        '#   #    #',
        '##########',
    ]},
    { nome: 'Desafio final', mapa: [
        '###########',
        '#         #',
        '# $ # # . #',
        '#   # #   #',
        '# @   $ . #',
        '#   # #   #',
        '# $ # # . #',
        '#         #',
        '###########',
    ]},
]
