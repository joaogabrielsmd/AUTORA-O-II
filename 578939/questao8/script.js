
'use strict';


// ELEMENTOS HTML


const player = document.querySelector('#player');
const video = document.querySelector('#video');

const controles = document.querySelector('#controles');

const btnPlay = document.querySelector('#btnPlay');
const btnMute = document.querySelector('#btnMute');
const btnTelaCheia = document.querySelector('#btnTelaCheia');

const progresso = document.querySelector('#progresso');
const volume = document.querySelector('#volume');
const velocidade = document.querySelector('#velocidade');

const tempoAtual = document.querySelector('#tempoAtual');
const duracao = document.querySelector('#duracao');

const listaCapitulos = document.querySelector('#listaCapitulos');



// ARRAY DE CAPÍTULOS


const capitulos = [
    {
        titulo: 'Introdução',
        inicio: 0
    },
    {
        titulo: 'A jornada começa',
        inicio: 12
    },
    {
        titulo: 'O encontro',
        inicio: 25
    },
    {
        titulo: 'Desfecho',
        inicio: 38
    }
];



// ESTADO INICIAL


let capituloAtual = -1;

video.volume = 1;
video.playbackRate = 1;

player.classList.add('is-paused');



// FUNÇÕES PURAS COM A REGRA DO PROBLEMA


// Converte segundos para mm:ss
function formatarTempo(segundos) {

    if (!Number.isFinite(segundos)) {
        return '00:00';
    }

    const minutos = Math.floor(segundos / 60);

    const segundosRestantes = Math.floor(segundos % 60);

    return String(minutos).padStart(2, '0') + ':' +
           String(segundosRestantes).padStart(2, '0');
}


// Busca linear pelo capítulo correspondente
function buscarCapitulo(tempo) {

    let indice = -1;

    for (let i = 0; i < capitulos.length; i++) {

        if (capitulos[i].inicio <= tempo) {
            indice = i;
        } else {
            break;
        }

    }

    return indice;
}


// =============================================
// FUNÇÕES DE INTEGRAÇÃO COM A PÁGINA
// =============================================


// Reproduzir ou pausar
function alternarReproducao() {

    if (video.paused) {

        video.play().catch(function (erro) {
            console.error('Não foi possível reproduzir o vídeo:', erro);
        });

    } else {

        video.pause();

    }

}


// Atualizar botão de reprodução
function atualizarBotaoPlay() {

    if (video.paused) {

        btnPlay.textContent = '▶';
        btnPlay.setAttribute('aria-label', 'Reproduzir');

        player.classList.add('is-paused');

    } else {

        btnPlay.textContent = '❚❚';
        btnPlay.setAttribute('aria-label', 'Pausar');

        player.classList.remove('is-paused');

    }

}


// Atualizar barra de progresso e tempo
function atualizarProgresso() {

    if (!Number.isFinite(video.duration) || video.duration <= 0) {
        return;
    }

    const porcentagem =
        (video.currentTime / video.duration) * 100;

    progresso.value = porcentagem;

    tempoAtual.textContent = formatarTempo(video.currentTime);

    duracao.textContent = formatarTempo(video.duration);

    // Atualiza o capítulo correspondente
    atualizarCapitulo(video.currentTime);

}


// Atualizar volume e botão de mudo
function atualizarVolume() {

    volume.value = video.volume;

    if (video.muted || video.volume === 0) {

        btnMute.textContent = '×';
        btnMute.setAttribute('aria-label', 'Ativar som');

    } else {

        btnMute.textContent = '♪';
        btnMute.setAttribute('aria-label', 'Silenciar');

    }

}


// Alternar mudo
function alternarMudo() {

    video.muted = !video.muted;

    atualizarVolume();

}



// GERAÇÃO DINÂMICA DOS CAPÍTULOS


function gerarCapitulos() {

    listaCapitulos.replaceChildren();

    capitulos.forEach(function (capitulo, indice) {

        const item = document.createElement('li');

        const botao = document.createElement('button');

        botao.type = 'button';

        botao.dataset.inicio = capitulo.inicio;

        botao.setAttribute(
            'aria-label',
            'Ir para o capítulo: ' + capitulo.titulo
        );

        const titulo = document.createElement('span');

        titulo.textContent =
            (indice + 1) + '. ' + capitulo.titulo;

        const tempo = document.createElement('span');

        tempo.classList.add('tempo-capitulo');

        tempo.textContent = formatarTempo(capitulo.inicio);

        botao.append(titulo, tempo);

        item.appendChild(botao);

        listaCapitulos.appendChild(item);

    });

}



// NAVEGAÇÃO ENTRE CAPÍTULOS


