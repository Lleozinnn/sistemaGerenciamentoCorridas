import { Atleta } from "../model/Atleta.js";
import { AtletaController } from "./atletaController.js";
import { ErroValidacaoInscricao } from "../model/Competicao.js";
import { TrailRunning } from "../model/TrailRunning.js";
import { Urbano } from "../model/Urbano.js";
export class CompeticaoController {
    #competicoes = [];
    #modalidadesAceitas = ["Urbano", "Trail Running"];
    #atletaController = new AtletaController();

    // Inicializa as competições a partir dos dados persistidos.
    constructor() {
        this.#carregarDados();
    }

    // Inscreve um atleta se ambos existirem e a competição ainda aceitar inscrições.
    inscreverAtleta(idCompeticao, cpfAtleta) {
        const atleta = this.#atletaController.buscarCpf(cpfAtleta);
        const competicao = this.#competicoes.find(
            (competicao) => competicao.id == idCompeticao,
        );
        if (atleta !== undefined && competicao !== undefined) {
            if (atleta.modalidade !== competicao.modalidade) {
                return {
                    tipo: "ERRO",
                    mensagem: "O atleta não treina a modalidade desta competição.",
                };
            }
            if (String(competicao.status).trim().toLowerCase() !== "aberta") {
                return {
                    tipo: "ERRO",
                    mensagem: "As inscrições desta competição estão encerradas.",
                };
            }
            if (competicao.vagasDisponiveis() == 0) {
                return {
                    tipo: "ERRO",
                    mensagem: "Essa competição não tem mais vagas",
                };
            }
            else if (competicao.inscreverAtleta(atleta)) {
                this.#salvarDados();
                return {
                    tipo: "SUCESSO",
                    mensagem: "Inscrição realizada com sucesso.",
                };
            }
            else {
                return {
                    tipo: "ERRO",
                    mensagem: "Houve erro ao realizar a inscrição",
                };
            }
        }
        return {
            tipo: "ERRO",
            mensagem: "Competição ou atleta não encontrado",
        };
    }
    // Cria uma competição da modalidade escolhida e salva seus dados.
    cadastrarCompeticao(
        nome,
        local,
        dataHorario,
        distanciaKm,
        limiteVagas,
        valorInscricao,
        modalidade,
        opcoesModalidade,
        id,
    ) {
        // As opções variam de acordo com a modalidade de competição escolhida.
        if (this.#modalidadesAceitas.includes(modalidade)) {
            let competicao;
            const idCompeticao = id ?? this.#proximoIdCompeticao();
            // Cada subclasse recebe somente as opções específicas da modalidade escolhida.
            switch (modalidade) {
                case "Trail Running":
                    competicao = new TrailRunning(
                        nome,
                        local,
                        dataHorario,
                        distanciaKm,
                        valorInscricao,
                        limiteVagas,
                        opcoesModalidade.tipoTerreno,
                        opcoesModalidade.nivelDificuldade,
                        opcoesModalidade.quantidadeCheckpoints,
                        opcoesModalidade.localizacaoCheckpoints,
                        opcoesModalidade.tipoProva,
                        idCompeticao,
                    );
                    break;
                case "Urbano":
                    competicao = new Urbano(
                        nome,
                        local,
                        dataHorario,
                        distanciaKm,
                        valorInscricao,
                        limiteVagas,
                        opcoesModalidade.altimetria,
                        opcoesModalidade.percursoUrbano,
                        opcoesModalidade.descricaoTrajeto,
                        opcoesModalidade.pontosLargadaChegada,
                        idCompeticao,
                    );
                    break;
            }
            this.#competicoes.push(competicao);
            const ultimoIdSalvo = Number(
                localStorage.getItem("ultimoIdCompeticao") || 0,
            );
            localStorage.setItem(
                "ultimoIdCompeticao",
                String(Math.max(ultimoIdSalvo, competicao.id)),
            );
            this.#salvarDados();
            return {
                tipo: "SUCESSO",
                mensagem: `${nome} foi criado com sucesso e está ativo.`,
            };
        } else {
            return {
                tipo: "ERRO",
                mensagem: "Houve um erro interno ao criar a competição",
            };
        }
    }
    // Valida e atualiza o status da competição.
    atualizarStatusCompeticao(competicao, status) {
        const resultadoBusca = this.buscarCompeticaoPorId(competicao.id);
        if (resultadoBusca.tipo === "ERRO") {
            return resultadoBusca;
        }
        if (typeof status !== "string" || status.trim() === "") {
            return {
                tipo: "ERRO",
                mensagem: "Informe um status válido para a competição.",
            };
        }

        resultadoBusca.competicao.status = status.trim();
        this.#salvarDados();
        return {
            tipo: "SUCESSO",
            mensagem: "Status da competição atualizado com sucesso.",
        };
    }
    // Retorna os dados básicos dos atletas inscritos na competição.
    listarInscricoesCompeticao(idCompeticao) {
        const resultadoBusca = this.buscarCompeticaoPorId(idCompeticao);

        if (resultadoBusca.tipo !== "SUCESSO") {
            return [];
        }

        return resultadoBusca.competicao.listarAtletasInscritos().map((atleta) => ({
            nome: atleta.nome,
            cpf: atleta.cpf,
            dtNascimento: atleta.dtNascimento,
        }));
    }
    // Consulta a quantidade de vagas ainda disponíveis na competição.
    vagasDisponiveis(idCompeticao) {
        let resultadoBusca = this.buscarCompeticaoPorId(idCompeticao);
        if (resultadoBusca.tipo == "SUCESSO") {
            return {
                tipo: "SUCESSO",
                mensagem: "Vagas disponíveis.",
                vagas: resultadoBusca.competicao.vagasDisponiveis(),
            };
        } else {
            return {
                tipo: "ERRO",
                mensagem: "Vagas esgotadas.",
            };
        }
    }

    // Localiza uma competição pelo identificador e informa o resultado da busca.
    buscarCompeticaoPorId(idCompeticao) {
        let competicao = this.#competicoes.find(
            (competicao) => competicao.id == idCompeticao,
        );
        if (competicao != undefined) {
            return {
                tipo: "SUCESSO",
                mensagem: "Competição encontrada.",
                competicao,
            };
        } else {
            return {
                tipo: "ERRO",
                mensagem: "Competição não encontrada.",
            };
        }
    }
    // Atualiza os dados gerais e o status de uma competição existente.
    editarCompeticao(
        idCompeticao,
        nome,
        local,
        dataHorario,
        distanciaKm,
        limiteVagas,
        valorInscricao,
        status,
    ) {
        const resultadoBusca = this.buscarCompeticaoPorId(idCompeticao);
        if (resultadoBusca.tipo === "ERRO") {
            return resultadoBusca;
        }
        if (typeof status !== "string" || status.trim() === "") {
            return {
                tipo: "ERRO",
                mensagem: "Informe um status válido para a competição.",
            };
        }

        const competicao = resultadoBusca.competicao;
        competicao.nome = nome;
        competicao.local = local;
        competicao.dataHorario = dataHorario;
        competicao.distanciaKm = distanciaKm;
        competicao.limiteVagas = limiteVagas;
        competicao.valorInscricao = valorInscricao;
        competicao.status = status.trim();
        this.#salvarDados();

        return {
            tipo: "SUCESSO",
            mensagem: "Competição editada com sucesso.",
            competicao,
        };
    }
    // Exclui uma competição pelo identificador e persiste a lista atualizada.
    excluirCompeticao(idCompeticao) {
        const indiceCompeticao = this.#competicoes.findIndex(
            (competicao) => competicao.id == idCompeticao,
        );
        if (indiceCompeticao === -1) {
            return {
                tipo: "ERRO",
                mensagem: "Competição não encontrada.",
            };
        }

        this.#competicoes.splice(indiceCompeticao, 1);
        this.#salvarDados();
        return {
            tipo: "SUCESSO",
            mensagem: "Competição excluída com sucesso.",
        };
    }
    // Retorna um resumo das competições para exibição nas telas.
    listarCompeticoes() {
        return this.#competicoes.map((competicao) => ({
            id: competicao.id,
            nome: competicao.nome,
            local: competicao.local,
            dataHorario: competicao.dataHorario,
            distanciaKm: competicao.distanciaKm,
            limiteVagas: competicao.limiteVagas,
            vagasDisponiveis: competicao.vagasDisponiveis(),
            valorInscricao: competicao.valorInscricao,
            modalidade: competicao.modalidade,
            opMod: competicao.opMod,
            qtdInscritos: competicao.quantidadeAtletasInscritos(),
            statusProva: competicao.status,
        }));
    }

    // Recupera competições salvas, restaura inscrições e converte dados antigos.
    #carregarDados() {
        const competicoes = JSON.parse(
            localStorage.getItem("competicoes") || "[]",
        );
        this.#competicoes = [];
        competicoes.forEach((competicao) => {
            const opcoesModalidade = { ...competicao.opMod };
            if (
                competicao.modalidade === "Trail Running" &&
                opcoesModalidade.nivelDificuldade === undefined
            ) {
                // Registros antigos armazenavam o nível com a chave "nivel".
                opcoesModalidade.nivelDificuldade = opcoesModalidade.nivel;
            }

            this.cadastrarCompeticao(
                competicao.nome,
                competicao.local,
                competicao.dataHorario,
                competicao.distanciaKm,
                competicao.limiteVagas,
                competicao.valorInscricao,
                competicao.modalidade,
                opcoesModalidade,
                competicao.id,
            );

            const competicaoCarregada = this.#competicoes.find(
                (item) => item.id == competicao.id,
            );
            const inscritosSalvos = Array.isArray(competicao.inscritos)
                ? competicao.inscritos
                : [];

            // Inscrições antigas podem conter apenas o CPF; as atuais guardam o atleta completo.
            inscritosSalvos.forEach((inscrito) => {
                const dadosAtleta =
                    typeof inscrito === "object" && inscrito !== null
                        ? inscrito
                        : null;
                const cpfAtleta = dadosAtleta ? dadosAtleta.cpf : inscrito;
                let atletaInscrito = this.#atletaController.buscarCpf(cpfAtleta);

                if (!atletaInscrito && dadosAtleta && dadosAtleta.cpf) {
                    atletaInscrito = new Atleta(
                        dadosAtleta.nome,
                        dadosAtleta.cpf,
                        dadosAtleta.dtNascimento,
                        dadosAtleta.nacionalidade,
                        dadosAtleta.modalidade,
                    );
                }

                if (competicaoCarregada && atletaInscrito) {
                    competicaoCarregada.inscreverAtleta(atletaInscrito);
                }
            });

            if (
                competicaoCarregada &&
                typeof competicao.status === "string" &&
                competicao.status.trim() !== ""
            ) {
                competicaoCarregada.status = competicao.status.trim();
            }
        });
        this.#salvarDados();
    }
    // Gera um identificador acima dos valores já salvos ou presentes em memória.
    #proximoIdCompeticao() {
        const ultimoIdSalvo = Number(
            localStorage.getItem("ultimoIdCompeticao") || 0,
        );
        // Considera armazenamento e memória para evitar reutilizar um ID já existente.
        const maiorIdEmMemoria = this.#competicoes.reduce(
            (maiorId, competicao) => Math.max(maiorId, competicao.id),
            0,
        );
        return Math.max(ultimoIdSalvo, maiorIdEmMemoria) + 1;
    }

    // Localiza o atleta e lança erro de validação se ele não estiver cadastrado.
    #validarCadastroAtleta(cpfAtleta) {
        const atleta = this.#atletaController.buscarCpf(cpfAtleta);
        if (atleta === undefined) {
            throw new ErroValidacaoInscricao(
                "O atleta não possui cadastro no sistema.",
                "cadastro",
            );
        }
        return atleta;
    }

    // Localiza a competição e lança erro de validação se ela não existir.
    #buscarCompeticaoParaInscricao(idCompeticao) {
        const competicao = this.#competicoes.find(
            (competicao) => competicao.id == idCompeticao,
        );
        if (competicao === undefined) {
            throw new ErroValidacaoInscricao(
                "A competição selecionada não foi encontrada.",
                "competicao",
            );
        }
        return competicao;
    }

    // Converte as instâncias de competição em dados serializáveis e os persiste.
    #salvarDados() {
        let competicoes = this.#competicoes.map((competicao) => {
            let objetoCompeticao = {
                id: competicao.id,
                nome: competicao.nome,
                local: competicao.local,
                dataHorario: competicao.dataHorario,
                distanciaKm: competicao.distanciaKm,
                valorInscricao: competicao.valorInscricao,
                limiteVagas: competicao.limiteVagas,
                status: competicao.status,
                inscritos: competicao.listarAtletasInscritos().map((atleta) => ({
                    nome: atleta.nome,
                    cpf: atleta.cpf,
                    dtNascimento: atleta.dtNascimento,
                    nacionalidade: atleta.nacionalidade,
                    modalidade: atleta.modalidade,
                })),
            };
            objetoCompeticao.opMod = {};
            // Mantém no armazenamento as opções próprias de cada tipo de competição.
            if (competicao instanceof Urbano) {
                objetoCompeticao.modalidade = "Urbano";
                objetoCompeticao.opMod.altimetria = competicao.altimetriaAcumulada;
                objetoCompeticao.opMod.percursoUrbano = competicao.percursoUrbano;
                objetoCompeticao.opMod.descricaoTrajeto = competicao.descricaoTrajeto;
                objetoCompeticao.opMod.pontosLargadaChegada = competicao.pontosLargadaChegada;
            } else {
                objetoCompeticao.modalidade = "Trail Running";
                objetoCompeticao.opMod.tipoTerreno = competicao.tipoTerreno;
                objetoCompeticao.opMod.nivelDificuldade = competicao.nivelDificuldade;
                objetoCompeticao.opMod.quantidadeCheckpoints = competicao.quantidadeCheckpoints;
                objetoCompeticao.opMod.localizacaoCheckpoints =
                    competicao.localizacaoCheckpoints;
                objetoCompeticao.opMod.tipoProva = competicao.tipoProva;
            }
            return objetoCompeticao;
        });
        localStorage.setItem("competicoes", JSON.stringify(competicoes));
    }
}