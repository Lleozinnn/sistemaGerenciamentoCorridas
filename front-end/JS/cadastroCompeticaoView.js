import { CompeticaoController } from "../../controllers/competicaoController.js";

const campoNomeCompeticao = document.querySelector("#nomeCompeticao");
const campoLocalCompeticao = document.querySelector("#localCompeticao");
const campoDataHorario = document.querySelector("#dataHorarioCompeticao");
const campoDistancia = document.querySelector("#distanciaCompeticao");
const campoLimiteVagas = document.querySelector("#limiteVagasCompeticao");
const campoValorInscricao = document.querySelector("#valorInscricao");
const seletorModalidade = document.querySelector("#modalidade");
const campoAltimetriaAcumulada = document.querySelector("#altimetriaAcumulada");
const campoPercursoUrbano = document.querySelector("#percursoUrbano");
const campoDescricaoTrajeto = document.querySelector("#descricaoTrajeto");
const campoPontoLargada = document.querySelector("#pontoLargada");
const campoPontoChegada = document.querySelector("#pontoChegada");
const campoTipoTerreno = document.querySelector("#tipoTerreno");
const campoNivelDificuldade = document.querySelector("#nivelDificuldade");
const campoQuantidadeCheckpoints = document.querySelector("#quantidadeCheckpoints");
const campoLocalizacaoCheckpoints = document.querySelector("#localizacaoCheckpoints");
const campoTipoProva = document.querySelector("#tipoProva");
const secaoCamposEspecificos = document.querySelector(".specific-fields");
const tituloModalidade = document.querySelector("#tituloModalidade");
const camposUrbanos = document.querySelector("#camposUrbanos");
const camposTrail = document.querySelector("#camposTrailRunning");
const formularioCadastroCompeticao = document.querySelector("main form");
const mensagemFormulario = document.querySelector("#mensagemFormularioCompeticao");
const botaoLimpar = document.querySelector("#botaoLimpar");
const botaoCadastrar = document.querySelector("#botaoCadastrar");

const competicaoController = new CompeticaoController();

// Exibe apenas os campos específicos da modalidade selecionada.
function atualizarCamposModalidade() {
    const modalidade = seletorModalidade.value;
    const mostrarCamposUrbanos = modalidade === "Urbano";
    const mostrarCamposTrail = modalidade === "Trail Running";

    secaoCamposEspecificos.hidden = !mostrarCamposUrbanos && !mostrarCamposTrail;
    camposUrbanos.hidden = !mostrarCamposUrbanos;
    camposTrail.hidden = !mostrarCamposTrail;
    tituloModalidade.textContent = mostrarCamposUrbanos ? "Maratona Urbana" : "Trail Running";

    // Campos ocultos são desativados para que seus atributos required não bloqueiem o formulário.
    camposUrbanos.querySelectorAll("input, textarea, select").forEach(campo => {
        campo.disabled = !mostrarCamposUrbanos;
    });
    camposTrail.querySelectorAll("input, textarea, select").forEach(campo => {
        campo.disabled = !mostrarCamposTrail;
    });
}

seletorModalidade.addEventListener("change", atualizarCamposModalidade);

atualizarCamposModalidade();

