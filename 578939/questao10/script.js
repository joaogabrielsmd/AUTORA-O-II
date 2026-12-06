
'use strict';

// Dados iniciais
const acessos = [
    { rotulo: "Seg", valor: 412 },
    { rotulo: "Ter", valor: 389 },
    { rotulo: "Qua", valor: 455 },
    { rotulo: "Qui", valor: 301 },
    { rotulo: "Sex", valor: 268 },
    { rotulo: "Sáb", valor: 97 },
    { rotulo: "Dom", valor: 143 }
];

// Array utilizado pela aplicação
let dados = acessos.map((item, indice) => ({
    id: indice + 1,
    rotulo: item.rotulo,
    valor: item.valor
}));

// Ordem de inserção dos registros
let ordemOriginal = dados.map(item => item.id);

// Próximo identificador
let proximoId = dados.length + 1;

// Elementos HTML
const canvas = document.querySelector('#grafico');
const ctx = canvas.getContext('2d');

const formulario = document.querySelector('#formulario');
const corpoTabela = document.querySelector('#corpoTabela');

const inpRotulo = document.querySelector('#rotulo');
const inpValor = document.querySelector('#valor');

const btnOriginal = document.querySelector('#ordemOriginal');
const btnCrescente = document.querySelector('#crescente');
const btnDecrescente = document.querySelector('#decrescente');
const btnPNG = document.querySelector('#baixarPNG');

// Retângulos das barras para o hit test
let barras = [];

// Barra atualmente destacada
let barraSelecionada = null;

// Dimensões lógicas do Canvas
let largura = 0;
let altura = 0;
let escala = 1;


function renderizarTabela() {

    corpoTabela.replaceChildren();

    dados.forEach(item => {

        const linha = document.createElement('tr');

        const tdRotulo = document.createElement('td');
        tdRotulo.textContent = item.rotulo;

        const tdValor = document.createElement('td');
        tdValor.textContent = item.valor;

        const tdAcao = document.createElement('td');

        const botao = document.createElement('button');
        botao.textContent = 'Remover';
        botao.dataset.id = item.id;

        tdAcao.appendChild(botao);

        linha.append(
            tdRotulo,
            tdValor,
            tdAcao
        );

        corpoTabela.appendChild(linha);

    });

}

// Delegação de eventos para remover registros
corpoTabela.addEventListener('click', function(evento) {

    const botao = evento.target.closest('button[data-id]');

    if (!botao || !corpoTabela.contains(botao)) {
        return;
    }

    const id = Number(botao.dataset.id);

    dados = dados.filter(item => item.id !== id);

    // Remove também da ordem original
    ordemOriginal = ordemOriginal.filter(
        identificador => identificador !== id
    );

    atualizarAplicacao();

});

// Cadastro de novos registros
formulario.addEventListener('submit', function(evento) {

    evento.preventDefault();

    const rotulo = inpRotulo.value.trim();
    const valor = Number(inpValor.value);

    if (
        rotulo === '' ||
        !Number.isSafeInteger(valor) ||
        valor < 0 ||
        inpValor.value.trim() === ''
    ) {
        alert('Informe um rótulo e um valor inteiro maior ou igual a zero.');
        return;
    }

    const novoRegistro = {
        id: proximoId++,
        rotulo: rotulo,
        valor: valor
    };

    dados.push(novoRegistro);

    // Preserva a ordem de inserção
    ordemOriginal.push(novoRegistro.id);

    formulario.reset();

    atualizarAplicacao();

});


function bubbleSort(vetor, crescente = true) {

    const copia = [...vetor];

    for (let i = 0; i < copia.length - 1; i++) {

        for (let j = 0; j < copia.length - 1 - i; j++) {

            let trocar;

            if (crescente) {

                trocar = copia[j].valor > copia[j + 1].valor;

            } else {

                trocar = copia[j].valor < copia[j + 1].valor;

            }

            if (trocar) {

                const auxiliar = copia[j];

                copia[j] = copia[j + 1];

                copia[j + 1] = auxiliar;

            }

        }

    }

    return copia;
}

// Ordem crescente
btnCrescente.addEventListener('click', function() {

    dados = bubbleSort(dados, true);

    atualizarAplicacao();

});

// Ordem decrescente
btnDecrescente.addEventListener('click', function() {

    dados = bubbleSort(dados, false);

    atualizarAplicacao();

});

