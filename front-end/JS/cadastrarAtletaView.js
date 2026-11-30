import  { AtletaController } from "../../controllers/atletaController.js";
import { CompeticaoController } from "../../controllers/competicaoController.js";

const atletaController = new AtletaController();
const formCadastroAtleta = document.querySelector("#formularioCadastroAtleta");
const campoNome = document.querySelector("#nomeAtleta");
const campoCpf = document.querySelector("#cpfAtleta");
const campoNacionalidade = document.querySelector("#nacionalidadeAtleta");
const opcoesModalidadeAtleta = document.querySelectorAll('input[name="modalidade"]');
const campoDataNascimento = document.querySelector("#dataNascimentoAtleta");
const botaoCadastrar = document.querySelector("#botaoCadastrar");
const mensagemAtleta = document.querySelector("#mensagemAtleta");
const tituloMensagemAtleta = document.querySelector("#mensagemAtletaTitulo");
const textoMensagemAtleta = document.querySelector("#mensagemAtletaTexto");

// Exibe uma mensagem de retorno no formulário de cadastro ou edição.
const exibirMensagem = (tipo, titulo, texto) => {
    mensagemAtleta.hidden = false;
    mensagemAtleta.className =
        `athlete-registration-message field--wide athlete-registration-message--${tipo}`;
    tituloMensagemAtleta.textContent = titulo;
    textoMensagemAtleta.textContent = texto;
};

if (formCadastroAtleta) {
    // Valida os campos e envia os dados do formulário para o controller.
    formCadastroAtleta.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const nome = campoNome.value.trim();
        const cpf = campoCpf.value.trim();
        const nacionalidade = campoNacionalidade.value.trim();
        const modalidade = Array.from(opcoesModalidadeAtleta).find(radio => radio.checked)?.value;
        const nascimento = campoDataNascimento.value;

        if (!nome) {
            exibirMensagem("error", "Nome obrigatório", "Informe o nome completo do atleta.");
            campoNome.focus();
        } else if (!cpf) {
            exibirMensagem("error", "CPF obrigatório", "Informe o CPF do atleta.");
            campoCpf.focus();
        } else if (!nascimento) {
            exibirMensagem("error", "Data de nascimento obrigatória", "Informe a data de nascimento do atleta.");
            campoDataNascimento.focus();
        } else if (!nacionalidade) {
            exibirMensagem("error", "Nacionalidade obrigatória", "Informe a nacionalidade do atleta.");
            campoNacionalidade.focus();
        } else if (!modalidade) {
            exibirMensagem("error", "Modalidade obrigatória", "Selecione Urbano ou Trail Running.");
        } else {
            const resultado = atletaController.cadastrarAtleta(
                nome,
                cpf,
                nascimento,
                nacionalidade,
                modalidade
            );

            if (resultado.tipo === "SUCESSO") {
                exibirMensagem("success", "Cadastro realizado", resultado.mensagem);
                formCadastroAtleta.reset();
            } else {
                exibirMensagem("error", "Cadastro não realizado", resultado.mensagem);
                campoCpf.focus();
            }
        }
    });
}

const formularioFiltroAtletas = document.querySelector("#formularioFiltroAtletas");
const formularioEdicaoAtleta = document.querySelector("#formularioEdicaoAtleta");

