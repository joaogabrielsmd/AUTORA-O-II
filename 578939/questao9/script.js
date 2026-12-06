
'use strict';


// 1. DADOS DO JOGO


const cartasBase = [
    {
        id: 'camera',
        rotulo: 'Câmera',
        imagem: 'assets/camera.svg'
    },
    {
        id: 'microfone',
        rotulo: 'Microfone',
        imagem: 'assets/microfone.svg'
    },
    {
        id: 'claquete',
        rotulo: 'Claquete',
        imagem: 'assets/claquete.png'
    },
    {
        id: 'controle',
        rotulo: 'Controle',
        imagem: 'assets/controle.svg'
    },
    {
        id: 'pincel',
        rotulo: 'Pincel',
        imagem: 'assets/pincel.svg'
    },
    {
        id: 'codigo',
        rotulo: 'Código',
        imagem: 'assets/codigo.svg'
    },
    {
        id: 'fone',
        rotulo: 'Fone',
        imagem: 'assets/fone.svg'
    },
    {
        id: 'monitor',
        rotulo: 'Monitor',
        imagem: 'assets/monitor.svg'
    }
];


// 2. VARIÁVEIS DE ESTADO


let cartas = [];

let primeiraCarta = null;
let segundaCarta = null;

let bloqueado = false;

let jogadas = 0;
let paresEncontrados = 0;

let tempo = 0;
let intervalo = null;

let cronometroIniciado = false;
let temporizadorVirada = null;

let recorde = null;


// 3. EMBARALHAMENTO FISHER-YATES


