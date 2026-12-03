import { CompeticaoController } from "../../controllers/competicaoController.js";

const competicaoController = new CompeticaoController();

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

export function resolverMensagemCompeticao(resultado) {
    if (!resultado || !resultado.codigo) {
        return "Ocorreu um erro inesperado.";
    }
    return MENSAGENS_COMPETICAO[resultado.codigo] ?? "Ocorreu um erro inesperado.";
}

function exibirFeedback(texto, tipo) {
    const feedbackEl = document.querySelector("#feedback-competicao");
    feedbackEl.textContent = texto;
    feedbackEl.dataset.tipo = tipo; // ex.: "SUCESSO" ou "ERRO" para estilizar no CSS
}

// Excluir competição
function aoClicarExcluir(idCompeticao) {
    const resultado = competicaoController.excluirCompeticao(idCompeticao);
    const mensagem = resolverMensagemCompeticao(resultado);
    exibirFeedback(mensagem, resultado.tipo);

    if (resultado.tipo === "SUCESSO") {
        renderizarListaCompeticoes(competicaoController.listarCompeticoes());
    }
}

// Inscrever atleta
function aoSubmeterInscricao(idCompeticao, cpfAtleta) {
    const resultado = competicaoController.inscreverAtleta(idCompeticao, cpfAtleta);
    const mensagem = resolverMensagemCompeticao(resultado);
    exibirFeedback(mensagem, resultado.tipo);

    if (resultado.tipo === "SUCESSO") {
        atualizarTelaCompeticao(idCompeticao);
    }
}

export function preencherFormularioEdicao(idCompeticao) {
    const resultado = competicaoController.buscarCompeticaoPorId(idCompeticao);

    if (resultado.tipo !== "SUCESSO") {
        exibirFeedback(resolverMensagemCompeticao(resultado), resultado.tipo);
        return;
    }

    const dto = resultado.competicao;
    document.querySelector("#nome").value = dto.nome;
    document.querySelector("#local").value = dto.local;
    document.querySelector("#dataHorario").value = dto.dataHorario;
    document.querySelector("#distanciaKm").value = dto.distanciaKm;
    document.querySelector("#limiteVagas").value = dto.limiteVagas;
    document.querySelector("#valorInscricao").value = dto.valorInscricao;
    document.querySelector("#status").value = dto.status;
}