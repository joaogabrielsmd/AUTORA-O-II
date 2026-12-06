
'use strict';


// 1. ARRAY DE TAREFAS

const tarefas = [];

let proximoId = 1;

let filtroAtivo = 'todas';


// 2. ELEMENTOS HTML

const formulario = document.querySelector('#formulario');

const descricao = document.querySelector('#descricao');

const disciplina = document.querySelector('#disciplina');

const prioridade = document.querySelector('#prioridade');

const entrega = document.querySelector('#entrega');

const listaTarefas = document.querySelector('#listaTarefas');

const total = document.querySelector('#total');

const filtros = document.querySelector('#filtros');


// 3. FUNÇÃO DE ORDENAÇÃO: VEM ANTES

function vemAntes(a, b) {

    // CRITÉRIO 1: PENDENTES ANTES DE CONCLUÍDAS.

    if (a.concluida !== b.concluida) {

        return !a.concluida;

    }


    // CRITÉRIO 2: PRIORIDADE ALTA, MÉDIA E BAIXA.

    const ordemPrioridade = {
        alta: 1,
        media: 2,
        baixa: 3
    };

    const prioridadeA = ordemPrioridade[a.prioridade];

    const prioridadeB = ordemPrioridade[b.prioridade];

    if (prioridadeA !== prioridadeB) {

        return prioridadeA < prioridadeB;

    }


    // CRITÉRIO 3: DATA DE ENTREGA MAIS PRÓXIMA.

    if (a.entrega !== b.entrega) {

        return a.entrega < b.entrega;

    }


    // SE TODOS OS CRITÉRIOS FOREM IGUAIS.

    return false;

}


// 4. FUNÇÃO BUBBLE SORT

function ordenarBolha(lista) {

    // Trabalha sobre uma cópia do array.

    const copia = lista.slice();

    let houveTroca = true;

    while (houveTroca) {

        houveTroca = false;

        for (let i = 0; i < copia.length - 1; i++) {

            // Se o próximo elemento deve vir antes,
            // realiza a troca.

            if (vemAntes(copia[i + 1], copia[i])) {

                const temporario = copia[i];

                copia[i] = copia[i + 1];

                copia[i + 1] = temporario;

                houveTroca = true;

            }

        }

    }

    return copia;

}


// 5. FUNÇÃO RENDERIZAR

function renderizar() {

    // LIMPA A LISTA ANTERIOR.

    listaTarefas.replaceChildren();


    // APLICA O FILTRO SELECIONADO.

    const listaFiltrada = [];

    for (const tarefa of tarefas) {

        if (
            filtroAtivo === 'todas' ||
            (filtroAtivo === 'pendentes' && !tarefa.concluida) ||
            (filtroAtivo === 'concluidas' && tarefa.concluida)
        ) {

            listaFiltrada.push(tarefa);

        }

    }


    // ORDENA A LISTA COM BUBBLE SORT.

    const listaOrdenada = ordenarBolha(listaFiltrada);


    // RECRIA OS ELEMENTOS HTML.

    for (const tarefa of listaOrdenada) {

        const item = document.createElement('li');

        const titulo = document.createElement('h3');

        const materia = document.createElement('p');

        const prioridadeTexto = document.createElement('p');

        const data = document.createElement('p');

        const botaoConcluir = document.createElement('button');

        const botaoRemover = document.createElement('button');


        // IDENTIFICAÇÃO DA TAREFA.

        item.dataset.id = tarefa.id;


        // CLASSES CSS.

        item.classList.add(
            'tarefa',
            `tarefa--${tarefa.prioridade}`
        );

        if (tarefa.concluida) {

            item.classList.add('concluida');

        }


        // PREENCHIMENTO DOS TEXTOS.

        // textContent trata os dados do usuário como texto,
        // sem interpretar possíveis tags HTML. Isso evita
        // injeção de HTML e segue a abordagem segura de M5.

        titulo.textContent = tarefa.descricao;

        materia.textContent = `Disciplina: ${tarefa.disciplina}`;

        prioridadeTexto.textContent =
            `Prioridade: ${tarefa.prioridade}`;

        data.textContent = `Entrega: ${tarefa.entrega}`;


        // BOTÃO CONCLUIR.

        botaoConcluir.type = 'button';

        botaoConcluir.classList.add('botao-concluir');

        botaoConcluir.dataset.acao = 'concluir';

        botaoConcluir.textContent = tarefa.concluida
            ? 'Desmarcar'
            : 'Concluir';


        // BOTÃO REMOVER.

        botaoRemover.type = 'button';

        botaoRemover.classList.add('botao-remover');

        botaoRemover.dataset.acao = 'remover';

        botaoRemover.textContent = 'Remover';


        // INSERÇÃO DOS ELEMENTOS.

        item.append(
            titulo,
            materia,
            prioridadeTexto,
            data,
            botaoConcluir,
            botaoRemover
        );

        listaTarefas.append(item);

    }


    // ATUALIZA O TOTAL DE TAREFAS.

    let pendentes = 0;

    let concluidas = 0;

    for (const tarefa of tarefas) {

        if (tarefa.concluida) {

            concluidas++;

        } else {

            pendentes++;

        }

    }

    total.textContent =
        `${pendentes} pendente(s) • ${concluidas} concluída(s)`;

}


