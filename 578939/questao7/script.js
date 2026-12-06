
'use strict';

// Elementos principais
const artigo = document.querySelector('#artigo');
const nav = document.querySelector('#sumario');

// Transforma o texto em um identificador válido
function gerarSlug(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
}

// Armazena os títulos encontrados
const titulos = [];

// Controla os identificadores já utilizados
const idsUtilizados = new Set();

// Gera identificadores únicos
function gerarIdUnico(texto) {

    let base = gerarSlug(texto);

    if (base === "") {
        base = "titulo";
    }

    let id = base;
    let contador = 2;

    while (idsUtilizados.has(id)) {
        id = `${base}-${contador}`;
        contador++;
    }

    idsUtilizados.add(id);

    return id;
}

// Percorre recursivamente a árvore DOM
function percorrerArvore(no) {

    // Percorre somente os elementos filhos
    for (const filho of no.children) {

        // Identifica os títulos H2 e H3
        if (
            filho.nodeName === "H2" ||
            filho.nodeName === "H3"
        ) {

            // Gera um identificador para o título
            const id = gerarIdUnico(filho.textContent);

            // Atribui o identificador ao elemento
            filho.setAttribute("id", id);

            // Armazena o título e seu tipo
            titulos.push({
                elemento: filho,
                tipo: filho.nodeName,
                id: id,
                texto: filho.textContent.trim()
            });
        }

        // Continua percorrendo os descendentes
        percorrerArvore(filho);
    }
}

// Executa a coleta dos títulos
percorrerArvore(artigo);


// Cria a lista principal do sumário
function gerarSumario() {

    const listaPrincipal = document.createElement("ol");

    // Armazena o último item H2 criado
    let ultimoH2 = null;

    for (const titulo of titulos) {

        // Cria o item da lista
        const item = document.createElement("li");

        // Cria o link
        const link = document.createElement("a");

        link.setAttribute("href", `#${titulo.id}`);
        link.textContent = titulo.texto;

        item.append(link);

        if (titulo.tipo === "H2") {

            // Adiciona H2 à lista principal
            listaPrincipal.append(item);

            // Guarda o H2 atual
            ultimoH2 = item;

        } else if (titulo.tipo === "H3" && ultimoH2 !== null) {

            // Procura uma sublista dentro do H2
            let sublista = ultimoH2.querySelector("ol");

            // Cria a sublista caso ainda não exista
            if (!sublista) {

                sublista = document.createElement("ol");

                ultimoH2.append(sublista);
            }

            // Adiciona H3 como subitem
            sublista.append(item);
        }
    }

    // Insere o sumário na página
    nav.append(listaPrincipal);
}

// Executa a geração do sumário
gerarSumario();


// Delegação de eventos no sumário
nav.addEventListener("click", function (evento) {

    // Identifica o link clicado
    const linkClicado = evento.target.closest("a");

    // Verifica se o clique ocorreu em um link do sumário
    if (!linkClicado || !nav.contains(linkClicado)) {
        return;
    }

    // Localiza o link anteriormente ativo
    const linkAnterior = nav.querySelector("a.ativo");

    // Remove a classe do link anterior
    if (linkAnterior) {
        linkAnterior.classList.remove("ativo");
    }

    // Adiciona a classe ao link clicado
    linkClicado.classList.add("ativo");

});


// Conta todos os elementos descendentes
function contarDescendentes(no) {

    let total = 0;

    for (const filho of no.children) {

        // Conta o elemento filho
        total++;

        // Conta também seus descendentes
        total += contarDescendentes(filho);
    }

    return total;
}


// Armazena a quantidade de elementos por tag
const contagemTags = {};

// Conta os elementos recursivamente
function contarTags(no) {

    // Identifica a tag do elemento atual
    const tag = no.nodeName;

    // Inicializa a contagem caso necessário
    if (!contagemTags[tag]) {
        contagemTags[tag] = 0;
    }

    // Incrementa a quantidade da tag
    contagemTags[tag]++;

    // Percorre os elementos filhos
    for (const filho of no.children) {
        contarTags(filho);
    }
}

// Executa a contagem a partir do article
contarTags(artigo);


// Conta os nós de texto não vazios
function contarNosTexto(no) {

    let total = 0;

    for (const filho of no.childNodes) {

        // Verifica se é um nó de texto
        if (filho.nodeType === 3) {

            // Ignora nós formados apenas por espaços
            if (filho.textContent.trim() !== "") {
                total++;
            }

        } else {

            // Continua a recursão nos demais nós
            total += contarNosTexto(filho);
        }
    }

    return total;
}


// Calcula a profundidade máxima da árvore
function calcularProfundidade(no, profundidadeAtual = 0) {

    let maiorProfundidade = profundidadeAtual;

    for (const filho of no.children) {

        // Calcula a profundidade do filho
        const profundidadeFilho = calcularProfundidade(
            filho,
            profundidadeAtual + 1
        );

        // Atualiza a maior profundidade encontrada
        if (profundidadeFilho > maiorProfundidade) {
            maiorProfundidade = profundidadeFilho;
        }
    }

    return maiorProfundidade;
}


// Exibe as estatísticas na página
function exibirEstatisticas() {

    // (i) Total de descendentes
    const totalElementos = contarDescendentes(artigo);

    document.querySelector("#total-elementos").textContent =
        totalElementos;


    // (ii) Quantidade de elementos por tag
    const listaTags = document.querySelector("#contagem-tags");

    listaTags.replaceChildren();

    for (const [tag, quantidade] of Object.entries(contagemTags)) {

        const item = document.createElement("li");

        item.textContent = `${tag}: ${quantidade}`;

        listaTags.append(item);
    }


    // (iii) Total de nós de texto não vazios
    const totalTextos = contarNosTexto(artigo);

    document.querySelector("#total-textos").textContent =
        totalTextos;


    // (iv) Profundidade máxima
    const profundidade = calcularProfundidade(artigo);

    document.querySelector("#profundidade-maxima").textContent =
        profundidade;
}

// Executa a exibição das estatísticas
exibirEstatisticas();

