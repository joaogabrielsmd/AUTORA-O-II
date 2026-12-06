
'use strict';

// Elementos HTML
const mensagem = document.querySelector('#message');
const contador = document.querySelector('#contador');
const progresso = document.querySelector('#progress');
const botao = document.querySelector('#botao');
const formulario = document.querySelector('#contactForm');

// Limite de caracteres
const limite = 280;

// Evento executado durante a digitação
mensagem.addEventListener('input', function () {

    // Quantidade atual de caracteres
    const quantidade = mensagem.value.length;

    // Atualiza o contador
    contador.textContent = `${quantidade}/${limite}`;

    // Atualiza a barra de progresso
    progresso.value = Math.min(quantidade, limite);

    // Remove as classes anteriores
    contador.classList.remove('alerta', 'excedido');
    mensagem.classList.remove('excedido');

    // Estado normal: até 224 caracteres
    if (quantidade <= 224) {

        botao.disabled = false;

    }

    // Estado de alerta: acima de 224 até 280
    else if (quantidade <= 280) {

        contador.classList.add('alerta');
        botao.disabled = false;

         console.log('Estado de alerta ativado!');

    }

    // Estado excedido: acima de 280
    else {

        contador.classList.add('excedido');
        mensagem.classList.add('excedido');
        botao.disabled = true;

    }

});

// Impede o envio se a mensagem ultrapassar o limite
formulario.addEventListener('submit', function (event) {

    if (mensagem.value.length > limite) {
        event.preventDefault();
    }

});