function embaralhar(array) {

    const copia = [...array];

    for (let i = copia.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        // Troca dos elementos
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
}

// Duplica os oito objetos e embaralha
function prepararCartas() {

    const duplicadas = cartasBase.flatMap(carta => [
        { ...carta },
        { ...carta }
    ]);

    return embaralhar(duplicadas);
}


// 4. CRIAÇÃO DINÂMICA DAS CARTAS


const tabuleiro = document.querySelector('#tabuleiro');

function criarCarta(carta) {

    // Elemento principal
    const botao = document.createElement('button');

    botao.type = 'button';
    botao.classList.add('carta');

    // Atributos data
    botao.dataset.id = carta.id;
    botao.dataset.rotulo = carta.rotulo;

    botao.setAttribute('aria-label', 'Carta fechada');
    botao.setAttribute('aria-pressed', 'false');

    // Elemento interno responsável pelo giro
    const interno = document.createElement('div');

    interno.classList.add('carta-inner');

    // Verso da carta
    const verso = document.createElement('div');

    verso.classList.add('carta-verso');
    verso.textContent = '?';

    // Frente da carta
    const frente = document.createElement('div');

    frente.classList.add('carta-frente');

    // Imagem SVG do repositório interno
    const imagem = document.createElement('img');

    imagem.src = carta.imagem;
    imagem.alt = '';

    // Rótulo da carta
    const rotulo = document.createElement('span');

    rotulo.textContent = carta.rotulo;

    // Montagem da carta
    frente.append(imagem, rotulo);

    interno.append(verso, frente);

    botao.appendChild(interno);

    return botao;
}

// Renderização das 16 cartas
function renderizarTabuleiro() {

    tabuleiro.replaceChildren();

    cartas.forEach(carta => {

        const elemento = criarCarta(carta);

        tabuleiro.appendChild(elemento);
    });
}


// 5. REVELAÇÃO DAS CARTAS

function revelarCarta(evento) {

    // Identifica a carta clicada
    const carta = evento.target.closest('.carta');

    // Ignora cliques fora das cartas
    if (!carta || !tabuleiro.contains(carta)) {
        return;
    }

    // Impede cliques durante a comparação
    if (bloqueado) {
        return;
    }

    // Impede clicar novamente na mesma carta
    if (carta.classList.contains('virada')) {
        return;
    }

    // Impede clicar em pares encontrados
    if (carta.classList.contains('encontrada')) {
        return;
    }

    // Inicia o cronômetro no primeiro clique
    if (!cronometroIniciado) {
        iniciarCronometro();
    }

    // Revela a carta
    carta.classList.add('virada');

    carta.setAttribute('aria-pressed', 'true');

    carta.setAttribute(
        'aria-label',
        `Carta revelada: ${carta.dataset.rotulo}`
    );

    // Primeira carta selecionada
    if (primeiraCarta === null) {

        primeiraCarta = carta;

        return;
    }

    // Segunda carta selecionada
    segundaCarta = carta;

    // Cada comparação corresponde a uma jogada
    jogadas++;

    atualizarPlacar();

    // Bloqueia o tabuleiro durante a comparação
    bloqueado = true;

    compararCartas();
}


// 6. COMPARAÇÃO DAS CARTAS


function compararCartas() {

    // Compara os atributos data-id
    const idPrimeira = primeiraCarta.dataset.id;

    const idSegunda = segundaCarta.dataset.id;

    if (idPrimeira === idSegunda) {

        // As cartas formam um par
        primeiraCarta.classList.add('encontrada');

        segundaCarta.classList.add('encontrada');

        paresEncontrados++;

        tocarSom('par');

        atualizarPlacar();

        // Libera o tabuleiro
        limparSelecao();

        // Verifica se o jogo terminou
        if (paresEncontrados === 8) {

            finalizarJogo();
        }

    } else {

        // As cartas não formam um par
        temporizadorVirada = setTimeout(() => {

            primeiraCarta.classList.remove('virada');

            segundaCarta.classList.remove('virada');

            primeiraCarta.setAttribute('aria-pressed', 'false');

            segundaCarta.setAttribute('aria-pressed', 'false');

            primeiraCarta.setAttribute('aria-label', 'Carta fechada');

            segundaCarta.setAttribute('aria-label', 'Carta fechada');

            limparSelecao();

            temporizadorVirada = null;

        }, 1000);
    }
}

// Limpa as cartas selecionadas
function limparSelecao() {

    primeiraCarta = null;

    segundaCarta = null;

    bloqueado = false;
}


// 7. PLACAR


const elementoJogadas = document.querySelector('#jogadas');

const elementoPares = document.querySelector('#pares');

const elementoCronometro = document.querySelector('#cronometro');

function atualizarPlacar() {

    elementoJogadas.textContent = jogadas;

    elementoPares.textContent = `${paresEncontrados}/8`;
}


// 8. CRONÔMETRO


// Converte segundos para mm:ss
function formatarTempo(segundos) {

    const minutos = Math.floor(segundos / 60);

    const restante = segundos % 60;

    return `${String(minutos).padStart(2, '0')}:${String(restante).padStart(2, '0')}`;
}

// Inicia o cronômetro
function iniciarCronometro() {

    if (cronometroIniciado) {
        return;
    }

    cronometroIniciado = true;

    intervalo = setInterval(() => {

        tempo++;

        elementoCronometro.textContent = formatarTempo(tempo);

    }, 1000);
}

// Interrompe o cronômetro
function pararCronometro() {

    clearInterval(intervalo);

    intervalo = null;
}


// 9. RECORDES COM LOCALSTORAGE


function carregarRecorde() {

    try {

        const salvo = localStorage.getItem('recordeSMD');

        if (salvo !== null) {

            const valor = Number(salvo);

            if (Number.isInteger(valor) && valor > 0) {

                recorde = valor;
            }
        }

    } catch (erro) {

        console.warn('Não foi possível acessar o recorde.', erro);
    }

    atualizarRecorde();
}

// Atualiza a exibição do recorde
function atualizarRecorde() {

    const elementoRecorde = document.querySelector('#recorde');

    if (recorde === null) {

        elementoRecorde.textContent = 'Ainda não há recorde';

    } else {

        elementoRecorde.textContent = `${recorde} jogadas`;
    }
}

// Salva um novo recorde
function salvarRecorde() {

    let novoRecorde = false;

    if (recorde === null || jogadas < recorde) {

        recorde = jogadas;

        novoRecorde = true;

        try {

            localStorage.setItem('recordeSMD', String(recorde));

        } catch (erro) {

            console.warn('Não foi possível salvar o recorde.', erro);
        }

        atualizarRecorde();
    }

    return novoRecorde;
}


// 10. EFEITOS SONOROS


function tocarSom(tipo) {

    const AudioContext =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) {
        return;
    }

    const contexto = new AudioContext();

    const notas = tipo === 'par'
        ? [660]
        : [523, 659, 784];

    notas.forEach((frequencia, indice) => {

        const oscilador = contexto.createOscillator();

        const volume = contexto.createGain();

        oscilador.type = 'sine';

        oscilador.frequency.value = frequencia;

        volume.gain.setValueAtTime(
            0.0001,
            contexto.currentTime + indice * 0.13
        );

        volume.gain.exponentialRampToValueAtTime(
            0.15,
            contexto.currentTime + indice * 0.13 + 0.02
        );

        volume.gain.exponentialRampToValueAtTime(
            0.0001,
            contexto.currentTime + indice * 0.13 + 0.18
        );

        oscilador.connect(volume);

        volume.connect(contexto.destination);

        oscilador.start(contexto.currentTime + indice * 0.13);

        oscilador.stop(contexto.currentTime + indice * 0.13 + 0.2);
    });

    setTimeout(() => contexto.close(), 700);
}