if (formularioEdicaoAtleta) {

    const campoCpfEdicao = document.querySelector("#cpfAtletaEdicao");
    const campoNomeEdicao = document.querySelector("#nomeAtletaEdicao");
    const campoNacionalidadeEdicao = document.querySelector("#nacionalidadeAtletaEdicao");
    const botaoSalvarEdicao = document.querySelector("#botaoSalvarEdicao");
    const cpf = new URLSearchParams(window.location.search).get("cpf");
    const resultadoConsulta = cpf
        ? atletaController.consultarAtleta(cpf)
        : { tipo: "ERRO", mensagem: "CPF do atleta não informado." };

    if (resultadoConsulta.tipo === "SUCESSO") {
        campoCpfEdicao.value = resultadoConsulta.atleta.cpf;
        campoNomeEdicao.value = resultadoConsulta.atleta.nome;
        campoNacionalidadeEdicao.value = resultadoConsulta.atleta.nacionalidade;
    } else {
        exibirMensagem("error", "Não foi possível carregar o atleta", resultadoConsulta.mensagem);
        botaoSalvarEdicao.disabled = true;
    }

    // Valida os campos de edição e envia as alterações do atleta ao controller.
    formularioEdicaoAtleta.addEventListener("submit", (evento) => {
        evento.preventDefault();

        const nome = campoNomeEdicao.value.trim();
        const nacionalidade = campoNacionalidadeEdicao.value.trim();

        if (!nome) {
            exibirMensagem("error", "Nome obrigatório", "Informe o nome completo do atleta.");
            campoNomeEdicao.focus();
        } else if (!nacionalidade) {
            exibirMensagem("error", "Nacionalidade obrigatória", "Informe a nacionalidade do atleta.");
            campoNacionalidadeEdicao.focus();
        } else {
            const resultado = atletaController.editarAtleta(cpf, nome, nacionalidade);

            if (resultado.tipo === "SUCESSO") {
                exibirMensagem("success", "Edição realizada", resultado.mensagem);
                campoNomeEdicao.value = resultado.atleta.nome;
                campoNacionalidadeEdicao.value = resultado.atleta.nacionalidade;
            } else {
                exibirMensagem("error", "Edição não realizada", resultado.mensagem);
            }
        }
    });
}

