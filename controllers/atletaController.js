import { Atleta } from "../model/Atleta.js";
import atletasMockadosJSON from "../front-end/data/atletasMockados.json" with { type: "json" };

export class AtletaController {
    #atletas;
    // Prepara a lista de atletas e recupera os dados persistidos.
    constructor() {
        this.#atletas = [];
        this.carregarAtletas();
        this.listarAtletas();
    }
    // Valida e registra um atleta, persistindo a lista após o cadastro.
    cadastrarAtleta(nome, cpf, dataNascimento, nacionalidade, modalidade) {
        if (this.buscarCpf(cpf) !== undefined) {
            return {
                tipo: "ERRO",
                mensagem: "CPF já está cadastrado."
            }
        }
        const modalidades = ["Urbano", "Trail Running"];
        if (!modalidades.includes(modalidade)) {
            return {
                tipo: "ERRO",
                mensagem: "Modalidade inválida. Selecione 'Urbano' ou 'Trail Running'."
            }
        }
        const novoAtleta = new Atleta(nome,
            cpf,
            dataNascimento,
            nacionalidade,
            modalidade
        );
        this.#atletas.push(novoAtleta);
        this.salvarAtletas();
        return {
            tipo: "SUCESSO",
            mensagem: "Novo atleta cadastrado com sucesso"
        };
    }
    // Localiza um atleta pelo CPF.
    buscarCpf(cpf) {
        return this.#atletas.find((atleta) => atleta.cpf === cpf);
    }
    // Retorna os dados básicos de todos os atletas.
    listarAtletas() {
        let listaAtletas = [];
        this.#atletas.forEach((atleta) => {
            listaAtletas.push({
                nome: atleta.nome,
                id: atleta.id,
                modalidade: atleta.modalidade,
                cpf: atleta.cpf,
                dtNascimento: atleta.dtNascimento,
            });
        });
        return listaAtletas;
    }
    // Busca um atleta e retorna seus dados cadastrais, incluindo a idade calculada.
    consultarAtleta(cpf) {
        let atleta = this.buscarCpf(cpf);
        if (atleta === undefined) {
            return {
                tipo: "ERRO",
                mensagem: "Cpf não encontrado"
            }
        }
        return {
            tipo: "SUCESSO",
            mensagem: "Atleta encontrado com sucesso",
            atleta: {
                id: atleta.id,
                nome: atleta.nome,
                cpf: atleta.cpf,
                dtNascimento: atleta.dtNascimento,
                idade: atleta.calcularIdade(),
                nacionalidade: atleta.nacionalidade,
                modalidade: atleta.modalidade
            }
        };
    }
    // Atualiza nome e nacionalidade do atleta identificado pelo CPF.
    editarAtleta(cpf, nome, nacionalidade) {
        let atleta = this.buscarCpf(cpf);
        if (atleta == undefined) {
            return {
                tipo: "ERRO",
                mensagem: "Atleta não encontrado"
            };
        }
        atleta.nome = nome;
        atleta.nacionalidade = nacionalidade;
        this.salvarAtletas();

        return {
            tipo: "SUCESSO",
            mensagem: "Atleta editado com sucesso!",
            atleta: {
                id: atleta.id,
                nome: atleta.nome,
                cpf: atleta.cpf,
                dtNascimento: atleta.dtNascimento,
                idade: atleta.calcularIdade(),
                nacionalidade: atleta.nacionalidade,
                modalidade: atleta.modalidade
            }

        }
    }
    // Remove o atleta identificado pelo CPF e persiste a alteração.
    excluirAtleta(cpf) {
        let indiceAtletaExcluido = this.#atletas.findIndex(
            (atleta) => atleta.cpf == cpf
        );
        if (indiceAtletaExcluido != -1) {
            this.#atletas.splice(indiceAtletaExcluido, 1)
            this.salvarAtletas();
            return {
                tipo: "SUCESSO",
                mensagem: "Atleta excluido com sucesso!"
            };
        }
        return {
            tipo: "ERRO",
            mensagem: "Atleta não enocntrado"
        };
    }

    // Lista as competições em que o atleta está inscrito.
    listarCompeticoesAtleta(cpf) {
        const atleta = this.#atletas.find((atleta) => atleta.cpf === cpf);
        if (atleta !== undefined) {
            const competicoes = atleta.listarCompeticoes();
            // Retorna dados simples das competições para não expor as instâncias do modelo.
            let competicoesDoAtleta = [];
            competicoes.forEach(competicao => {
                return competicoesDoAtleta.push({
                    nome: competicao.nome,
                    local: competicao.local,
                    dataHorario: competicao.dataHorario,
                    distancia: competicao.distanciaKm,
                    valorInscricao: competicao.valorInscricao,
                    limiteVagas: competicao.limiteVagas
                })
            });
            return {
                tipo: "SUCESSO",
                mensagem: "Atleta encontrado com sucesso",
                listaCompeticaoAtleta: competicoesDoAtleta
            }

        } else {
            return {
                tipo: "ERRO",
                mensagem: "Esse atleta não existe"
            }
        }
    }
    // Retorna os dados dos atletas que pertencem à modalidade informada.
    listarAtletasPorModalidade(modalidade) {
        const modalidades = ["Urbano", "Trail Running"];
        if (!modalidades.includes(modalidade)) {
            return {
                tipo: "ERRO",
                mensagem: "Modalidade inválida. Selecione 'Urbano' ou 'Trail Running'.",
                atletas: []
            }
        }
        const atletasFiltrados = this.#atletas.filter((atleta) => atleta.modalidade === modalidade);
        return {
            tipo: "SUCESSO",
            mensagem: "Atletas encontrados com sucesso!",
            atletas: atletasFiltrados.map((atleta) => ({
                id: atleta.id,
                nome: atleta.nome,
                cpf: atleta.cpf,
                dtNascimento: atleta.dtNascimento,
                nacionalidade: atleta.nacionalidade,
                modalidade: atleta.modalidade
            }))
        };
    }
    // Serializa os atletas e grava a lista no armazenamento local.
    salvarAtletas() {
        const atletas = this.#atletas.map((atleta) => ({
            id: atleta.id,
            nome: atleta.nome,
            cpf: atleta.cpf,
            dtNascimento: atleta.dtNascimento,
            nacionalidade: atleta.nacionalidade,
            modalidade: atleta.modalidade
        }));
        localStorage.setItem("atletas", JSON.stringify(atletas));
    }
    // Lê os atletas salvos e recria suas instâncias de modelo.
    carregarAtletas() {
        const atletasSalvos = localStorage.getItem("atletas");
        const atletas = atletasSalvos
            ? JSON.parse(atletasSalvos)
            : atletasMockadosJSON;
        // O JSON guarda apenas dados; recriar as instâncias restaura os métodos do modelo.
        this.#atletas = atletas.map((atleta) =>
            new Atleta( atleta.nome, atleta.cpf, atleta.dtNascimento, atleta.nacionalidade, atleta.modalidade, atleta.id)
        );
        if (!atletasSalvos) {
            this.salvarAtletas();
        }
    }
}
