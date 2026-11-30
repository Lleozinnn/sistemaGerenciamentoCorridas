import { CompeticaoController } from "../../controllers/competicaoController.js";

const seletorCompeticaoVagas = document.querySelector("#seletorCompeticaoVagas");
const nomeCompeticaoVagas = document.querySelector("#nomeCompeticaoVagas");
const modalidadeCompeticaoVagas = document.querySelector("#modalidadeCompeticaoVagas");
const quantidadeInscritosVagas = document.querySelector("#quantidadeInscritosVagas");
const resumoOcupacaoVagas = document.querySelector("#resumoOcupacaoVagas");
const barraProgressoVagas = document.querySelector("#barraProgressoVagas");
const trilhoProgresso = document.querySelector(".progress-track");
const mensagemVagas = document.querySelector("#mensagemVagas");
const cartaoStatusCompeticao = document.querySelector("#cartaoStatusCompeticao");
const statusVagas = document.querySelector("#statusVagas");
const descricaoStatusCompeticao = document.querySelector("#descricaoStatusCompeticao");
const horarioAtualizacao = document.querySelector("#horarioAtualizacao");
const tabelaInscricoesCompeticao = document.querySelector("#tabelaInscricoesCompeticao");

let competicaoController = new CompeticaoController();

// Recarrega as competições e preserva a seleção quando ela ainda existe.
function carregarCompeticoes(idSelecionado = "") {
    competicaoController = new CompeticaoController();
    const competicoes = competicaoController.listarCompeticoes();
    seletorCompeticaoVagas.replaceChildren(
        new Option("Selecione uma competição", ""),
    );

    competicoes.forEach((competicao) => {
        const opcao = new Option(competicao.nome, String(competicao.id));
        seletorCompeticaoVagas.appendChild(opcao);
    });

    // Preserva a seleção após uma atualização; se ela não existir mais, seleciona a primeira prova.
    if (competicoes.some((competicao) => String(competicao.id) === idSelecionado)) {
        seletorCompeticaoVagas.value = idSelecionado;
    } else if (competicoes.length > 0) {
        seletorCompeticaoVagas.value = String(competicoes[0].id);
    }

    atualizarOcupacao();
}

// Atualiza os indicadores de vagas, status e atletas inscritos da competição selecionada.
function atualizarOcupacao() {
    const idCompeticao = Number(seletorCompeticaoVagas.value);
    const resultado = competicaoController.buscarCompeticaoPorId(idCompeticao);

    if (resultado.tipo === "ERRO") {
        nomeCompeticaoVagas.textContent = "Selecione uma competição";
        modalidadeCompeticaoVagas.textContent = "";
        quantidadeInscritosVagas.textContent = "0 / 0 inscritos";
        resumoOcupacaoVagas.textContent =
            "A ocupação será exibida após selecionar uma competição.";
        barraProgressoVagas.style.width = "0%";
        trilhoProgresso.setAttribute("aria-valuenow", "0");
        mensagemVagas.textContent =
            "Selecione uma competição para acompanhar as vagas.";
        cartaoStatusCompeticao.classList.remove("status-card--danger");
        cartaoStatusCompeticao.classList.add("status-card--ok");
        statusVagas.textContent = "Não selecionada";
        descricaoStatusCompeticao.textContent =
            "Selecione uma competição para consultar seu status.";
        tabelaInscricoesCompeticao.replaceChildren();
        horarioAtualizacao.textContent = new Date().toLocaleTimeString("pt-BR");
    } else {

        const competicao = resultado.competicao;
        const inscritos = competicao.quantidadeAtletasInscritos();
        const limite = competicao.limiteVagas;
        const vagasDisponiveis = Math.max(0, limite - inscritos);
        // Limita a barra a 100% e trata uma competição sem limite definido como lotada.
        const ocupacao = limite > 0
            ? Math.min(100, (inscritos / limite) * 100)
            : 100;
        const vagasEsgotadas = competicao.status === "Vagas Esgotadas";
        const status = vagasEsgotadas ? "Vagas Esgotadas" : "Vagas disponíveis";
        const modalidade = competicao.modalidade === "Urbano"
            ? "Maratona Urbana"
            : competicao.modalidade;

        nomeCompeticaoVagas.textContent = competicao.nome;
        modalidadeCompeticaoVagas.textContent = `${modalidade} • ${competicao.local}`;
        quantidadeInscritosVagas.textContent = `${inscritos} / ${limite} inscritos`;
        resumoOcupacaoVagas.textContent =
            `${ocupacao.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% da capacidade • ` +
            (vagasEsgotadas
                ? "nenhuma vaga disponível"
                : `${vagasDisponiveis} ${vagasDisponiveis === 1 ? "vaga disponível" : "vagas disponíveis"}`);
        barraProgressoVagas.style.width = `${ocupacao}%`;
        trilhoProgresso.setAttribute("aria-valuenow", String(ocupacao));
        mensagemVagas.textContent = vagasEsgotadas
            ? "O limite de inscrições foi atingido."
            : "As inscrições permanecem abertas enquanto houver capacidade disponível.";
        cartaoStatusCompeticao.classList.toggle("status-card--danger", vagasEsgotadas);
        cartaoStatusCompeticao.classList.toggle("status-card--ok", !vagasEsgotadas);
        statusVagas.textContent = status;
        descricaoStatusCompeticao.textContent = vagasEsgotadas
            ? "A prova atingiu o limite máximo de inscrições."
            : `A prova aceita novas inscrições. Restam ${vagasDisponiveis} ` +
              `${vagasDisponiveis === 1 ? "vaga" : "vagas"} para atingir o limite.`;

        const inscritosAtuais = competicao.listarAtletasInscritos();
        tabelaInscricoesCompeticao.replaceChildren();
        if (inscritosAtuais.length === 0) {
            const linha = document.createElement("tr");
            const celula = document.createElement("td");
            celula.colSpan = 2;
            celula.textContent = "Nenhum atleta inscrito nesta competição.";
            linha.appendChild(celula);
            tabelaInscricoesCompeticao.appendChild(linha);
        } else {
            inscritosAtuais.forEach((atleta) => {
                const linha = document.createElement("tr");
                const celulaNome = document.createElement("td");
                const celulaStatus = document.createElement("td");
                const statusInscricao = document.createElement("span");
                celulaNome.textContent = atleta.nome;
                statusInscricao.className = "status status--ok";
                statusInscricao.textContent = "Confirmada";
                celulaStatus.appendChild(statusInscricao);
                linha.append(celulaNome, celulaStatus);
                tabelaInscricoesCompeticao.appendChild(linha);
            });
        }

        horarioAtualizacao.textContent = new Date().toLocaleTimeString("pt-BR");
    }
}

seletorCompeticaoVagas.addEventListener("change", atualizarOcupacao);
// Atualiza a tela quando outra aba altera as competições no armazenamento compartilhado.
window.addEventListener("storage", (evento) => {
    if (evento.key === "competicoes") {
        carregarCompeticoes(seletorCompeticaoVagas.value);
    }
});
// Também recarrega a tela quando esta aplicação dispara uma atualização local.
window.addEventListener("competicoesAtualizadas", () => {
    carregarCompeticoes(seletorCompeticaoVagas.value);
});

carregarCompeticoes();
