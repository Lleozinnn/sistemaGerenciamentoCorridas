import { AtletaController } from "../../controllers/atletaController.js";
import { CompeticaoController } from "../../controllers/competicaoController.js";

// Obtém os campos e os resumos exibidos na tela de inscrição.
const seletorAtleta = document.querySelector("#atletaInscricao");
const seletorCompeticao = document.querySelector("#competicaoInscricao");
const resumoAtleta = document.querySelector("#resumoAtleta");
const resumoCompeticao = document.querySelector("#resumoCompeticao");
const formularioInscricao = document.querySelector("#formularioInscricao");
const mensagemInscricao = document.querySelector("#mensagemInscricao");
const botaoInscricao = document.querySelector("#botaoInscricao");
botaoInscricao.disabled = false;
// Lê os atletas cadastrados e os adiciona à lista de seleção.


const competicaoController = new CompeticaoController();
const atletaController = new AtletaController();



// Atualiza o resumo e a validação conforme o atleta selecionado.
function atualizarResumoAtleta() {
    const opcaoSelecionada = seletorAtleta.selectedOptions[0];
    const modalidade = opcaoSelecionada.dataset.modalidade;
    if (!opcaoSelecionada || !opcaoSelecionada.value) {
        resumoAtleta.textContent = "Modalidade do atleta: não selecionada";
        botaoInscricao.style.backgroundColor = "grey";
        botaoInscricao.disabled = true;
    } else {
        resumoAtleta.textContent = `Modalidade do atleta: ${modalidade}`;

        // Caso um atleta seja selecionado, ativa o botão de inscrição.
        botaoInscricao.disabled = false;
        botaoInscricao.style.backgroundColor = "rgb(24, 174, 162)";
    }
}
// Atualiza o resumo da modalidade da competição selecionada.
function atualizarResumoCompeticao() {
    botaoInscricao.disabled = true;
    botaoInscricao.style.backgroundColor = "grey";
    const opcaoSelecionada = seletorCompeticao.selectedOptions[0];
    const modalidade = opcaoSelecionada.dataset.modalidade;
    if (!opcaoSelecionada || !opcaoSelecionada.value) {
        resumoCompeticao.textContent = "Modalidade da competição: não selecionada";
        seletorAtleta.innerHTML = "";
        seletorAtleta.innerHTML = "<option data-modalidade='não selecionada' value=''>Selecione um atleta</option>";
        seletorAtleta.disabled = true;
    } else {
        // Exibe a modalidade de competição na tela
        resumoCompeticao.textContent = `Modalidade da competição: ${modalidade}`;

        // Busca pelos competidores com a mesma modalidade
        const atletas = atletaController.listarAtletasPorModalidade(modalidade).atletas;

        // Listagem dos atletas compatíveis com a competição no dropdown
        const idCompeticao = Number(opcaoSelecionada.value)
        seletorAtleta.innerHTML = "<option data-modalidade='não selecionada' value=''>Selecione um atleta</option>";
        const inscricoes = competicaoController.listarInscricoesCompeticao(idCompeticao);
        atletas.forEach((atleta) => {
            // Lista apenas os atletas que não estiverem inscritos
            const inscrito = inscricoes.find(inscricao => inscricao.cpf == atleta.cpf)
            if (inscrito == undefined) {
                const opcao = document.createElement("option");
                opcao.value = atleta.cpf;
                opcao.textContent =
                    `${atleta.nome} • Atleta CPF ${atleta.cpf} • ${atleta.modalidade}`;
                opcao.dataset.modalidade = atleta.modalidade;
                opcao.dataset.nome = atleta.nome;
                seletorAtleta.appendChild(opcao);
            }
        });
        // Informa quando ainda não há atletas cadastrados.
        if (atletas.length === 0) {
            const opcao = document.createElement("option");
            opcao.value = "";
            opcao.textContent = "Nenhum atleta cadastrado";
            seletorAtleta.innerHTML = "";
            seletorAtleta.disabled = true;
            seletorAtleta.appendChild(opcao);
        }
        seletorAtleta.disabled = false;
    }
};
// Carrega as competições disponíveis na lista de seleção.
const competicoes = competicaoController.listarCompeticoes();

competicoes.forEach((competicao) => {
    const opcao = document.createElement("option");
    opcao.textContent = `${competicao.nome} • ${competicao.modalidade}`;
    if (competicao.vagasDisponiveis == 0) {
        opcao.textContent += " - Sem vagas";
        opcao.disabled = true;
    }
    opcao.value = competicao.id;

    opcao.dataset.modalidade = competicao.modalidade;
    seletorCompeticao.appendChild(opcao);
});

// Recalcula os resumos sempre que uma opção for alterada

seletorAtleta.addEventListener("change", atualizarResumoAtleta);
seletorCompeticao.addEventListener("change", atualizarResumoCompeticao);

// Apresenta os resumos iniciais ao abrir a tela.
atualizarResumoAtleta();
atualizarResumoCompeticao();


function exibirResultadoInscricao(resultadoControlador) {
    const inscricaoRealizada = resultadoControlador.tipo === "SUCESSO";
    const mensagem = resultadoControlador.mensagem;

    mensagemInscricao.textContent =
        `${inscricaoRealizada ? "Inscrição realizada" : "Inscrição não realizada"}: ${mensagem}`;
    mensagemInscricao.className =
        `notice ${inscricaoRealizada ? "notice--success" : "notice--error"}`;
    mensagemInscricao.hidden = false;

    return { inscricaoRealizada, mensagem };
}

function inscrever(evento) {
    evento.preventDefault();
    const opcaoSelecionadaCompeticao = seletorCompeticao.selectedOptions[0];
    const opcaoSelecionadaAtleta = seletorAtleta.selectedOptions[0];

    const idCompeticao = Number(opcaoSelecionadaCompeticao.value);
    const cpfAtleta = opcaoSelecionadaAtleta.value;

    const resultadoControlador = competicaoController.inscreverAtleta(
        idCompeticao,
        cpfAtleta,
    );
    const resultado = exibirResultadoInscricao(resultadoControlador);

    if (resultado.inscricaoRealizada) {
        atualizarResumoCompeticao();
    }

    return resultado;
}

formularioInscricao.addEventListener("submit", inscrever);
