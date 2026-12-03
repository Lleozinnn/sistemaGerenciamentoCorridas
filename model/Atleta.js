export class Atleta {
    static quantidadeAtletas = 0;
    #id;
    #nome;
    #cpf;
    #dataNascimento;
    #nacionalidade;
    #modalidade;
    // Cria o atleta e mantém o contador de identificadores sincronizado.
    constructor(nome, cpf, dataNascimento, nacionalidade, modalidade, id) {
        this.#id = id ?? ++Atleta.quantidadeAtletas;
        Atleta.quantidadeAtletas = Math.max(Atleta.quantidadeAtletas, this.#id);
        this.#nome = nome;
        this.#cpf = cpf;
        this.#dataNascimento = dataNascimento;
        this.#nacionalidade = nacionalidade;
        this.#modalidade = modalidade;
    }
    // Retorna o identificador único do atleta.
    get id() {
        return this.#id;
    }
    // Retorna o nome do atleta.
    get nome() {
        return this.#nome;
    }
    // Retorna o CPF do atleta.
    get cpf() {
        return this.#cpf;
    }
    // Retorna a data de nascimento do atleta.
    get dtNascimento() {
        return this.#dataNascimento;
    }
    // Retorna a nacionalidade do atleta.
    get nacionalidade() {
        return this.#nacionalidade;
    }
    // Retorna a modalidade do atleta.
    get modalidade() {
        return this.#modalidade;
    }
    // Atualiza o nome do atleta.
    set nome(nome) {
        this.#nome = nome;
    }
    // Atualiza a nacionalidade do atleta.
    set nacionalidade(nacionalidade) {
        this.#nacionalidade = nacionalidade;
    }

    // Calcula a idade considerando se o aniversário já ocorreu neste ano.
    calcularIdade() {
        const hoje = new Date();
        const dataNascimento = new Date(this.#dataNascimento);
        let idade = hoje.getFullYear() - dataNascimento.getFullYear();
        const mes = hoje.getMonth() - dataNascimento.getMonth();
        // Ajusta a diferença de anos quando o aniversário ainda não ocorreu neste ano.
        if (mes < 0 || (mes === 0 && hoje.getDate() < dataNascimento.getDate())) {
            idade--;
        }
        return idade;
    }

    // Indica se o CPF é válido; a validação real ainda não está implementada.
    validarCPF() {
        // TODO: implementar a validação real do CPF.
        return true;
    }

    // Formata os dados do atleta em texto legível.
    toString() {
        return `ID: ${this.#id},
         Nome: ${this.#nome},
         CPF: ${this.#cpf},
         Data de Nascimento: ${this.#dataNascimento},
         Nacionalidade: ${this.#nacionalidade},
         Modalidade: ${this.#modalidade}`;
    }
    // Serializa os dados do atleta em texto separado por ponto e vírgula.
    // Serializa os dados do atleta em formato JSON.
    stringify() {
        return `\n{` +
            `\n\t"id": ${this.#id},` +
            `\n\t"nome": "${this.#nome}",` +
            `\n\t"cpf": "${this.#cpf}",` +
            `\n\t"dtNascimento": "${this.#dataNascimento}",` +
            `\n\t"nacionalidade": "${this.#nacionalidade}",` +
            `\n\t"modalidade": "${this.#modalidade}"` +
            `\n}`;
    }
}