import { Competicao } from "./Competicao.js";

export class TrailRunning extends Competicao {
    #tipoTerreno;
    #nivelDificuldade;
    #quantidadeCheckpoints;
    #localizacaoCheckpoints;
    #tipoProva;

    // Cria uma competição de trilha com suas opções específicas de percurso.
    constructor(
        nome,
        local,
        dataHorario,
        distanciaKm = 0.0,
        valorInscricao = 0.0,
        limiteVagas = 1,
        tipoTerreno = "",
        nivelDificuldade = "Médio",
        quantidadeCheckpoints = 1,
        localizacaoCheckpoints = "",
        tipoProva = "Velocidade",
        id
    ) {
        super(nome, local, dataHorario, distanciaKm, valorInscricao, limiteVagas, id);
        this.#tipoTerreno = tipoTerreno;
        this.#nivelDificuldade = nivelDificuldade;
        this.#quantidadeCheckpoints = quantidadeCheckpoints;
        this.#localizacaoCheckpoints = localizacaoCheckpoints;
        this.#tipoProva = tipoProva;
    }

    // Retorna o tipo de terreno da prova.
    get tipoTerreno() {
        return this.#tipoTerreno;
    }

    // Retorna o nível de dificuldade da prova.
    get nivelDificuldade() {
        return this.#nivelDificuldade;
    }

    // Retorna a quantidade de checkpoints da prova.
    get quantidadeCheckpoints() {
        return this.#quantidadeCheckpoints;
    }

    // Retorna a localização dos checkpoints.
    get localizacaoCheckpoints() {
        return this.#localizacaoCheckpoints;
    }

    // Retorna o tipo de prova.
    get tipoProva() {
        return this.#tipoProva;
    }
    // Identifica a modalidade desta competição.
    get modalidade() {
        return "Trail Running";
    }
    // Retorna as opções específicas da modalidade em formato serializável.
    get opMod() {
        // Mantém o formato de opções consumido pelo controller e pelo armazenamento.
        return {
            tipoTerreno: this.#tipoTerreno,
            nivel: this.#nivelDificuldade,
            quantidadeCheckpoints: this.#quantidadeCheckpoints,
            localizacaoCheckpoints: this.#localizacaoCheckpoints,
            tipoProva: this.#tipoProva,
        };
}
    
}