// 6. CADASTRO DE TAREFAS

formulario.addEventListener('submit', (evento) => {

    evento.preventDefault();


    // LEITURA DOS CAMPOS.

    const descricaoTexto = descricao.value.trim();

    const disciplinaTexto = disciplina.value.trim();

    const prioridadeValor = prioridade.value;

    const entregaValor = entrega.value;


    // VALIDAÇÃO DA DESCRIÇÃO.

    if (descricaoTexto === '') {

        alert('Digite uma descrição válida para a tarefa!');

        return;

    }


    // VALIDAÇÃO DA DISCIPLINA.

    if (disciplinaTexto === '') {

        alert('Digite o nome da disciplina!');

        return;

    }


    // CRIAÇÃO DO OBJETO.

    const novaTarefa = {

        id: proximoId++,

        descricao: descricaoTexto,

        disciplina: disciplinaTexto,

        prioridade: prioridadeValor,

        entrega: entregaValor,

        concluida: false

    };


    // ADICIONA AO ARRAY.

    tarefas.push(novaTarefa);


    // LIMPA O FORMULÁRIO.

    formulario.reset();


    // ATUALIZA A INTERFACE.

    renderizar();

});


// 7. DELEGAÇÃO DE EVENTOS

listaTarefas.addEventListener('click', (evento) => {

    // IDENTIFICA A TAREFA CLICADA.

    const item = evento.target.closest('li');

    if (!item || !listaTarefas.contains(item)) {

        return;

    }


    // RECUPERA O ID DA TAREFA.

    const id = Number(item.dataset.id);


    // IDENTIFICA O BOTÃO CLICADO.

    const botao = evento.target.closest('button');

    if (!botao || !item.contains(botao)) {

        return;

    }


    // LOCALIZA A TAREFA NO ARRAY.

    let indice = -1;

    for (let i = 0; i < tarefas.length; i++) {

        if (tarefas[i].id === id) {

            indice = i;

            break;

        }

    }

    if (indice === -1) {

        return;

    }


    // VERIFICA QUAL AÇÃO DEVE SER EXECUTADA.

    if (botao.dataset.acao === 'concluir') {

        tarefas[indice].concluida =
            !tarefas[indice].concluida;

    } else if (botao.dataset.acao === 'remover') {

        tarefas.splice(indice, 1);

    }


    // REDESENHA A LISTA.

    renderizar();

});


// 8. FILTROS

filtros.addEventListener('click', (evento) => {

    const botao = evento.target.closest('button');

    if (!botao || !filtros.contains(botao)) {

        return;

    }


    // ATUALIZA O FILTRO ATIVO.

    filtroAtivo = botao.dataset.filtro;


    // REMOVE A CLASSE ATIVO DOS OUTROS BOTÕES.

    const botoes = filtros.querySelectorAll('.filtro');

    for (const filtro of botoes) {

        filtro.classList.remove('ativo');

    }


    // DESTACA O FILTRO SELECIONADO.

    botao.classList.add('ativo');


    // ATUALIZA A LISTA.

    renderizar();

});


// 9. EXIBIÇÃO INICIAL.

renderizar();
