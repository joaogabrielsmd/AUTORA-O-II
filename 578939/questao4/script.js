
'use strict';

// ARRAY ORIGINAL DE PRODUTOS

const produtos = [
  { codigo: 101, nome: "Caneca", preco: 39.9, estoque: 12 },
  { codigo: 102, nome: "Camiseta", preco: 59.9, estoque: 0 },
  { codigo: 103, nome: "Adesivo", preco: 5.0, estoque: 150 },
  { codigo: 104, nome: "Ecobag", preco: 34.5, estoque: 7 },
  { codigo: 105, nome: "Caderno", preco: 22.9, estoque: 0 },
  { codigo: 106, nome: "Boné", preco: 49.0, estoque: 3 },
  { codigo: 107, nome: "Chaveiro", preco: 12.5, estoque: 40 },
  { codigo: 108, nome: "Pôster", preco: 25.0, estoque: 9 }
];


// FUNÇÃO PARA RENDERIZAR A TABELA

function renderizar(lista) {

  const corpoTabela = document.querySelector('#corpoTabela');

  // LIMPA O CONTEÚDO ANTERIOR DA TABELA

  corpoTabela.replaceChildren();


  // VERIFICA SE EXISTEM PRODUTOS ENCONTRADOS

  if (lista.length === 0) {

    const linha = document.createElement('tr');
    const coluna = document.createElement('td');

    coluna.textContent = 'Nenhum produto encontrado';
    coluna.colSpan = 4;

    linha.append(coluna);
    corpoTabela.append(linha);

  } else {

    // PERCORRE OS PRODUTOS RECEBIDOS

    for (const produto of lista) {

      const linha = document.createElement('tr');

      const codigo = document.createElement('td');
      const nome = document.createElement('td');
      const preco = document.createElement('td');
      const estoque = document.createElement('td');

      // PREENCHE AS COLUNAS

      codigo.textContent = produto.codigo;

      nome.textContent = produto.nome;

      preco.textContent = produto.preco.toLocaleString(
        "pt-BR",
        {
          style: "currency",
          currency: "BRL"
        }
      );

      if (produto.estoque === 0) {
        estoque.textContent = 'Esgotado';
      } else {
        estoque.textContent = produto.estoque;
      }

      // ADICIONA AS COLUNAS ÀS LINHAS

      linha.append(codigo, nome, preco, estoque);

      // ADICIONA LINHAS À TABELA

      corpoTabela.append(linha);

    }

  }


  // ATUALIZA O RESUMO DO CATÁLOGO

  let valorTotal = 0;

  for (const produto of lista) {

    valorTotal += produto.preco * produto.estoque;

  }

  const resumo = document.querySelector('#resumoCatalogo');

  resumo.textContent =
    `Quantidade de produtos listados: ${lista.length}. ` +
    `Valor total em estoque: ${valorTotal.toLocaleString(
      "pt-BR",
      {
        style: "currency",
        currency: "BRL"
      }
    )}`;

}


// FUNÇÃO DE ORDENAÇÃO BUBBLE SORT

function ordenarBolha(lista, campo, crescente) {

  // Cria uma cópia do array original.

  const copia = lista.slice();

  let comparacoes = 0;
  let trocas = 0;

  let houveTroca = true;

  // REPETE ENQUANTO HOUVER TROCAS

  while (houveTroca) {

    houveTroca = false;

    for (let i = 0; i < copia.length - 1; i++) {

      comparacoes++;

      let comparacao;

      // COMPARAÇÃO DE NOMES

      if (campo === 'nome') {

        comparacao = copia[i].nome.localeCompare(
          copia[i + 1].nome,
          "pt-BR"
        );

      } else {

        // COMPARAÇÃO DE PREÇO OU ESTOQUE

        comparacao = copia[i][campo] - copia[i + 1][campo];

      }


      // VERIFICA O SENTIDO DA ORDENAÇÃO

      if (
        (crescente && comparacao > 0) ||
        (!crescente && comparacao < 0)
      ) {

        // REALIZA A TROCA

        const temporario = copia[i];

        copia[i] = copia[i + 1];

        copia[i + 1] = temporario;

        trocas++;

        houveTroca = true;

      }

    }

  }


  // RETORNA A LISTA E AS ESTATÍSTICAS

  return {
    lista: copia,
    comparacoes: comparacoes,
    trocas: trocas
  };

}


// FUNÇÃO DE BUSCA LINEAR

function buscarProdutos(termo) {

  const encontrados = [];

  const pesquisa = termo.toLocaleLowerCase("pt-BR");

  // PERCORRE TODOS OS PRODUTOS

  for (const produto of produtos) {

    const nomeProduto = produto.nome.toLocaleLowerCase("pt-BR");

    // VERIFICA SE O NOME CONTEM O TERMO DIGITADO

    if (nomeProduto.includes(pesquisa)) {

      encontrados.push(produto);

    }

  }

  return encontrados;

}


// INTEGRAÇÃO COM A PÁGINA E EVENTOS


const busca = document.querySelector('#busca');

const campoOrdenacao = document.querySelector('#campoOrdenacao');

const sentido = document.querySelector('#sentido');

const estatisticas = document.querySelector('#estatisticasOrdenacao');


// FUNÇÃO QUE ATUALIZA A TABELA

function atualizarTela() {

  // Obtém os produtos correspondentes à busca.

  const encontrados = buscarProdutos(busca.value);

  // OBTÉM O CRITÉRIO DE ORDENAÇÃO

  const campo = campoOrdenacao.value;

  // VERIFICA O SENTIDO ESCOLHIDO

  const crescente = sentido.value === 'crescente';

  // ORDENA OS PRODUTOS ENCONTRADOS

  const resultado = ordenarBolha(
    encontrados,
    campo,
    crescente
  );

  // RENDERIZA A TABELA COM A LISTA ORDENADA

  renderizar(resultado.lista);

  // EXIBE AS ESTATÍSICAS DA ORDENAÇÃO

  estatisticas.textContent =
    `Comparações: ${resultado.comparacoes} | ` +
    `Trocas: ${resultado.trocas}`;

}


// EVENTO DE BUSCA

busca.addEventListener('input', atualizarTela);


// EVENTO DE ALTERAÇÃO DO CRITÉRIO

campoOrdenacao.addEventListener('change', atualizarTela);


// EVENTO DE ALTERAÇÃO DO SENTIDO

sentido.addEventListener('change', atualizarTela);


// EXIBIÇÃO INICIAL DO CATÁLOGO

atualizarTela();