if (formularioFiltroAtletas) {

    const competicaoController = new CompeticaoController();
    const inscricoesAtivasPorCpf = new Map();

    // Conta as inscrições por CPF para exibir o total de provas de cada atleta.
    competicaoController.listarCompeticoes().forEach((competicao) => {
        const inscricoes = competicaoController.listarInscricoesCompeticao(competicao.id);

        inscricoes.forEach((inscricao) => {
            const quantidadeAtual = inscricoesAtivasPorCpf.get(inscricao.cpf) || 0;
            inscricoesAtivasPorCpf.set(inscricao.cpf, quantidadeAtual + 1);
        });
    });

    const campoPesquisaAtleta = document.querySelector("#pesquisaAtleta");
    const seletorModalidadeAtleta = document.querySelector("#modalidadeAtletaFiltro");
    const corpoTabelaAtletas = document.querySelector("#corpoTabelaAtletas");
    const legendaListaAtletas = document.querySelector("#legendaListaAtletas");
    const legendaFiltroAtletas = document.querySelector("#legendaFiltroAtletas");
    const resumoTabelaAtletas = document.querySelector("#resumoTabelaAtletas");
    const detalhesAtleta = document.querySelector("#detalhesAtleta");
    const nomeDetalhesAtleta = document.querySelector("#nomeDetalhesAtleta");
    const informacoesDetalhesAtleta = document.querySelector("#informacoesDetalhesAtleta");

    // Permite localizar o mesmo CPF com ou sem pontuação.
    const removerFormatacaoCpf = (cpf) => cpf.replace(/\D/g, "");

    // Localiza um atleta comparando CPFs sem pontuação.
    const encontrarPorCpf = (cpf) => {
        const cpfPesquisado = removerFormatacaoCpf(cpf);

        return atletaController.listarAtletas().find(
            (atleta) => removerFormatacaoCpf(atleta.cpf) === cpfPesquisado
        );
    };

    // Atualiza as linhas da tabela e seus indicadores de quantidade.
    const renderizarAtletas = (atletas) => {
        corpoTabelaAtletas.innerHTML = "";

        if (atletas.length === 0) {
            corpoTabelaAtletas.innerHTML =
                '<tr><td colspan="5">Nenhum atleta encontrado</td></tr>';
        } else {
            atletas.forEach((atleta) => {
                const linha = document.createElement("tr");
                linha.innerHTML = `
                    <td>${atleta.nome}</td>
                    <td>#${atleta.id}</td>
                    <td>${atleta.modalidade}</td>
                    <td>${inscricoesAtivasPorCpf.get(atleta.cpf) || 0}</td>
                    <td>
                        <a class="button button--small button--secondary"
                           href="editarAtleta.html?cpf=${encodeURIComponent(atleta.cpf)}">Editar</a>
                        <button class="button button--small button--secondary"
                                type="button" data-excluir-atleta>Excluir</button>
                        <a class="button button--small button--secondary"
                           href="inscricoesAtivas.html?cpf=${encodeURIComponent(atleta.cpf)}">Ver inscrições</a>
                    </td>
                `;
                linha.querySelector("[data-excluir-atleta]").dataset.cpf = atleta.cpf;
                corpoTabelaAtletas.appendChild(linha);
            });
        }

        legendaListaAtletas.textContent =
            `${atletas.length} ${atletas.length === 1 ? "atleta encontrado" : "atletas encontrados"}`;
        resumoTabelaAtletas.textContent =
            `${atletas.length} ${atletas.length === 1 ? "atleta listado" : "atletas listados"}`;
    };

    // O listener no tbody também atende aos botões criados novamente ao renderizar a tabela.
    corpoTabelaAtletas.addEventListener("click", (evento) => {
        const botao = evento.target.closest("[data-excluir-atleta]");

        if (botao && window.confirm("Tem certeza de que deseja excluir este atleta?")) {
            const cpf = botao.dataset.cpf;
            const resultado = atletaController.excluirAtleta(cpf);

            if (resultado.tipo === "SUCESSO") {
                window.alert(resultado.mensagem);
                formularioFiltroAtletas.dispatchEvent(new Event("submit", { cancelable: true }));
            } else {
                window.alert(resultado.mensagem);
            }
        }
    });

    // Aplica o filtro por CPF ou modalidade e atualiza os detalhes exibidos.
    formularioFiltroAtletas.addEventListener("submit", (evento) => {
        evento.preventDefault();

        const cpf = campoPesquisaAtleta.value.trim();
        const modalidade = seletorModalidadeAtleta.value;
        detalhesAtleta.hidden = true;

        if (cpf) {
            const atleta = encontrarPorCpf(cpf);

            if (!atleta) {
                legendaFiltroAtletas.textContent = "CPF não encontrado";
                renderizarAtletas([]);
            } else {
                const resultado = atletaController.consultarAtleta(atleta.cpf);

                if (resultado.tipo === "SUCESSO") {
                    const dados = resultado.atleta;
                    legendaFiltroAtletas.textContent = `Atleta encontrado pelo CPF ${cpf}`;
                    renderizarAtletas([atleta]);
                    detalhesAtleta.hidden = false;
                    nomeDetalhesAtleta.textContent = dados.nome;
                    informacoesDetalhesAtleta.textContent =
                        `CPF: ${dados.cpf} | Data de nascimento: ${dados.dtNascimento} | Idade: ${dados.idade} | Nacionalidade: ${dados.nacionalidade} | Modalidade: ${dados.modalidade}`;
                }
            }
        } else if (modalidade) {
            const resultado = atletaController.listarAtletasPorModalidade(modalidade);

            if (resultado.tipo === "SUCESSO") {
                legendaFiltroAtletas.textContent = `Filtro aplicado: ${modalidade}`;
                renderizarAtletas(resultado.atletas);
            } else {
                legendaFiltroAtletas.textContent = resultado.mensagem;
                renderizarAtletas([]);
            }
        } else {
            legendaFiltroAtletas.textContent = "Nenhum filtro aplicado";
            renderizarAtletas(atletaController.listarAtletas());
        }
    });

    renderizarAtletas(atletaController.listarAtletas());
}


