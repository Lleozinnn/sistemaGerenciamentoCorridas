import { Competicao } from "./Competicao.js";

export class TrailRunning extends Competicao {
    #tipoTerreno;
    #nivelDificuldade;
    #quantidadeCheckpoints;
    #localizacaoCheckpoints;
    #tipoProva;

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

    get tipoTerreno() {
        return this.#tipoTerreno;
    }

    get nivelDificuldade() {
        return this.#nivelDificuldade;
    }

    get quantidadeCheckpoints() {
        return this.#quantidadeCheckpoints;
    }

    get localizacaoCheckpoints() {
        return this.#localizacaoCheckpoints;
    }

    get tipoProva() {
        return this.#tipoProva;
    }
    get modalidade() {
        return "Trail Running";
    }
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