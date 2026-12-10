import Jogador from './Jogador'
import Caixa from './Caixa'
import Mapa from './Mapa'
import GestorEntrada from './GestorTeclado'
import ativarArrastar from './ArrastarBlocos'
import { FASES } from './fases'
import criarFundo from './fundo'
import { PASSO, ICONE, NOME, type Direcao } from './comandos'

const canvas = document.querySelector<HTMLCanvasElement>('#board')!
const ctx = canvas.getContext('2d')!

const porId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

const telaTitulo = porId('tela-titulo')
const logo = porId('logo')
const telaMenu = porId('tela-menu')
const telaJogo = porId('tela-jogo')
const listaFases = porId<HTMLOListElement>('lista-fases')
const textoFase = porId('fase-nome')
const textoContagem = porId('count')
const textoMensagem = porId('msg')
const listaPrograma = porId<HTMLOListElement>('program')
const botaoExecutar = porId<HTMLButtonElement>('run')
const botaoProxima = porId<HTMLButtonElement>('next')
const controles = document.querySelectorAll<HTMLButtonElement>('button:not(.chip)')

const entrada = new GestorEntrada()

// Teclado: só atalhos. Enter executa e R volta o tabuleiro ao começo.
// Os comandos são montados só com o mouse/toque (arrastar e clicar).

const CHAVE_SALVA = 'algoban-concluidas'

// ---------- Estado ----------
let indiceFase = 0
let mapa: Mapa
let jogador: Jogador
let caixas: Caixa[] = []
let comandos: Direcao[] = []
let telaAtual: 'titulo' | 'menu' | 'jogo' = 'titulo'

const fundo = criarFundo(porId<HTMLCanvasElement>('fundo'))

const concluidas = new Set<number>(carregarConcluidas())

// Execução do programa (avança dentro do loop, a cada intervaloExecucao)
const intervaloExecucao = 350
let executando = false
let indiceComando = 0
let acumuladorExecucao = 0


// ---------- Progresso salvo ----------
function carregarConcluidas(): number[] {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_SALVA) ?? '[]')
    } catch {
        return []
    }
}

function salvarConcluidas(): void {
    try {
        localStorage.setItem(CHAVE_SALVA, JSON.stringify([...concluidas]))
    } catch { /* sem armazenamento */ }
}

// ---------- Telas ----------
/** Uma fase está liberada se já foi resolvida ou se a anterior foi resolvida. */
function liberada(i: number): boolean {
    return i === 0 || concluidas.has(i) || concluidas.has(i - 1)
}

function renderizarMenu(): void {
    listaFases.innerHTML = ''

    FASES.forEach((fase, i) => {
        const item = document.createElement('li')
        const botao = document.createElement('button')
        const aberta = liberada(i)

        botao.className = 'fase-btn'
        if (concluidas.has(i)) botao.classList.add('feita')
        botao.disabled = !aberta
        botao.innerHTML = aberta
            ? `<b>${i + 1}</b><small>${fase.nome}${concluidas.has(i) ? ' ✓' : ''}</small>`
            : `<b>${i + 1}</b><small>🔒 Bloqueada</small>`

        if (!aberta) botao.setAttribute('aria-label', `Fase ${i + 1} bloqueada`)

        botao.addEventListener('click', () => {
            iniciarFase(i)
            mostrarTela('jogo')
        })

        item.append(botao)
        listaFases.append(item)
    })
}

function mostrarTela(tela: 'titulo' | 'menu' | 'jogo'): void {
    telaAtual = tela

    if (tela === 'menu') renderizarMenu()

    telaTitulo.hidden = tela !== 'titulo'
    telaMenu.hidden = tela !== 'menu'
    telaJogo.hidden = tela !== 'jogo'
    logo.hidden = tela === 'titulo'

    // o fundo animado só aparece fora do jogo, para não atrapalhar a leitura
    if (tela === 'jogo') fundo.desligar()
    else fundo.ligar()
}

// ---------- Tela ----------
function mostrarMensagem(texto: string): void {
    textoMensagem.textContent = texto
}

/** O botão Próxima fase aparece no lugar do Executar. */
function mostrarProxima(valor: boolean): void {
    botaoProxima.hidden = !valor
    botaoExecutar.hidden = valor
}

/** Mostra a lista de comandos. `ativo` = comando em execução; `falhou` = comando que bateu. */
function renderizarPrograma(ativo?: number, falhou?: number): void {
    listaPrograma.innerHTML = ''

    comandos.forEach((direcao, i) => {
        const item = document.createElement('li')
        const bloco = document.createElement('button')

        bloco.className = 'chip'
        bloco.textContent = ICONE[direcao]
        bloco.setAttribute('aria-label', `Comando ${i + 1}: ${NOME[direcao]}. Clique para remover.`)

        if (i === ativo) bloco.classList.add('active')
        if (i === falhou) bloco.classList.add('failed')

        bloco.disabled = executando
        bloco.addEventListener('click', () => editarComandos(() => comandos.splice(i, 1)))

        item.append(bloco)
        listaPrograma.append(item)
    })

    textoContagem.textContent = String(comandos.length)
}

function definirExecutando(valor: boolean): void {
    executando = valor
    controles.forEach((botao) => (botao.disabled = valor))
}

// ---------- Fase ----------
function iniciarFase(indice: number): void {
    indiceFase = indice
    comandos = []
    reiniciarTabuleiro()
    mostrarProxima(false)
    textoFase.textContent = `Fase ${indice + 1} de ${FASES.length} — ${FASES[indice]!.nome}`
    renderizarPrograma()
    mostrarMensagem('Monte a sequência de comandos e clique em Executar.')
}

