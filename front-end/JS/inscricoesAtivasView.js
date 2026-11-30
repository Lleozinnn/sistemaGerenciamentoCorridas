import { AtletaController } from "../../controllers/atletaController.js";
import { CompeticaoController } from "../../controllers/competicaoController.js";

const atletaController = new AtletaController();
const competicaoController = new CompeticaoController();

const mensagem = document.querySelector("#mensagemInscricoes");
const resumoAtleta = document.querySelector("#resumoAtletaInscricoes");
const nomeAtleta = document.querySelector("#nomeAtletaInscricoes");
const cpfAtleta = document.querySelector("#cpfAtletaInscricoes");
const modalidadeAtleta = document.querySelector("#modalidadeAtletaInscricoes");
const quantidadeInscricoes = document.querySelector("#quantidadeInscricoesAtivas");
const legendaCompeticoes = document.querySelector("#legendaCompeticoesAtivas");
const listaCompeticoes = document.querySelector("#listaCompeticoesAtivas");
const rodapeCompeticoes = document.querySelector("#rodapeCompeticoesAtivas");

// Traduz o nome da modalidade para o formato usado na interface.
const formatarModalidade = (modalidade) =>
    modalidade === "Urbano" ? "Maratona Urbana" : modalidade || "Não identificada";

// Mostra uma mensagem de orientação ou erro na página.
const exibirMensagem = (texto) => {
    mensagem.textContent = texto;
    mensagem.hidden = false;
};

const cpf = new URLSearchParams(window.location.search).get("cpf");

if (!cpf) {
    exibirMensagem("Informe o CPF do atleta pela lista de atletas para consultar as inscrições.");
} else {
    const resultadoConsulta = atletaController.consultarAtleta(cpf);

    if (resultadoConsulta.tipo === "ERRO") {
        exibirMensagem(resultadoConsulta.mensagem);
    } else {
        const atleta = resultadoConsulta.atleta;
        // Usa o CPF para cruzar as inscrições confirmadas com as competições existentes.
        // Mantém somente as competições em que o CPF do atleta consta entre os inscritos.
        const competicoesComInscricao = competicaoController.listarCompeticoes().filter(
            (competicao) =>
                competicaoController
                    .listarInscricoesCompeticao(competicao.id)
                    .some((inscricao) => inscricao.cpf === atleta.cpf),
        );

        resumoAtleta.hidden = false;
        nomeAtleta.textContent = atleta.nome;
        cpfAtleta.textContent = atleta.cpf;
        modalidadeAtleta.textContent = formatarModalidade(atleta.modalidade);
        quantidadeInscricoes.textContent = String(competicoesComInscricao.length);
        legendaCompeticoes.textContent =
            `${competicoesComInscricao.length} de ${competicoesComInscricao.length} competições • Apenas inscrições ativas de ${atleta.nome}`;

        if (competicoesComInscricao.length === 0) {
            listaCompeticoes.innerHTML =
                '<tr><td colspan="4">Este atleta não possui inscrições ativas.</td></tr>';
        } else {
            competicoesComInscricao.forEach((competicao) => {
                const linha = document.createElement("tr");
                const celulaNome = document.createElement("td");
                const celulaModalidade = document.createElement("td");
                const celulaStatus = document.createElement("td");
                const celulaAcao = document.createElement("td");
                const status = document.createElement("span");
                const linkCompeticao = document.createElement("a");

                celulaNome.textContent = competicao.nome;
                celulaModalidade.textContent = formatarModalidade(competicao.modalidade);
                status.className = "status status--ok";
                status.textContent = "Ativa";
                celulaStatus.appendChild(status);
                linkCompeticao.className = "button button--small button--secondary";
                linkCompeticao.href = "consultarCompeticoes.html";
                linkCompeticao.textContent = "Ver competição";
                celulaAcao.appendChild(linkCompeticao);

                linha.appendChild(celulaNome);
                linha.appendChild(celulaModalidade);
                linha.appendChild(celulaStatus);
                linha.appendChild(celulaAcao);
                listaCompeticoes.appendChild(linha);
            });
        }

        rodapeCompeticoes.textContent =
            `Todas as ${competicoesComInscricao.length} inscrições ativas estão sendo exibidas.`;
    }
}
