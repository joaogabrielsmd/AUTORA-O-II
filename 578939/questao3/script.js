
'use strict';

// 1. FUNÇÃO PRINCIPAL

function calcularMedia(n1, n2, n3) {
  return (n1 + n2 + n3) / 3;
}


// INTEGRAÇÃO COM A PÁGINA

document.querySelector('#formulario').addEventListener('submit', (evento) => {

  evento.preventDefault();

  // LEITURA DOS VALORES

  const n1Texto = document.querySelector('#n1').value.trim();
  const n2Texto = document.querySelector('#n2').value.trim();
  const n3Texto = document.querySelector('#n3').value.trim();

  const mediaInput = document.querySelector('#media');
  const situacao = document.querySelector('#situacao');


  // VALIDAÇÃO DOS CAMPOS VAZIOS

  if (n1Texto === '' || n2Texto === '' || n3Texto === '') {
    mediaInput.value = '';
    situacao.textContent = 'Preencha todas as notas!';
    return;
  }


  // CONVERSÃO DOS VALORES PARA NÚMEROS

  const n1 = Number(n1Texto);
  const n2 = Number(n2Texto);
  const n3 = Number(n3Texto);


  // VALIDAÇÃO DOS VALORES

  if (
    isNaN(n1) || isNaN(n2) || isNaN(n3) ||
    n1 < 0 || n1 > 10 ||
    n2 < 0 || n2 > 10 ||
    n3 < 0 || n3 > 10
  ) {

    mediaInput.value = '';
    situacao.textContent = 'Digite notas numéricas entre 0 e 10!';
    return;
  }


  // CÁLCULO DA MÉDIA

  const media = calcularMedia(n1, n2, n3);

  mediaInput.value = media.toFixed(2);


  // CLASSIFICAÇÃO DA SITUAÇÃO

  if (media >= 7.0) {

    situacao.textContent = 'Aprovado(a) por média';

  } else if (media >= 4.0) {

    situacao.textContent = 'Avaliação final';

  } else {

    situacao.textContent = 'Reprovado(a)';

  }

});
