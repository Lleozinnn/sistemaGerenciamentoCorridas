import { CompeticaoController } from "../../controllers/competicaoController.js";

const competicaoController = new CompeticaoController();
const tabelaCompeticoes = document.querySelector("#tabelaCompeticoes");
const legendaCompeticoes = document.querySelector("#legendaCompeticoes");
const resumoCompeticoes = document.querySelector("#rodapeCompeticoes");
const formularioFiltro = document.querySelector("#formularioFiltroCompeticoes");
const campoPesquisa = document.querySelector("#pesquisaCompeticao");
const seletorModalidade = document.querySelector("#modalidadeCompeticao");
const legendaFiltro = document.querySelector("#legendaFiltroCompeticoes");
const competicoes = competicaoController.listarCompeticoes();

// Cria uma lista semântica de rótulos e valores para os detalhes da competição.
function criarListaDetalhes(detalhes) {
    const lista = document.createElement("dl");
    lista.className = "competition-detail-list";

    detalhes.forEach(([rotulo, valor]) => {
        const linha = document.createElement("div");
        const titulo = document.createElement("dt");
        const descricao = document.createElement("dd");

        titulo.textContent = rotulo;
        descricao.textContent =
            valor === undefined || valor === null || valor === ""
                ? "Não informado"
                : String(valor);
        linha.appendChild(titulo);
        linha.appendChild(descricao);
        lista.appendChild(linha);
    });

    return lista;
}

// Converte a data da competição para o formato local de exibição.
function formatarDataHorario(dataHorario) {
    const data = new Date(dataHorario);
    if (Number.isNaN(data.getTime())) {
        return dataHorario || "Não informado";
    }

    return new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(data);
}

// Seleciona os campos adicionais de acordo com a modalidade da competição.
function obterDetalhesModalidade(competicao) {
    if (competicao.modalidade === "Urbano") {
        const altimetria =
            competicao.altimetria === undefined ||
            competicao.altimetria === null ||
            competicao.altimetria === ""
                ? undefined
                : `${competicao.altimetria} m`;

        return [
            ["Altimetria acumulada", altimetria],
            ["Percurso urbano", competicao.percursoUrbano],
            ["Descrição do trajeto", competicao.descricaoTrajeto],
            ["Largada e chegada", competicao.pontosLargadaChegada],
        ];
    }

    return [
        ["Tipo de terreno", competicao.tipoTerreno],
        ["Nível de dificuldade", competicao.nivelDificuldade],
        ["Quantidade de checkpoints", competicao.quantidadeCheckpoints],
        ["Localização dos checkpoints", competicao.localizacaoCheckpoints],
        ["Tipo de prova", competicao.tipoProva],
    ];
}

// Monta uma célula de tabela com um valor principal e detalhes complementares.
function criarCelulaDetalhada(dadosPrincipais, detalhes) {
    const celula = document.createElement("td");
    const valorPrincipal = document.createElement("strong");

    valorPrincipal.textContent = dadosPrincipais;
    celula.appendChild(valorPrincipal);
    celula.appendChild(criarListaDetalhes(detalhes));
    return celula;
}

