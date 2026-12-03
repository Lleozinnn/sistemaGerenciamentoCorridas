import { Atleta } from "../model/Atleta.js";
import { AtletaController } from "./atletaController.js";
import { ErroValidacaoInscricao } from "../model/Competicao.js";
import { TrailRunning } from "../model/TrailRunning.js";
import { Urbano } from "../model/Urbano.js";
// O with {type: "json"} sertve para indicar que o tipo de arquivo que está sendo importdo é um JSON.
import competicoesMockadosJSON from "../front-end/data/competicoesMockadas.json" with { type: "json" };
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
        console.log(atleta)
        const competicao = this.#competicoes.find(
            (competicao) => competicao.id == idCompeticao,
        );
        if (atleta !== undefined && competicao !== undefined) {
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
    // Realiza o cadasro da competição de Maratona Urbana
    cadastrarUrbana(
        nome,
        local,
        dataHorario,
        distanciaKm,
        limiteVagas,
        valorInscricao,
        altimetria,
        percursoUrbano,
        descricaoTrajeto,
        pontosLargadaChegada,
        id,
    ) {
        const idCompeticao = id ?? this.#proximoIdCompeticao();
        const competicao = new Urbano(
            nome,
            local,
            dataHorario,
            distanciaKm,
            valorInscricao,
            limiteVagas,
            altimetria,
            percursoUrbano,
            descricaoTrajeto,
            pontosLargadaChegada,
            idCompeticao,
        );
        this.#competicoes.push(competicao);
        // Verifica no localStorage, o último id de competição salvo
        const ultimoIdSalvo = Number(
            localStorage.getItem("ultimoIdCompeticao") || 0,
        );
        // Utiliza o Math.max() para verificar, qual dos dois números passados por parâmetro é o maior id (ultimo id)
        // para cadastrar no localStorage.
        localStorage.setItem(
            "ultimoIdCompeticao",
            String(Math.max(ultimoIdSalvo, competicao.id)),
        );
        this.#salvarDados();
        return {
            tipo: "SUCESSO",
            mensagem: `${nome} foi criado com sucesso e está ativo.`,
        };
    }

    // Realiza o cadastro da competição de Trail Running
    cadastrarTrailRunning(
        nome,
        local,
        dataHorario,
        distanciaKm,
        limiteVagas,
        valorInscricao,
        tipoTerreno,
        nivelDificuldade,
        quantidadeCheckpoints,
        localizacaoCheckpoints,
        tipoProva,
        id,
    ) {
        const idCompeticao = id ?? this.#proximoIdCompeticao();
        const competicao = new TrailRunning(
            nome,
            local,
            dataHorario,
            distanciaKm,
            valorInscricao,
            limiteVagas,
            tipoTerreno,
            nivelDificuldade,
            quantidadeCheckpoints,
            localizacaoCheckpoints,
            tipoProva,
            idCompeticao,
        );
        this.#competicoes.push(competicao);
        // Verifica no localStorage, o último id de competição salvo
        const ultimoIdSalvo = Number(
            localStorage.getItem("ultimoIdCompeticao") || 0,
        );
        // Utiliza o Math.max() para verificar, qual dos dois números passados por parâmetro é o maior id (ultimo id)
        // para cadastrar no localStorage.
        localStorage.setItem(
            "ultimoIdCompeticao",
            String(Math.max(ultimoIdSalvo, competicao.id)),
        );
        this.#salvarDados();
        return {
            tipo: "SUCESSO",
            mensagem: `${nome} foi criado com sucesso e está ativo.`,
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
        return this.#competicoes.map((competicao) => {
            let comp = {
                id: competicao.id,
                nome: competicao.nome,
                local: competicao.local,
                dataHorario: competicao.dataHorario,
                distanciaKm: competicao.distanciaKm,
                limiteVagas: competicao.limiteVagas,
                vagasDisponiveis: competicao.vagasDisponiveis(),
                valorInscricao: competicao.valorInscricao,
                modalidade: competicao.modalidade,
                qtdInscritos: competicao.quantidadeAtletasInscritos(),
                statusProva: competicao.status,
            };
            if (competicao.modalidade == "Urbano") {
                comp.altimetria = competicao.altimetriaAcumulada;
                comp.percursoUrbano = competicao.percursoUrbano;
                comp.descricaoTrajeto = competicao.descricaoTrajeto;
                comp.pontosLargadaChegada = competicao.pontosLargadaChegada;
            }
            else {
                comp.tipoProva = competicao.tipoProva;
                comp.nivelDificuldade = competicao.nivelDificuldade;
                comp.quantidadeCheckpoints = competicao.quantidadeCheckpoints;
                comp.localizacaoCheckpoints = competicao.localizacaoCheckpoints;
                comp.tipoTerreno = competicao.tipoTerreno;
            }
            console.log(comp)
            return comp;
        });
    }

    // Recupera competições salvas, restaura inscrições e converte dados antigos.
    #carregarDados() {
        console.log(competicoesMockadosJSON)
        const competicoesSalvas = localStorage.getItem("competicoes");
        const competicoes = competicoesSalvas
            ? JSON.parse(competicoesSalvas)
            : competicoesMockadosJSON;
        this.#competicoes = [];
        competicoes.forEach((competicao) => {
            if (competicao.modalidade === "Urbano") {
                this.cadastrarUrbana(
                    competicao.nome,
                    competicao.local,
                    competicao.dataHorario,
                    competicao.distanciaKm,
                    competicao.limiteVagas,
                    competicao.valorInscricao,
                    competicao.altimetria,
                    competicao.percursoUrbano,
                    competicao.descricaoTrajeto,
                    competicao.pontosLargadaChegada,
                    competicao.id,
                )
            }
            else {
                this.cadastrarTrailRunning(
                    competicao.nome,
                    competicao.local,
                    competicao.dataHorario,
                    competicao.distanciaKm,
                    competicao.limiteVagas,
                    competicao.valorInscricao,
                    competicao.tipoTerreno,
                    competicao.nivelDificuldade,
                    competicao.quantidadeCheckpoints,
                    competicao.localizacaoCheckpoints,
                    competicao.tipoProva,
                    competicao.id,
                )
            }
            // Carregamento das inscrições
            const competicaoCarregada = this.#competicoes.find(
                (comp) => comp.id == competicao.id,
            );
            const inscritosSalvos = Array.isArray(competicao.inscritos)
                ? competicao.inscritos : [];

            inscritosSalvos.forEach((inscrito) => {
                let atletaInscrito = this.#atletaController.buscarCpf(inscrito.cpf);

                if (!atletaInscrito && competicaoCarregada) {
                    this.#atletaController.cadastrarAtleta(
                        inscrito.nome,
                        inscrito.cpf,
                        inscrito.dtNascimento,
                        inscrito.nacionalidade,
                        inscrito.modalidade,
                    );
                    atletaInscrito = this.#atletaController.buscarCpf(inscrito.cpf);
                }

                if (competicaoCarregada && atletaInscrito) {
                    competicaoCarregada.inscreverAtleta(atletaInscrito);
                }
            });

            // Definindo o status da competição
            if (
                competicaoCarregada &&
                typeof competicao.status === "string"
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
            // Mantém no armazenamento as opções próprias de cada tipo de competição.
            if (competicao instanceof Urbano) {
                objetoCompeticao.modalidade = "Urbano";
                objetoCompeticao.altimetria = competicao.altimetriaAcumulada;
                objetoCompeticao.percursoUrbano = competicao.percursoUrbano;
                objetoCompeticao.descricaoTrajeto = competicao.descricaoTrajeto;
                objetoCompeticao.pontosLargadaChegada = competicao.pontosLargadaChegada;
            } else {
                objetoCompeticao.modalidade = "Trail Running";
                objetoCompeticao.tipoTerreno = competicao.tipoTerreno;
                objetoCompeticao.nivelDificuldade = competicao.nivelDificuldade;
                objetoCompeticao.quantidadeCheckpoints = competicao.quantidadeCheckpoints;
                objetoCompeticao.localizacaoCheckpoints =
                    competicao.localizacaoCheckpoints;
                objetoCompeticao.tipoProva = competicao.tipoProva;
            }
            return objetoCompeticao;
        });
        localStorage.setItem("competicoes", JSON.stringify(competicoes));
    }
}
