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

    // Sobrescreve a identificação da modalidade na superclasse.
    get modalidade() {
        return "Urbano";
    }

    // Sobrescreve a identificação da modalidade na superclasse.
    get modalidade() {
        return "Trail Running";
    }

    // Sobrescreve a serialização das opções específicas da modalidade Trail Running.
    stringifyOpcoes() {
        return `\n\t{` +
            `\n\t\t"tipoTerreno": "${this.#tipoTerreno}",` +
            `\n\t\t"nivelDificuldade": "${this.#nivelDificuldade}",` +
            `\n\t\t"quantidadeCheckpoints": ${this.#quantidadeCheckpoints},` +
            `\n\t\t"localizacaoCheckpoints": "${this.#localizacaoCheckpoints}",` +
            `\n\t\t"tipoProva": "${this.#tipoProva}"` +
            `\n\t}`;
    }
}