// Delegação de eventos
listaCapitulos.addEventListener('click', function (evento) {

    const botao = evento.target.closest('button');

    if (!botao || !listaCapitulos.contains(botao)) {
        return;
    }

    const inicio = Number(botao.dataset.inicio);

    video.currentTime = inicio;

    // Atualiza imediatamente o capítulo selecionado
    atualizarCapitulo(inicio);

});


// Destacar capítulo atual
function atualizarCapitulo(tempo) {

    const indice = buscarCapitulo(tempo);

    if (indice === capituloAtual) {
        return;
    }

    capituloAtual = indice;

    const itens = listaCapitulos.querySelectorAll('li');

    itens.forEach(function (item, i) {

        item.classList.toggle(
            'capitulo-atual',
            i === capituloAtual
        );

    });

}



// VELOCIDADE DE REPRODUÇÃO


velocidade.addEventListener('change', function () {

    video.playbackRate = Number(velocidade.value);

});



// TELA CHEIA


async function alternarTelaCheia() {

    try {

        if (!document.fullscreenElement) {

            await player.requestFullscreen();

        } else {

            await document.exitFullscreen();

        }

    } catch (erro) {

        console.error('Erro ao alterar tela cheia:', erro);

    }

}


// Atualizar rótulo do botão de tela cheia
function atualizarBotaoTelaCheia() {

    if (document.fullscreenElement) {

        btnTelaCheia.textContent = '⛶';

        btnTelaCheia.setAttribute(
            'aria-label',
            'Sair da tela cheia'
        );

    } else {

        btnTelaCheia.textContent = '⛶';

        btnTelaCheia.setAttribute(
            'aria-label',
            'Entrar em tela cheia'
        );

    }

}


// ATALHOS DE TECLADO


document.addEventListener('keydown', function (evento) {

    const elemento = evento.target;

    // Não interferir em campos de formulário
    if (
        elemento.matches(
            'input, textarea, select, button, a, [contenteditable="true"]'
        )
    ) {
        return;
    }

    // Ignorar combinações com teclas modificadoras
    if (evento.ctrlKey || evento.altKey || evento.metaKey) {
        return;
    }

    switch (evento.key) {

        // Espaço: reproduzir / pausar
        case ' ':

            evento.preventDefault();

            alternarReproducao();

            break;


        // Seta esquerda: retroceder 5 segundos
        case 'ArrowLeft':

            evento.preventDefault();

            video.currentTime = Math.max(
                0,
                video.currentTime - 5
            );

            break;


        // Seta direita: avançar 5 segundos
        case 'ArrowRight':

            evento.preventDefault();

            video.currentTime = Math.min(
                video.duration || Infinity,
                video.currentTime + 5
            );

            break;


        // Seta para cima: aumentar volume
        case 'ArrowUp':

            evento.preventDefault();

            video.muted = false;

            video.volume = Math.min(
                1,
                video.volume + 0.05
            );

            atualizarVolume();

            break;


        // Seta para baixo: diminuir volume
        case 'ArrowDown':

            evento.preventDefault();

            video.volume = Math.max(
                0,
                video.volume - 0.05
            );

            if (video.volume === 0) {
                video.muted = true;
            }

            atualizarVolume();

            break;


        // M: ativar / desativar mudo
        case 'm':
        case 'M':

            alternarMudo();

            break;


        // F: tela cheia
        case 'f':
        case 'F':

            alternarTelaCheia();

            break;

    }

});



// EVENTOS DOS CONTROLES



// Botão reproduzir / pausar
btnPlay.addEventListener('click', alternarReproducao);


// Eventos de reprodução
video.addEventListener('play', atualizarBotaoPlay);

video.addEventListener('pause', atualizarBotaoPlay);


// Atualizar interface durante a reprodução
video.addEventListener('timeupdate', atualizarProgresso);


// Carregamento dos metadados
video.addEventListener('loadedmetadata', function () {

    duracao.textContent = formatarTempo(video.duration);

    atualizarProgresso();

});


// Atualizar tempo quando a reprodução terminar
video.addEventListener('ended', function () {

    atualizarBotaoPlay();

    atualizarProgresso();

});


// Barra de progresso clicável
progresso.addEventListener('input', function () {

    if (Number.isFinite(video.duration)) {

        video.currentTime =
            (Number(progresso.value) / 100) * video.duration;

    }

});


// Controle de volume
volume.addEventListener('input', function () {

    video.volume = Number(volume.value);

    video.muted = video.volume === 0;

    atualizarVolume();

});


// Botão de mudo
btnMute.addEventListener('click', alternarMudo);


// Botão de tela cheia
btnTelaCheia.addEventListener('click', alternarTelaCheia);


// Mudança de estado da tela cheia
document.addEventListener(
    'fullscreenchange',
    atualizarBotaoTelaCheia
);



// INICIALIZAÇÃO DA APLICAÇÃO


gerarCapitulos();

atualizarBotaoPlay();

atualizarVolume();

atualizarBotaoTelaCheia();





