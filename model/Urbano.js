import { Competicao } from "./Competicao.js";

export class Urbano extends Competicao {
    #altimetriaAcumulada;
    #percursoUrbano;
    #descricaoTrajeto;
    #pontosLargadaChegada;
    // Cria uma competição urbana com as características do trajeto.
    constructor(
        nome,
        local,
        dataHorario,
        distanciaKm = 0.0,
        valorInscricao = 0.0,
        limiteVagas = 1,
        altimetriaAcumulada = 0.0,
        percursoUrbano = "",
        descricaoTrajeto = "",
        pontosLargadaChegada = "",
        id
    ) {
        super(nome, local, dataHorario, distanciaKm, valorInscricao, limiteVagas, id);
        this.#altimetriaAcumulada = altimetriaAcumulada;
        this.#percursoUrbano = percursoUrbano;
        this.#descricaoTrajeto = descricaoTrajeto;
        this.#pontosLargadaChegada = pontosLargadaChegada;
    }
    // Retorna a altimetria acumulada do percurso.
    get altimetriaAcumulada() {
        return this.#altimetriaAcumulada;
    }
    // Retorna a descrição do percurso urbano.
    get percursoUrbano() {
        return this.#percursoUrbano;
    }
    // Retorna a descrição detalhada do trajeto.
    get descricaoTrajeto() {
        return this.#descricaoTrajeto;
    }
    // Retorna os pontos de largada e chegada.
    get pontosLargadaChegada() {
        return this.#pontosLargadaChegada;
    }
    // Identifica a modalidade desta competição.
    get modalidade() {
    return "Urbano";
    }
    // Sobrescreve a identificação da modalidade na superclasse.
    get modalidade() {
        return "Urbano";
    }

    // Sobrescreve a serialização das opções específicas da modalidade Urbana.
    stringifyOpcoes() {
        return `\n\t{` +
            `\n\t\t"altimetria": ${this.#altimetriaAcumulada},` +
            `\n\t\t"percursoUrbano": "${this.#percursoUrbano}",` +
            `\n\t\t"descricaoTrajeto": "${this.#descricaoTrajeto}",` +
            `\n\t\t"pontosLargadaChegada": "${this.#pontosLargadaChegada}"` +
            `\n\t}`;
    }
}
