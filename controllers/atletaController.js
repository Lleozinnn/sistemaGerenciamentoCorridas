import { Atleta } from "../model/Atleta.js";
import { carregarDadosMockados } from "./carregarDadosMockados.js";

await carregarDadosMockados();

export class AtletaController {
    #atletas;
    constructor() {
        this.#atletas = [];
        this.carregarAtletas();
    }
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
    buscarCpf(cpf) {
        return this.#atletas.find((atleta) => atleta.cpf === cpf);
    }
    listarAtletas() {
        return this.#atletas.map((atleta) => ({
            nome: atleta.nome,
            id: atleta.id,
            modalidade: atleta.modalidade,
            cpf: atleta.cpf,
            // inscricoesAtivas: atleta.listarCompeticoes().length
        }));
    }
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

    listarCompeticoesAtleta(cpf) {
        //Primeiro passo: buscar atleta
        const atleta = this.#atletas.find((atleta) => atleta.cpf === cpf);
        if (atleta !== undefined) {
            //Segundo passo: pegar as competições do atleta
            const competicoes = atleta.listarCompeticoes();
            //Terceiro Passo: listar as competições do atleta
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
    carregarAtletas() {
        const atletas = JSON.parse(localStorage.getItem("atletas")) || [];
        this.#atletas = atletas.map((atleta) =>
            new Atleta( atleta.nome, atleta.cpf, atleta.dtNascimento, atleta.nacionalidade, atleta.modalidade, atleta.id)
        );
    }
}
