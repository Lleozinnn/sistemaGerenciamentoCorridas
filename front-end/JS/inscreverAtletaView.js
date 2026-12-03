import { AtletaController } from "../../controllers/atletaController.js";
import { CompeticaoController } from "../../controllers/competicaoController.js";

const seletorAtleta = document.querySelector("#atletaInscricao");
const seletorCompeticao = document.querySelector("#competicaoInscricao");
const resumoAtleta = document.querySelector("#resumoAtleta");
const resumoCompeticao = document.querySelector("#resumoCompeticao");
const formularioInscricao = document.querySelector("#formularioInscricao");
const mensagemInscricao = document.querySelector("#mensagemInscricao");
const botaoInscricao = document.querySelector("#botaoInscricao");
botaoInscricao.disabled = false;

const competicaoController = new CompeticaoController();
const atletaController = new AtletaController();

// Atualiza o resumo da modalidade do atleta e habilita a inscrição se houver seleção.
function atualizarResumoAtleta() {
    const opcaoSelecionada = seletorAtleta.selectedOptions[0];
    const modalidade = opcaoSelecionada.dataset.modalidade;
    if (!opcaoSelecionada || !opcaoSelecionada.value) {
        resumoAtleta.textContent = "Modalidade do atleta: não selecionada";
        botaoInscricao.style.backgroundColor = "grey";
        botaoInscricao.disabled = true;
    } else {
        resumoAtleta.textContent = `Modalidade do atleta: ${modalidade}`;

        botaoInscricao.disabled = false;
        botaoInscricao.style.backgroundColor = "rgb(24, 174, 162)";
    }
}
// Atualiza os dados da competição e lista atletas elegíveis ainda não inscritos.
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
        resumoCompeticao.textContent = `Modalidade da competição: ${modalidade}`;

        // Restringe a lista à modalidade da prova e remove quem já está inscrito.
        const atletas = atletaController.listarAtletasPorModalidade(modalidade).atletas;

        const idCompeticao = Number(opcaoSelecionada.value)
        seletorAtleta.innerHTML = "<option data-modalidade='não selecionada' value=''>Selecione um atleta</option>";
        const inscricoes = competicaoController.listarInscricoesCompeticao(idCompeticao);
        atletas.forEach((atleta) => {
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

seletorAtleta.addEventListener("change", atualizarResumoAtleta);
seletorCompeticao.addEventListener("change", atualizarResumoCompeticao);

atualizarResumoAtleta();
atualizarResumoCompeticao();

export const MENSAGENS_COMPETICAO = {
    INSCRICAO_REALIZADA: "Inscrição realizada com sucesso.",
    ATLETA_OU_COMPETICAO_NAO_ENCONTRADO: "Competição ou atleta não encontrado.",
    INSCRICOES_ENCERRADAS: "As inscrições desta competição estão encerradas.",
    TEM_VAGAS: "Essa competição possui vagas",
    SEM_VAGAS: "Essa competição não tem mais vagas.",
    ERRO_INSCRICAO: "Houve erro ao realizar a inscrição.",
    ERRO_COMPETICAO: "Houve um erro interno ao criar a competição",
    COMPETICAO_CRIADA: "Competição criada com sucesso.",
    MODALIDADE_INVALIDA: "Modalidade de competição inválida.",
    STATUS_ATUALIZADO: "Status da competição atualizado com sucesso.",
    STATUS_INVALIDO: "Informe um status válido para a competição.",
    COMPETICAO_ENCONTRADA: "Competição encontrada.",
    COMPETICAO_NAO_ENCONTRADA: "Competição não encontrada.",
    COMPETICAO_EDITADA: "Competição editada com sucesso.",
    COMPETICAO_EXCLUIDA: "Competição excluída com sucesso.",
    VAGAS_CONSULTADAS: "Vagas consultadas com sucesso.",
};

// Exibe o retorno da inscrição e informa se ela foi concluída.
function exibirResultadoInscricao(resultadoControlador) {
    const inscricaoRealizada = resultadoControlador.tipo === "SUCESSO";
    const mensagem = MENSAGENS_COMPETICAO [resultadoControlador.codigo] || resultadoControlador.codigo;

    mensagemInscricao.textContent =
        `${inscricaoRealizada ? "Inscrição realizada" : "Inscrição não realizada"}: ${mensagem}`;
    mensagemInscricao.className =
        `notice ${inscricaoRealizada ? "notice--success" : "notice--error"}`;
    mensagemInscricao.hidden = false;

    return { inscricaoRealizada, mensagem };
}

// Envia a inscrição selecionada e atualiza a tela conforme o resultado.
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