/** Volta o tabuleiro ao começo da fase (os comandos continuam). */
function reiniciarTabuleiro(): void {
    mapa = new Mapa(FASES[indiceFase]!.mapa)
    jogador = new Jogador(mapa.inicioJogador.posicaoX, mapa.inicioJogador.posicaoY)
    caixas = mapa.inicioCaixas.map((p) => new Caixa(p.posicaoX, p.posicaoY))

    canvas.width = mapa.largura
    canvas.height = mapa.altura
}

/** Qualquer mudança nos comandos devolve o tabuleiro ao início. */
function editarComandos(mudanca: () => void): void {
    if (executando) return

    mudanca()
    mostrarProxima(false)
    reiniciarTabuleiro()
    renderizarPrograma()
}

function todasNoDestino(): boolean {
    return caixas.every((caixa) => mapa.temDestino(caixa.posicaoX, caixa.posicaoY))
}

// ---------- Execução ----------
function executar(): void {
    if (executando) return

    if (comandos.length === 0) {
        mostrarMensagem('Adicione pelo menos um comando.')
        return
    }

    reiniciarTabuleiro()
    renderizarPrograma()
    definirExecutando(true)
    mostrarMensagem('Executando...')

    indiceComando = 0
    acumuladorExecucao = intervaloExecucao // o primeiro comando roda logo
}

function executarPasso(deltaTime: number): void {
    acumuladorExecucao += deltaTime
    if (acumuladorExecucao < intervaloExecucao) return
    acumuladorExecucao -= intervaloExecucao

    const direcao = comandos[indiceComando]!
    const { dirX, dirY } = PASSO[direcao]
    const moveu = jogador.moverPorCelula(dirX, dirY, mapa, caixas)

    renderizarPrograma(moveu ? indiceComando : undefined, moveu ? undefined : indiceComando)

    if (!moveu) {
        terminarExecucao(`O comando ${indiceComando + 1} bateu em um obstáculo. Corrija e tente de novo.`, indiceComando)
    } else if (todasNoDestino()) {
        aoVencer()
    } else if (++indiceComando >= comandos.length) {
        terminarExecucao('Os comandos acabaram e a caixa ainda não está no destino. Ajuste e execute de novo.')
    }
}

function terminarExecucao(mensagem: string, falhou?: number): void {
    definirExecutando(false)
    renderizarPrograma(undefined, falhou)
    mostrarMensagem(mensagem)
}

function aoVencer(): void {
    concluidas.add(indiceFase)
    salvarConcluidas()

    const ultima = indiceFase === FASES.length - 1

    terminarExecucao(ultima ? 'Parabéns! Você terminou todas as fases!' : 'Muito bem! A caixa chegou ao destino.')
    mostrarProxima(!ultima)
}

function irParaProxima(): void {
    iniciarFase(indiceFase + 1)
}

// ---------- Loop ----------
function tratarTeclado(): void {
    if (telaAtual !== 'jogo' || executando) return

    if (entrada.teclaFoiPressionada('KeyR')) editarComandos(() => {})

    if (entrada.teclaFoiPressionada('Enter')) {
        if (!botaoProxima.hidden) irParaProxima()
        else executar()
    }
}

function atualizar(deltaTime: number): void {
    tratarTeclado()

    if (executando) executarPasso(deltaTime)
}

function desenhar(): void {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    mapa.desenhar(ctx)

    for (const caixa of caixas) {
        caixa.desenhar(ctx, mapa.temDestino(caixa.posicaoX, caixa.posicaoY))
    }

    jogador.desenhar(ctx)
}

const intervaloFixo = 1000 / 60

let tempoAnterior = 0
let acumulador = 0

function gameLoop(tempoAtual: number): void {
    requestAnimationFrame(gameLoop)

    if (tempoAnterior === 0) {
        tempoAnterior = tempoAtual
        return
    }

    const delta = tempoAtual - tempoAnterior
    tempoAnterior = tempoAtual

    acumulador += Math.min(delta, 250)

    while (acumulador >= intervaloFixo) {
        atualizar(intervaloFixo)
        entrada.atualizar()

        acumulador -= intervaloFixo
    }

    desenhar()
}

// ---------- Botões ----------
document.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((botao) =>
    botao.addEventListener('click', () => editarComandos(() => comandos.push(botao.dataset.dir as Direcao))))

porId('menu').addEventListener('click', () => mostrarTela('menu'))
porId('jogar').addEventListener('click', () => mostrarTela('menu'))
porId('clear').addEventListener('click', () => editarComandos(() => (comandos = [])))
porId('reiniciar').addEventListener('click', () => editarComandos(() => {}))
botaoExecutar.addEventListener('click', executar)
botaoProxima.addEventListener('click', irParaProxima)

// O foco sai do botão clicado para Enter/teclas continuarem sendo do jogo.
window.addEventListener('click', (evento) => {
    if ((evento.target as HTMLElement).closest('button')) (document.activeElement as HTMLElement).blur()
})

// Arrastar blocos da paleta para o quadrado, ou reordenar os que já estão nele.
ativarArrastar({
    zona: listaPrograma,
    obterComandos: () => comandos,
    definirComandos: (lista) => editarComandos(() => (comandos = lista)),
    bloqueado: () => executando,
})

iniciarFase(0)
mostrarTela('titulo')
requestAnimationFrame(gameLoop)
