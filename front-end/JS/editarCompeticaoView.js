import { CompeticaoController } from "../../controllers/competicaoController.js";

const formularioEdicaoCompeticao = document.querySelector("#formularioEdicaoCompeticao");
const campoNomeCompeticao = document.querySelector("#nomeCompeticao");
const campoLocalCompeticao = document.querySelector("#localCompeticao");
const campoDataHorario = document.querySelector("#dataHorarioCompeticao");
const campoDistancia = document.querySelector("#distanciaCompeticao");
const campoLimiteVagas = document.querySelector("#limiteVagasCompeticao");
const campoValorInscricao = document.querySelector("#valorInscricao");
const campoModalidade = document.querySelector("#modalidadeCompeticao");
const campoStatusCompeticao = document.querySelector("#statusCompeticao");
const botaoExcluirCompeticao = document.querySelector("#botaoExcluirCompeticao");
const mensagemEdicao = document.querySelector("#mensagemEdicaoCompeticao");
const paginaEdicao = document.querySelector("#paginaEdicaoCompeticao");
const mensagemErroPagina = document.querySelector("#erroEdicaoCompeticao");
const textoErroPagina = document.querySelector(
    "#mensagemErroEdicaoCompeticao",
);

const competicaoController = new CompeticaoController();

// Apresenta a mensagem de sucesso ou erro no formulário de edição.
function exibirMensagemEdicao(tipo, mensagem) {
    mensagemEdicao.textContent = mensagem;
    mensagemEdicao.className =
        tipo === "SUCESSO"
            ? "competition-edit-message"
            : "competition-edit-message competition-edit-message--error";
    mensagemEdicao.hidden = false;
}

// Exibe o erro de navegação quando o ID informado não permite abrir a competição.
function exibirErroPagina(mensagem) {
    textoErroPagina.textContent = mensagem;
    mensagemErroPagina.hidden = false;
}

const identificadorInformado = new URLSearchParams(window.location.search).get("id");
const idCompeticao = Number(identificadorInformado);

// Valida o identificador antes de consultar o controller para tratar URLs incompletas ou inválidas.
if (
    identificadorInformado === null ||
    identificadorInformado.trim() === "" ||
    !Number.isSafeInteger(idCompeticao) ||
    idCompeticao <= 0
) {
    exibirErroPagina("Informe na URL o ID de uma competição existente.");
} else {
    const resultadoBusca =
        competicaoController.buscarCompeticaoPorId(idCompeticao);

    if (resultadoBusca.tipo === "ERRO") {
        exibirErroPagina(resultadoBusca.mensagem);
    } else {
        const competicao = resultadoBusca.competicao;
        paginaEdicao.hidden = false;
        campoNomeCompeticao.value = competicao.nome;
        campoLocalCompeticao.value = competicao.local;
        campoDataHorario.value = competicao.dataHorario;
        campoDistancia.value = competicao.distanciaKm;
        campoLimiteVagas.value = competicao.limiteVagas;
        campoValorInscricao.value = competicao.valorInscricao;
        campoStatusCompeticao.value = competicao.status;
        campoModalidade.value =
            competicao.modalidade === "Urbano"
                ? "Maratona Urbana"
                : competicao.modalidade;

        // Valida os campos e salva as alterações da competição existente.
        formularioEdicaoCompeticao.addEventListener("submit", (evento) => {
            evento.preventDefault();

            const nome = campoNomeCompeticao.value.trim();
            const local = campoLocalCompeticao.value.trim();
            const dataHorario = campoDataHorario.value;
            const distancia = Number(campoDistancia.value);
            const numeroMaximoVagas = Number(campoLimiteVagas.value);
            const valorInscricao = Number(campoValorInscricao.value);
            const status = campoStatusCompeticao.value.trim();

            let formularioValido = true;

            if (!nome) {
                exibirMensagemEdicao("ERRO", "Informe o nome da competição.");
                campoNomeCompeticao.focus();
                formularioValido = false;
            } else if (!local) {
                exibirMensagemEdicao("ERRO", "Informe o local da competição.");
                campoLocalCompeticao.focus();
                formularioValido = false;
            } else if (!dataHorario || Number.isNaN(new Date(dataHorario).getTime())) {
                exibirMensagemEdicao("ERRO", "Informe uma data e horário válidos.");
                campoDataHorario.focus();
                formularioValido = false;
            } else if (!Number.isFinite(distancia) || distancia <= 0) {
                exibirMensagemEdicao("ERRO", "Informe uma distância maior que zero.");
                campoDistancia.focus();
                formularioValido = false;
            } else if (!Number.isInteger(numeroMaximoVagas) || numeroMaximoVagas <= 0) {
                exibirMensagemEdicao(
                    "ERRO",
                    "Informe um número inteiro de vagas maior que zero.",
                );
                campoLimiteVagas.focus();
                formularioValido = false;
            } else if (!Number.isFinite(valorInscricao) || valorInscricao < 0) {
                exibirMensagemEdicao(
                    "ERRO",
                    "Informe um valor de inscrição igual ou maior que zero.",
                );
                campoValorInscricao.focus();
                formularioValido = false;
            } else if (!status) {
                exibirMensagemEdicao("ERRO", "Informe o status da competição.");
                campoStatusCompeticao.focus();
                formularioValido = false;
            }

            if (formularioValido) {
                const resultadoEdicao = competicaoController.editarCompeticao(
                    idCompeticao,
                    nome,
                    local,
                    dataHorario,
                    distancia,
                    numeroMaximoVagas,
                    valorInscricao,
                    status,
                );
                exibirMensagemEdicao(
                    resultadoEdicao.tipo,
                    resultadoEdicao.mensagem,
                );
            }
        });

        // Solicita confirmação antes de remover a competição e retornar à listagem.
        botaoExcluirCompeticao.addEventListener("click", () => {
            if (window.confirm("Tem certeza de que deseja excluir esta competição?")) {
                const resultadoExclusao =
                    competicaoController.excluirCompeticao(idCompeticao);
                if (resultadoExclusao.tipo === "SUCESSO") {
                    window.location.assign("consultarCompeticoes.html");
                } else {
                    exibirMensagemEdicao(
                        resultadoExclusao.tipo,
                        resultadoExclusao.mensagem,
                    );
                }
            }
        });
    }
}