// Restaura a ordem de inserção
btnOriginal.addEventListener('click', function() {

    dados = ordemOriginal.map(id =>
        dados.find(item => item.id === id)
    ).filter(Boolean);

    atualizarAplicacao();

});


function atualizarEstatisticas() {

    const elementoMedia = document.querySelector('#media');
    const elementoMaximo = document.querySelector('#maximo');
    const elementoMinimo = document.querySelector('#minimo');

    if (dados.length === 0) {

        elementoMedia.textContent = '0';
        elementoMaximo.textContent = '-';
        elementoMinimo.textContent = '-';

        return;
    }

    const soma = dados.reduce(
        (total, item) => total + item.valor,
        0
    );

    const media = soma / dados.length;

    const maior = dados.reduce((anterior, atual) =>
        atual.valor > anterior.valor ? atual : anterior
    );

    const menor = dados.reduce((anterior, atual) =>
        atual.valor < anterior.valor ? atual : anterior
    );

    elementoMedia.textContent = media.toLocaleString('pt-BR', {
        maximumFractionDigits: 2
    });

    elementoMaximo.textContent =
        `${maior.rotulo}: ${maior.valor}`;

    elementoMinimo.textContent =
        `${menor.rotulo}: ${menor.valor}`;

}


function ajustarCanvas() {

    const retangulo = canvas.getBoundingClientRect();

    largura = retangulo.width;
    altura = retangulo.height;

    escala = window.devicePixelRatio || 1;

    canvas.width = Math.round(largura * escala);
    canvas.height = Math.round(altura * escala);

    // Ajusta o sistema de coordenadas para pixels CSS
    ctx.setTransform(escala, 0, 0, escala, 0, 0);

    desenharGrafico();

}

// Atualiza o Canvas quando a janela é redimensionada
window.addEventListener('resize', ajustarCanvas);


function desenharGrafico() {

    // Limpa o Canvas antes de redesenhar
    ctx.clearRect(0, 0, largura, altura);

    // Fundo branco
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, largura, altura);

    barras = [];

    // Margens do gráfico
    const margem = {
        esquerda: 60,
        direita: 20,
        superior: 30,
        inferior: 65
    };

    const inicioX = margem.esquerda;
    const inicioY = margem.superior;

    const fimX = largura - margem.direita;
    const fimY = altura - margem.inferior;

    const larguraGrafico = fimX - inicioX;
    const alturaGrafico = fimY - inicioY;

    // Maior valor dos dados
    const maiorValor = dados.length > 0
        ? Math.max(...dados.map(item => item.valor))
        : 0;

    // Arredonda para o próximo múltiplo de 100
    const valorMaximo = Math.max(
        100,
        Math.ceil(maiorValor / 100) * 100
    );

    // Desenha os eixos
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);

    ctx.beginPath();

    // Eixo Y
    ctx.moveTo(inicioX, inicioY);
    ctx.lineTo(inicioX, fimY);

    // Eixo X
    ctx.lineTo(fimX, fimY);

    ctx.stroke();

    // Identificação do eixo Y
    ctx.save();

    ctx.translate(18, altura / 2);
    ctx.rotate(-Math.PI / 2);

    ctx.fillStyle = '#333333';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';

    ctx.fillText('Número de acessos', 0, 0);

    ctx.restore();

    // Identificação do eixo X
    ctx.fillStyle = '#333333';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';

    ctx.fillText(
        'Dia da semana',
        inicioX + larguraGrafico / 2,
        altura - 8
    );

    // Cinco divisões no eixo Y
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';

    for (let i = 0; i <= 5; i++) {

        const valor = valorMaximo * (i / 5);

        const y = fimY - (i / 5) * alturaGrafico;

        // Linha de grade
        ctx.strokeStyle = '#dddddd';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(inicioX, y);
        ctx.lineTo(fimX, y);
        ctx.stroke();

        // Rótulo numérico
        ctx.fillStyle = '#333333';

        ctx.fillText(
            valor.toLocaleString('pt-BR'),
            inicioX - 10,
            y + 4
        );

    }

    // Cálculo da média para a linha horizontal
    if (dados.length > 0) {

        const soma = dados.reduce(
            (total, item) => total + item.valor,
            0
        );

        const media = soma / dados.length;

        const yMedia = fimY -
            (media / valorMaximo) * alturaGrafico;

        // Linha tracejada da média
        ctx.save();

        ctx.strokeStyle = '#e67e22';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);

        ctx.beginPath();

        ctx.moveTo(inicioX, yMedia);
        ctx.lineTo(fimX, yMedia);

        ctx.stroke();

        ctx.restore();

    }

    // Espaço disponível para cada barra
    const quantidade = dados.length;

    if (quantidade === 0) {

        ctx.fillStyle = '#666666';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';

        ctx.fillText(
            'Nenhum dado cadastrado',
            largura / 2,
            altura / 2
        );

        return;
    }

    const espaco = larguraGrafico / quantidade;

    const larguraBarra = espaco * 0.6;

    // Desenha as barras
    dados.forEach((item, indice) => {

        const alturaBarra =
            (item.valor / valorMaximo) * alturaGrafico;

        const x = inicioX +
            indice * espaco +
            (espaco - larguraBarra) / 2;

        const y = fimY - alturaBarra;

        // Verifica se a barra está selecionada
        const selecionada =
            barraSelecionada &&
            barraSelecionada.id === item.id;

        // Cor da barra
        ctx.fillStyle = selecionada
            ? '#e67e22'
            : '#2878b5';

        // Desenha a barra
        ctx.fillRect(
            x,
            y,
            larguraBarra,
            alturaBarra
        );

        // Armazena o retângulo para o hit test
        barras.push({

            id: item.id,
            rotulo: item.rotulo,
            valor: item.valor,

            x: x,
            y: y,

            largura: larguraBarra,
            altura: alturaBarra

        });

        // Rótulo no eixo X
        ctx.fillStyle = '#333333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';

        ctx.fillText(
            item.rotulo,
            x + larguraBarra / 2,
            fimY + 20
        );

    });

    // Desenha a tooltip, quando existir uma barra selecionada
    if (barraSelecionada) {

        desenharTooltip(barraSelecionada);

    }

}


