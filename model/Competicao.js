import { Atleta } from "./Atleta.js";

export class ErroValidacaoInscricao extends Error {
    // Cria um erro de inscrição associado à etapa em que ocorreu.
    constructor(mensagem, etapa) {
        super(mensagem);
        this.name = "ErroValidacaoInscricao";
        this.etapa = etapa;
    }
}

export class Competicao {
    static #quantidadeCompeticoes = 0;
    #id;
    #nome;
    #local;
    #dataHorario;
    #distanciaKm;
    #valorInscricao;
    #limiteVagas;
    #status;
    #atletasInscritos;

    // Inicializa os dados da competição, suas inscrições e seu status.
    constructor(nome, local, dataHorario, distanciaKm = 0.0, valorInscricao = 0.0, limiteVagas = 1, id) {
        this.#nome = nome;
        this.#local = local;
        this.#dataHorario = dataHorario;
        this.#distanciaKm = distanciaKm;
        this.#valorInscricao = valorInscricao;
        this.#limiteVagas = limiteVagas;
        this.#status = "Aberta";
        this.#atletasInscritos = [];

        if (id != undefined && id > 0) {
            this.#id = Number(id);
            if (this.#id > Competicao.#quantidadeCompeticoes) {
                Competicao.#quantidadeCompeticoes = this.#id;
            }
        } else {
            Competicao.#quantidadeCompeticoes++;
            this.#id = Competicao.#quantidadeCompeticoes;
        }

        this.atualizarStatusCompeticao();
    }
    // Retorna o identificador da competição.
    get id() {
        return this.#id;
    }
    // Retorna o nome da competição.
    get nome() {
        return this.#nome;
    }
    // Retorna o local da competição.
    get local() {
        return this.#local;
    }
    // Retorna a data e o horário da competição.
    get dataHorario() {
        return this.#dataHorario;
    }
    // Retorna a distância da competição em quilômetros.
    get distanciaKm() {
        return this.#distanciaKm;
    }
    // Retorna o valor da inscrição.
    get valorInscricao() {
        return this.#valorInscricao;
    }
    // Retorna o limite de vagas da competição.
    get limiteVagas() {
        return this.#limiteVagas;
    }
    // Retorna o status atual da competição.
    get status() {
        return this.#status;
    }
    // Retorna uma cópia da lista de atletas inscritos.
    get atletasInscritos() {
        return this.#atletasInscritos.slice();
    }

    // Identifica a modalidade da competição (sobrescrito nas subclasses).
    get modalidade() {
        return "";
    }

    // Serializa as opções específicas da modalidade (sobrescrito nas subclasses).
    stringifyOpcoes() {
        return "{}";
    }

    // Serializa a competição em formato JSON usando polimorfismo.
    stringify() {
        let strCompeticao = `\n{` +
            `\n\t"id": ${this.#id},` +
            `\n\t"nome": "${this.#nome}",` +
            `\n\t"local": "${this.#local}",` +
            `\n\t"dataHorario": "${this.#dataHorario}",` +
            `\n\t"distanciaKm": ${this.#distanciaKm},` +
            `\n\t"valorInscricao": ${this.#valorInscricao},` +
            `\n\t"limiteVagas": ${this.#limiteVagas},` +
            `\n\t"status": "${this.#status}",` +
            `\n\t"modalidade": "${this.modalidade}",` +
            `\n\t"opMod": ${this.stringifyOpcoes()},` +
            `\n\t"inscritos": [`;

        if (this.#atletasInscritos.length > 0) {
            this.#atletasInscritos.forEach((atleta) => {
                strCompeticao += atleta.stringify() + ",";
            });
            strCompeticao = strCompeticao.slice(0, -1); // remove a última vírgula
        }

        strCompeticao += `]\n}`;
        return strCompeticao;
    }

    // Atualiza o nome da competição.
    set nome(nome) {
        this.#nome = nome;
    }
    // Atualiza o local da competição.
    set local(local) {
        this.#local = local;
    }
    // Atualiza a data e o horário da competição.
    set dataHorario(dataHorario) {
        this.#dataHorario = dataHorario;
    }
    // Atualiza a distância da competição.
    set distanciaKm(distanciaKm) {
        this.#distanciaKm = distanciaKm;
    }
    // Atualiza o valor da inscrição.
    set valorInscricao(valorInscricao) {
        this.#valorInscricao = valorInscricao;
    }
    // Atualiza o limite de vagas e recalcula o status da competição.
    set limiteVagas(limiteVagas) {
        this.#limiteVagas = limiteVagas;
        this.atualizarStatusCompeticao();
    }
    // Atualiza o status da competição.
    set status(status) {
        this.#status = status;
    }

    // Calcula quantas vagas ainda podem ser preenchidas.
    vagasDisponiveis() {
        return this.#limiteVagas - this.#atletasInscritos.length;
    }

    // Define se a competição está aberta ou sem vagas disponíveis.
    atualizarStatusCompeticao() {
        if (this.vagasDisponiveis() <= 0) {
            this.#status = "Vagas Esgotadas";
        } else {
            this.#status = "Aberta";
        }
    }

    // Retorna o total de atletas inscritos.
    quantidadeAtletasInscritos() {
        return this.#atletasInscritos.length;
    }

    // Retorna uma cópia da lista de atletas inscritos.
    listarAtletasInscritos() {
        return this.#atletasInscritos.slice();
    }

    // Gera um relatório textual com os atletas inscritos na competição.
    gerarRelatorioAtletasInscritos() {
        if (this.#atletasInscritos.length === 0) {
            return "Nenhum atleta inscrito nesta competição.";
        }

        let relatorio = `Relatório de Atletas Inscritos na Competição: ${this.#nome}\n`;
        relatorio += "--------------------------------------------------\n";
        this.#atletasInscritos.forEach((atleta, indice) => {
            relatorio += `${indice + 1}. Nome: ${atleta.nome}, CPF: ${atleta.cpf}, Modalidade: ${atleta.modalidade}\n`;
        });
        relatorio += "--------------------------------------------------\n";
        relatorio += `Total de Atletas Inscritos: ${this.#atletasInscritos.length}\n`;

        return relatorio;
    }
    // Inscreve o atleta se for uma instância válida e ainda não estiver cadastrado.
    inscreverAtleta(atleta) {
        if (atleta instanceof Atleta) {
            // A inscrição é única por CPF; true indica que o atleta foi incluído.
            const jaInscrito = this.#atletasInscritos.find(atletaInscrito => atletaInscrito.cpf == atleta.cpf);
            if (jaInscrito == undefined) {
                this.#atletasInscritos.push(atleta);
                return true;
            }
        }
    }
}  