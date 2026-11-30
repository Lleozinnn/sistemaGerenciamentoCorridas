export class Atleta {
    static quantidadeAtletas = 0;
    #id;
    #nome;
    #cpf;
    #dataNascimento;
    #nacionalidade;
    #modalidade;
    constructor(nome, cpf, dataNascimento, nacionalidade, modalidade, id) {
        this.#id = id ?? ++Atleta.quantidadeAtletas;
        Atleta.quantidadeAtletas = Math.max(Atleta.quantidadeAtletas, this.#id);
        this.#nome = nome;
        this.#cpf = cpf;
        this.#dataNascimento = dataNascimento;
        this.#nacionalidade = nacionalidade;
        this.#modalidade = modalidade;
    }
    get id() {
        return this.#id;
    }
    get nome() {
        return this.#nome;
    }
    get cpf() {
        return this.#cpf;
    }
    get dtNascimento() {
        return this.#dataNascimento;
    }
    get nacionalidade() {
        return this.#nacionalidade;
    }
    get modalidade() {
        return this.#modalidade;
    }
    set nome(nome) {
        this.#nome = nome;
    }
    set nacionalidade(nacionalidade) {
        this.#nacionalidade = nacionalidade;
    }

    calcularIdade() {
        const hoje = new Date();
        const dataNascimento = new Date(this.#dataNascimento);
        let idade = hoje.getFullYear() - dataNascimento.getFullYear();
        const mes = hoje.getMonth() - dataNascimento.getMonth();
        if (mes < 0 || (mes === 0 && hoje.getDate() < dataNascimento.getDate())) {
            idade--;
        }
        return idade;
    }

    validarCPF() {
        // Implementar lógica de validação de CPF
        return true; // Retornar true se o CPF for válido, false caso contrário
    }

    toString() {
        return `ID: ${this.#id},
         Nome: ${this.#nome},
         CPF: ${this.#cpf},
         Data de Nascimento: ${this.#dataNascimento},
         Nacionalidade: ${this.#nacionalidade},
         Modalidade: ${this.#modalidade}`;
    }
    serializarTexto() {
        return `${this.#id};
        ${this.#nome};
        ${this.#cpf};
        ${this.#dataNascimento};
        ${this.#nacionalidade};
        ${this.#modalidade}`;
    }
}