// Evento de movimentação do mouse
canvas.addEventListener('mousemove', function(evento) {

    const retangulo = canvas.getBoundingClientRect();

    // Converte as coordenadas do mouse
    // para o sistema de coordenadas do Canvas
    const mouseX = evento.clientX - retangulo.left;
    const mouseY = evento.clientY - retangulo.top;

    // Teste de colisão (hit test)
    const encontrada = barras.find(barra => {

        return (
            mouseX >= barra.x &&
            mouseX <= barra.x + barra.largura &&
            mouseY >= barra.y &&
            mouseY <= barra.y + barra.altura
        );

    });

    if (encontrada) {

        barraSelecionada = encontrada;

    } else {

        barraSelecionada = null;

    }

    // Redesenha o gráfico
    desenharGrafico();

});

// Remove o destaque e a tooltip ao sair do Canvas
canvas.addEventListener('mouseleave', function() {

    barraSelecionada = null;

    desenharGrafico();

});


function desenharTooltip(barra) {

    const larguraCaixa = 150;
    const alturaCaixa = 55;

    // Posiciona a tooltip acima da barra
    let x = barra.x + barra.largura / 2 - larguraCaixa / 2;

    let y = barra.y - alturaCaixa - 10;

    // Evita que a caixa ultrapasse as bordas
    x = Math.max(
        5,
        Math.min(x, largura - larguraCaixa - 5)
    );

    if (y < 5) {
        y = barra.y + barra.altura + 10;
    }

    y = Math.min(
        y,
        altura - alturaCaixa - 5
    );

    // Fundo da tooltip
    ctx.fillStyle = '#222222';

    ctx.fillRect(
        x,
        y,
        larguraCaixa,
        alturaCaixa
    );

    // Texto da tooltip
    ctx.fillStyle = '#ffffff';
    ctx.font = '13px Arial';
    ctx.textAlign = 'center';

    ctx.fillText(
        `Dia: ${barra.rotulo}`,
        x + larguraCaixa / 2,
        y + 21
    );

    ctx.fillText(
        `Acessos: ${barra.valor}`,
        x + larguraCaixa / 2,
        y + 42
    );

}


btnPNG.addEventListener('click', function() {

    // Converte o Canvas em imagem PNG
    const imagem = canvas.toDataURL('image/png');

    // Cria um link temporário
    const link = document.createElement('a');

    link.href = imagem;

    link.download = 'grafico-acessos-ava.png';

    // Dispara o download
    link.click();

});


function atualizarAplicacao() {

    renderizarTabela();

    atualizarEstatisticas();

    desenharGrafico();

}

// Inicialização da aplicação
renderizarTabela();

atualizarEstatisticas();

ajustarCanvas();