// 11. FINALIZAÇÃO DO JOGO


function finalizarJogo() {

    // Interrompe o cronômetro
    pararCronometro();

    // Efeito sonoro de conclusão
    tocarSom('final');

    // Verifica e salva novo recorde
    const novoRecorde = salvarRecorde();

    // Apresenta os resultados
    document.querySelector('#tempoFinal').textContent =
        formatarTempo(tempo);

    document.querySelector('#jogadasFinal').textContent =
        jogadas;

    // Mensagem de recorde
    const mensagem = document.querySelector('#mensagemRecorde');

    if (novoRecorde) {

        mensagem.textContent = '★ Novo recorde! Parabéns!';

    } else {

        mensagem.textContent = 'Muito bem! Você completou o desafio!';
    }

    // Abre o modal
    document.querySelector('#modalFinal').showModal();
}


// 12. REINICIALIZAÇÃO DO JOGO

function reiniciarJogo() {

    // Interrompe temporizadores anteriores
    pararCronometro();

    clearTimeout(temporizadorVirada);

    temporizadorVirada = null;

    // Reinicia o estado
    primeiraCarta = null;

    segundaCarta = null;

    bloqueado = false;

    jogadas = 0;

    paresEncontrados = 0;

    tempo = 0;

    cronometroIniciado = false;

    // Atualiza o placar
    atualizarPlacar();

    elementoCronometro.textContent = '00:00';

    // Gera um novo tabuleiro embaralhado
    cartas = prepararCartas();

    renderizarTabuleiro();

    // Fecha o modal, caso esteja aberto
    const modal = document.querySelector('#modalFinal');

    if (modal.open) {

        modal.close();
    }
}


// 13. INICIALIZAÇÃO DA APLICAÇÃO


// Carrega o recorde salvo
carregarRecorde();

// Cria e embaralha as cartas
cartas = prepararCartas();

// Desenha o tabuleiro
renderizarTabuleiro();

// Atualiza o placar inicial
atualizarPlacar();

// Único ouvinte de cliques no tabuleiro
tabuleiro.addEventListener('click', revelarCarta);

// Botão para iniciar uma nova partida
document.querySelector('#reiniciar').addEventListener(
    'click',
    reiniciarJogo
);