// Renderiza as competições filtradas e atualiza os totais e mensagens da tabela.
function renderizarCompeticoes(competicoesExibidas) {
    tabelaCompeticoes.innerHTML = "";

    if (competicoesExibidas.length === 0) {
        const linha = document.createElement("tr");
        const celula = document.createElement("td");
        celula.colSpan = 5;
        celula.textContent =
            competicoes.length === 0
                ? "Nenhuma competição cadastrada."
                : "Nenhuma competição corresponde aos filtros.";
        linha.appendChild(celula);
        tabelaCompeticoes.appendChild(linha);
    } else {
        competicoesExibidas.forEach((competicao) => {
            const linha = document.createElement("tr");
            const inscricoes = competicaoController.listarInscricoesCompeticao(
                competicao.id,
            );
            const valorInscricao = new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
            }).format(competicao.valorInscricao);
            const modalidadeExibida =
                competicao.modalidade === "Urbano"
                    ? "Maratona Urbana"
                    : competicao.modalidade;

            linha.appendChild(
                criarCelulaDetalhada(competicao.nome, [
                    ["Identificação", competicao.id],
                    ["Local / endereço", competicao.local],
                    ["Data e horário", formatarDataHorario(competicao.dataHorario)],
                    ["Distância", `${competicao.distanciaKm} km`],
                    ["Valor da inscrição", valorInscricao],
                ]),
            );
            linha.appendChild(
                criarCelulaDetalhada(
                    modalidadeExibida,
                    obterDetalhesModalidade(competicao),
                ),
            );

            const celulaInscricoes = criarCelulaDetalhada(
                `${competicao.qtdInscritos} / ${competicao.limiteVagas}`,
                [
                    ["Vagas disponíveis", competicao.vagasDisponiveis],
                    ["Atletas inscritos", inscricoes.length],
                ],
            );
            linha.appendChild(celulaInscricoes);

            const celulaStatus = document.createElement("td");
            const status = document.createElement("span");
            status.className =
                competicao.statusProva === "Aberta"
                    ? "status status--ok"
                    : "status status--danger";
            status.textContent = competicao.statusProva;
            celulaStatus.appendChild(status);
            linha.appendChild(celulaStatus);

            const celulaAcoes = document.createElement("td");
            const linkEditar = document.createElement("a");
            linkEditar.className = "button button--small button--secondary";
            linkEditar.href =
                `editarCompeticao.html?id=${encodeURIComponent(competicao.id)}`;
            linkEditar.textContent = "Editar";
            celulaAcoes.appendChild(linkEditar);
            linha.appendChild(celulaAcoes);

            tabelaCompeticoes.appendChild(linha);
        });
    }

    if (competicoes.length === 0) {
        legendaCompeticoes.textContent = "Nenhuma competição cadastrada.";
        resumoCompeticoes.textContent = "Nenhuma competição para exibir.";
    } else {
        legendaCompeticoes.textContent =
            `${competicoesExibidas.length} ${competicoesExibidas.length === 1 ? "competição encontrada" : "competições encontradas"}`;
        resumoCompeticoes.textContent = competicoesExibidas.length === competicoes.length
            ? `Exibindo todas as ${competicoes.length} competições`
            : `Exibindo ${competicoesExibidas.length} de ${competicoes.length} competições`;
    }
}

// Normaliza o texto removendo acentos e diferenças entre maiúsculas e minúsculas.
function normalizarTexto(texto) {
    // Remove acentos para que a busca encontre nomes mesmo com grafia simplificada.
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

// Filtra as competições pelo nome e pela modalidade selecionada.
function filtrarCompeticoes() {
    const nomePesquisado = normalizarTexto(campoPesquisa.value.trim());
    const modalidadeSelecionada = seletorModalidade.value;
    const competicoesFiltradas = competicoes.filter((competicao) => {
        const nomeCorresponde = normalizarTexto(competicao.nome).includes(
            nomePesquisado,
        );
        const modalidadeCorresponde =
            !modalidadeSelecionada ||
            competicao.modalidade === modalidadeSelecionada;

        return nomeCorresponde && modalidadeCorresponde;
    });
    const filtrosAplicados = [];

    if (campoPesquisa.value.trim()) {
        filtrosAplicados.push(`nome "${campoPesquisa.value.trim()}"`);
    }
    if (modalidadeSelecionada) {
        filtrosAplicados.push(
            `modalidade ${modalidadeSelecionada === "Urbano" ? "Maratona Urbana" : modalidadeSelecionada}`,
        );
    }

    legendaFiltro.textContent = filtrosAplicados.length > 0
        ? `Filtro aplicado: ${filtrosAplicados.join(" • ")}`
        : "Nenhum filtro aplicado";
    renderizarCompeticoes(competicoesFiltradas);
}

// Impede o envio tradicional do formulário e aplica os filtros na página.
formularioFiltro.addEventListener("submit", (evento) => {
    evento.preventDefault();
    filtrarCompeticoes();
});

renderizarCompeticoes(competicoes);
