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
    // Retorna as opções específicas da modalidade em formato serializável.
    get opMod() {
        // Mantém o formato de opções consumido pelo controller e pelo armazenamento.
        return {
            altimetria: this.#altimetriaAcumulada,
            percursoUrbano: this.#percursoUrbano,
            descricaoTrajeto: this.#descricaoTrajeto,
            pontosLargadaChegada: this.#pontosLargadaChegada,
        };
    }
}