// Valida os campos comuns e específicos e retorna os dados prontos para cadastro.
function validarCadastro() {
    const nomeCompeticao = campoNomeCompeticao.value.trim();
    const localCompeticao = campoLocalCompeticao.value.trim();
    const distancia = Number(campoDistancia.value);
    const numeroMaximoVagas = Number(campoLimiteVagas.value);
    const valorInscricao = Number(campoValorInscricao.value);
    const modalidade = seletorModalidade.value;
    const dataHorario = new Date(campoDataHorario.value);
    // Mostra a mensagem de validação e direciona o foco ao campo correspondente.
    function exibirErro(mensagem, campo) {
        mensagemFormulario.textContent = mensagem;
        mensagemFormulario.className = "form-message form-message--error";
        mensagemFormulario.hidden = false;
        campo.focus();
    };
    let opcoesModalidade;

    // Valida primeiro os dados comuns e só monta as opções depois de validar o tipo escolhido.
    if (nomeCompeticao === "") {
        exibirErro("Informe o nome da competição.", campoNomeCompeticao);
    } else if (localCompeticao === "") {
        exibirErro("Informe o local da competição.", campoLocalCompeticao);
    } else if (
        campoDataHorario.value === "" ||
        Number.isNaN(dataHorario.getTime()) ||
        dataHorario <= new Date()
    ) {
        exibirErro(
            "Informe uma data e horário posteriores ao momento atual.",
            campoDataHorario,
        );
    } else if (
        campoDistancia.value === "" ||
        !Number.isFinite(distancia) ||
        distancia <= 0
    ) {
        exibirErro("Informe uma distância maior que zero.", campoDistancia);
    } else if (
        campoLimiteVagas.value === "" ||
        !Number.isInteger(numeroMaximoVagas) ||
        numeroMaximoVagas <= 0
    ) {
        exibirErro(
            "Informe um número inteiro de vagas maior que zero.",
            campoLimiteVagas,
        );
    } else if (
        campoValorInscricao.value === "" ||
        !Number.isFinite(valorInscricao) ||
        valorInscricao < 0
    ) {
        exibirErro(
            "Informe um valor de inscrição igual ou maior que zero.",
            campoValorInscricao,
        );
    } else if (modalidade === "") {
        exibirErro("Selecione uma modalidade.", seletorModalidade);
    } else {
        let opcoesModalidade;

        if (modalidade === "Urbano") {
            const altimetriaAcumulada = Number(campoAltimetriaAcumulada.value);

            if (
                campoAltimetriaAcumulada.value === "" ||
                !Number.isFinite(altimetriaAcumulada) ||
                altimetriaAcumulada < 0
            ) {
                exibirErro(
                    "Informe uma altimetria igual ou maior que zero.",
                    campoAltimetriaAcumulada,
                );
            } else if (campoPercursoUrbano.value.trim() === "") {
                exibirErro("Informe o percurso urbano.", campoPercursoUrbano);
            } else if (campoDescricaoTrajeto.value.trim() === "") {
                exibirErro(
                    "Informe a descrição detalhada do trajeto.",
                    campoDescricaoTrajeto,
                );
            } else if (campoPontoLargada.value.trim() === "") {
                exibirErro("Informe o ponto de largada.", campoPontoLargada);
            } else if (campoPontoChegada.value.trim() === "") {
                exibirErro("Informe a linha de chegada.", campoPontoChegada);
            } else {
                opcoesModalidade = {
                    altimetria: altimetriaAcumulada,
                    percursoUrbano: campoPercursoUrbano.value.trim(),
                    descricaoTrajeto: campoDescricaoTrajeto.value.trim(),
                    pontosLargadaChegada:
                        `Largada: ${campoPontoLargada.value.trim()}; ` +
                        `Chegada: ${campoPontoChegada.value.trim()}`,
                };
            }
        } else if (modalidade === "Trail Running") {
            if (campoTipoTerreno.value.trim() === "") {
                exibirErro("Informe o tipo de terreno.", campoTipoTerreno);
            } else if (campoNivelDificuldade.value.trim() === "") {
                exibirErro("Informe o nível de dificuldade.", campoNivelDificuldade);
            } else {
                const quantidadeCheckpoints =
                    Number(campoQuantidadeCheckpoints.value);

                if (
                    campoQuantidadeCheckpoints.value === "" ||
                    !Number.isInteger(quantidadeCheckpoints) ||
                    quantidadeCheckpoints <= 0
                ) {
                    exibirErro(
                        "Informe uma quantidade inteira de checkpoints maior que zero.",
                        campoQuantidadeCheckpoints,
                    );
                } else if (campoLocalizacaoCheckpoints.value.trim() === "") {
                    exibirErro(
                        "Informe a localização dos checkpoints.",
                        campoLocalizacaoCheckpoints,
                    );
                } else if (campoTipoProva.value.trim() === "") {
                    exibirErro("Informe o tipo de prova.", campoTipoProva);
                } else {
                    opcoesModalidade = {
                        tipoTerreno: campoTipoTerreno.value.trim(),
                        nivelDificuldade: campoNivelDificuldade.value.trim(),
                        quantidadeCheckpoints,
                        localizacaoCheckpoints:
                            campoLocalizacaoCheckpoints.value.trim(),
                        tipoProva: campoTipoProva.value.trim(),
                    };
                }
            }
        } else {
            exibirErro("Selecione uma modalidade válida.", seletorModalidade);
        }

        if (opcoesModalidade) {
            return {
                nomeCompeticao,
                localCompeticao,
                dataHorario: campoDataHorario.value,
                distancia,
                numeroMaximoVagas,
                valorInscricao,
                modalidade,
                opcoesModalidade,
            };
        }
    }

    return null;
}

// Cria a competição com os dados validados e atualiza o resultado na tela.
function cadastrar() {
    const dadosCompeticao = validarCadastro();

    if (dadosCompeticao) {
        let resultado, opcoesModalidade;
        opcoesModalidade = dadosCompeticao.opcoesModalidade;
        if (dadosCompeticao.modalidade == "Trail Running") {
            resultado = competicaoController.cadastrarTrailRunning(
                dadosCompeticao.nomeCompeticao,
                dadosCompeticao.localCompeticao,
                dadosCompeticao.dataHorario,
                dadosCompeticao.distancia,
                dadosCompeticao.numeroMaximoVagas,
                dadosCompeticao.valorInscricao,
                opcoesModalidade.tipoTerreno,
                opcoesModalidade.nivelDificuldade,
                opcoesModalidade.quantidadeCheckpoints,
                opcoesModalidade.localizacaoCheckpoints,
                opcoesModalidade.tipoProva
            );
        }
        else {
            resultado = competicaoController.cadastrarUrbana(
                dadosCompeticao.nomeCompeticao,
                dadosCompeticao.localCompeticao,
                dadosCompeticao.dataHorario,
                dadosCompeticao.distancia,
                dadosCompeticao.numeroMaximoVagas,
                dadosCompeticao.valorInscricao,
                opcoesModalidade.altimetria,
                opcoesModalidade.percursoUrbano,
                opcoesModalidade.descricaoTrajeto,
                opcoesModalidade.pontosLargadaChegada
            );
        }

        mensagemFormulario.textContent = resultado.mensagem;
        mensagemFormulario.className =
            resultado.tipo === "SUCESSO"
                ? "form-message form-message--success"
                : "form-message form-message--error";
        mensagemFormulario.hidden = false;

        if (resultado.tipo === "SUCESSO") {
            formularioCadastroCompeticao.reset();
            atualizarCamposModalidade();
        }
    }
}

botaoCadastrar.addEventListener("click", cadastrar);

// Limpa o formulário e remove mensagens de validação ao solicitar a limpeza.
botaoLimpar.addEventListener("click", () => {
    formularioCadastroCompeticao.reset();
    atualizarCamposModalidade();
    mensagemFormulario.textContent = "";
    mensagemFormulario.hidden = true;
});