import { CompeticaoController } from '../../controllers/competicaoController.js';
import { AtletaController } from '../../controllers/atletaController.js';

class VisualizacaoRelatorios {
    #competicaoController;
    #atletaController;
    #seletorCompeticaoRelatorio;
    #botaoGerarRelatorioGeral;
    #conteinerRelatorioGeral;
    #conteinerRelatorioCompeticao;

    // Obtém os elementos da tela e prepara a geração inicial dos relatórios.
    constructor() {
        this.#competicaoController = new CompeticaoController();
        this.#atletaController = new AtletaController();

        this.#seletorCompeticaoRelatorio = document.getElementById('seletorCompeticaoRelatorio');
        this.#botaoGerarRelatorioGeral = document.getElementById('botaoRelatorioGeral');
        this.#conteinerRelatorioGeral = document.getElementById('conteinerRelatorioGeral');
        this.#conteinerRelatorioCompeticao = document.getElementById('conteinerRelatorioCompeticao');

        this.#inicializar();
    }

    // Registra os eventos da interface e exibe os relatórios iniciais.
    #inicializar() {
        this.#carregarSeletorCompeticoes();
        this.#gerarRelatorioGeral();

        // Atualiza o relatório individual quando outra competição é selecionada.
        this.#seletorCompeticaoRelatorio?.addEventListener('change', (evento) => {
            const idCompeticao = evento.target.value;

            if (idCompeticao) {
                this.#gerarRelatorioPorCompeticao(idCompeticao);
            } else if (this.#conteinerRelatorioCompeticao) {
                this.#conteinerRelatorioCompeticao.innerHTML =
                    '<p>Selecione uma competição para visualizar o relatório.</p>';
            }
        });

        // Regenera os relatórios usando os dados atuais dos controllers e do armazenamento.
        this.#botaoGerarRelatorioGeral?.addEventListener('click', () => {
            const competicaoSelecionada = this.#seletorCompeticaoRelatorio?.value || '';
            this.#carregarSeletorCompeticoes(competicaoSelecionada);
            this.#gerarRelatorioGeral();

            if (competicaoSelecionada) {
                this.#gerarRelatorioPorCompeticao(competicaoSelecionada);
            }
        });
    }

    // Lê uma lista do armazenamento local, registrando erros de JSON inválido.
    #lerListaLocalStorage(chave) {
        try {
            const dados = JSON.parse(localStorage.getItem(chave) || '[]');
            return Array.isArray(dados) ? dados : [];
        } catch (erro) {
            // Um armazenamento inválido é registrado e tratado como lista vazia para esta leitura.
            console.error(`Não foi possível ler a chave "${chave}" do localStorage.`, erro);
            return [];
        }
    }

    // Combina dados persistidos e dados dos controllers para uso nos relatórios.
    #obterDados() {
        // Combina os registros detalhados do armazenamento com os resumos calculados pelos controllers.
        const competicoesSalvas = this.#lerListaLocalStorage('competicoes');
        const atletasSalvos = this.#lerListaLocalStorage('atletas');

        const competicoesResumo = typeof this.#competicaoController.listarCompeticoes === 'function'
            ? this.#competicaoController.listarCompeticoes()
            : [];

        const atletasDoController = typeof this.#atletaController.listarAtletas === 'function'
            ? this.#atletaController.listarAtletas()
            : [];

        const fonteCompeticoes = competicoesSalvas.length > 0
            ? competicoesSalvas
            : (Array.isArray(competicoesResumo) ? competicoesResumo : []);

        const atletas = atletasSalvos.length > 0
            ? atletasSalvos
            : (Array.isArray(atletasDoController) ? atletasDoController : []);

        const competicoes = fonteCompeticoes.map((competicao) => {
            const competicaoResumo = Array.isArray(competicoesResumo)
                ? competicoesResumo.find(
                    (item) => String(item.id) === String(competicao.id)
                )
                : undefined;

            let inscritos = Array.isArray(competicao.inscritos)
                ? competicao.inscritos
                : null;

            if (inscritos === null && typeof this.#competicaoController.listarInscricoesCompeticao === 'function') {
                try {
                    const inscricoesController = this.#competicaoController.listarInscricoesCompeticao(competicao.id);
                    inscritos = Array.isArray(inscricoesController) ? inscricoesController : [];
                } catch (erro) {
                    console.error('Não foi possível carregar as inscrições da competição.', erro);
                    inscritos = [];
                }
            }

            inscritos = inscritos || [];

            return {
                ...(competicaoResumo || {}),
                ...competicao,
                inscritos,
                qtdInscritos: inscritos.length > 0
                    ? inscritos.length
                    : Number(competicaoResumo?.qtdInscritos ?? 0)
            };
        });

        return { competicoes, atletas };
    }

    // Escapa caracteres especiais para inserir valores com segurança em HTML.
    #escaparHtml(valor) {
        // Os relatórios usam templates em innerHTML; os dados precisam ser escapados antes da interpolação.
        return String(valor ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Remove caracteres que não sejam dígitos do CPF.
    #normalizarCpf(cpf) {
        return String(cpf ?? '').replace(/\D/g, '');
    }

    // Localiza um atleta usando CPFs normalizados para comparação.
    #buscarAtletaPorCpf(atletas, cpf) {
        const cpfNormalizado = this.#normalizarCpf(cpf);

        if (!cpfNormalizado) {
            return undefined;
        }

        return atletas.find((atleta) =>
            this.#normalizarCpf(atleta.cpf) === cpfNormalizado
        );
    }

    // Recupera inscrições e complementa os dados de cada atleta pelo cadastro.
    #obterAtletasInscritos(competicao, atletas) {
        let inscricoes = Array.isArray(competicao.inscritos)
            ? competicao.inscritos
            : [];

        if (inscricoes.length === 0 && typeof this.#competicaoController.listarInscricoesCompeticao === 'function') {
            try {
                const inscricoesController = this.#competicaoController.listarInscricoesCompeticao(competicao.id);
                if (Array.isArray(inscricoesController)) {
                    inscricoes = inscricoesController;
                }
            } catch (erro) {
                console.error('Não foi possível recuperar os atletas inscritos.', erro);
            }
        }

        // Normaliza inscrições salvas como CPF ou como objeto e completa os dados pelo cadastro do atleta.
        return inscricoes.map((inscricao) => {
            const dadosInscricao = typeof inscricao === 'object' && inscricao !== null
                ? inscricao
                : { cpf: inscricao };

            const atletaCadastro = this.#buscarAtletaPorCpf(atletas, dadosInscricao.cpf);

            return {
                ...(atletaCadastro || {}),
                ...dadosInscricao
            };
        });
    }

    // Obtém o total de inscritos priorizando os registros detalhados disponíveis.
    #calcularInscritos(competicao) {
        // Prefere a lista detalhada; usa a contagem resumida em registros sem essa lista.
        if (Array.isArray(competicao.inscritos)) {
            return competicao.inscritos.length;
        }

        const totalInscritos = Number(competicao.qtdInscritos ?? 0);
        return Number.isFinite(totalInscritos) ? Math.max(0, totalInscritos) : 0;
    }

    // Retorna o limite de vagas como um número não negativo.
    #obterLimiteVagas(competicao) {
        const limiteVagas = Number(competicao.limiteVagas ?? 0);
        return Number.isFinite(limiteVagas) ? Math.max(0, limiteVagas) : 0;
    }

    // Retorna a data e o horário da competição ou um marcador quando ausentes.
    #formatarDataHorario(competicao) {
        return competicao.dataHorario
            ? String(competicao.dataHorario)
            : '-';
    }

    // Formata a distância da competição para apresentação no relatório.
    #formatarDistancia(competicao) {
        if (competicao.distanciaKm === undefined || competicao.distanciaKm === null || competicao.distanciaKm === '') {
            return '-';
        }

        return `${this.#escaparHtml(competicao.distanciaKm)} km`;
    }

    // Calcula a idade a partir de datas ISO ou brasileiras.
    #calcularIdade(dataNascimentoAtleta) {
        if (!dataNascimentoAtleta) {
            return '-';
        }

        const dataEmTexto = String(dataNascimentoAtleta).trim();
        let dataNascimento;
        // Aceita datas ISO e brasileiras; a construção local evita deslocamentos de fuso horário.
        let componentesData = dataEmTexto.match(/^(\d{4})-(\d{2})-(\d{2})/);

        if (componentesData) {
            dataNascimento = new Date(
                Number(componentesData[1]),
                Number(componentesData[2]) - 1,
                Number(componentesData[3])
            );
        } else {
            componentesData = dataEmTexto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

            if (componentesData) {
                dataNascimento = new Date(
                    Number(componentesData[3]),
                    Number(componentesData[2]) - 1,
                    Number(componentesData[1])
                );
            } else {
                dataNascimento = new Date(dataEmTexto);
            }
        }

        if (Number.isNaN(dataNascimento.getTime())) {
            return '-';
        }

        const hoje = new Date();

        if (dataNascimento > hoje) {
            return '-';
        }

        let idade = hoje.getFullYear() - dataNascimento.getFullYear();
        const aindaNaoFezAniversario = hoje.getMonth() < dataNascimento.getMonth()
            || (
                hoje.getMonth() === dataNascimento.getMonth()
                && hoje.getDate() < dataNascimento.getDate()
            );

        if (aindaNaoFezAniversario) {
            idade -= 1;
        }

        return idade >= 0 ? idade : '-';
    }

    // Preenche o seletor com as competições e restaura a opção selecionada.
    #carregarSeletorCompeticoes(competicaoSelecionada = '') {
        if (this.#seletorCompeticaoRelatorio) {
            const { competicoes } = this.#obterDados();
            this.#seletorCompeticaoRelatorio.innerHTML = '<option value="">Selecione uma competição...</option>';

            competicoes.forEach((competicao, indice) => {
                // Alguns registros legados não têm ID; o índice serve apenas como identificador de exibição.
                const identificador = competicao.id ?? indice;
                const nome = competicao.nome || `Competição #${indice + 1}`;
                const modalidade = competicao.modalidade || 'Geral';
                const opcao = document.createElement('option');

                opcao.value = String(identificador);
                opcao.textContent = `${nome} (${modalidade})`;
                opcao.selected = String(identificador) === String(competicaoSelecionada);
                this.#seletorCompeticaoRelatorio.appendChild(opcao);
            });
        }
    }

    // Calcula e renderiza os indicadores gerais de todas as competições.
    #gerarRelatorioGeral() {
        if (this.#conteinerRelatorioGeral) {
            const { competicoes, atletas } = this.#obterDados();
            const totalCompeticoes = competicoes.length;
            const totalAtletas = atletas.length;

            let totalInscricoes = 0;
            let totalLimiteVagas = 0;
            let totalVagasDisponiveis = 0;
            let competicoesUrbanas = 0;
            let competicoesTrailRunning = 0;

            competicoes.forEach((competicao) => {
                const quantidadeInscritos = this.#calcularInscritos(competicao);
                const limiteVagas = this.#obterLimiteVagas(competicao);
                const vagasDisponiveis = Math.max(0, limiteVagas - quantidadeInscritos);

                totalInscricoes += quantidadeInscritos;
                totalLimiteVagas += limiteVagas;
                totalVagasDisponiveis += vagasDisponiveis;

                const modalidade = String(competicao.modalidade || '').toLowerCase();
                if (modalidade.includes('trail')) {
                    competicoesTrailRunning += 1;
                } else if (modalidade.includes('urbano')) {
                    competicoesUrbanas += 1;
                }
            });

            const percentualOcupacao = totalLimiteVagas > 0
                ? ((totalInscricoes / totalLimiteVagas) * 100).toFixed(1)
                : '0.0';

            this.#conteinerRelatorioGeral.innerHTML = `
            <div class="relatorioCard relatorioGeral">
                <h2>Relatório Geral das Competições</h2>
                <div class="resumoMetricas">
                    <div class="metrica">
                        <strong>Total de Competições:</strong>
                        <span>${totalCompeticoes}</span>
                    </div>
                    <div class="metrica">
                        <strong>Modalidade Urbana:</strong>
                        <span>${competicoesUrbanas}</span>
                    </div>
                    <div class="metrica">
                        <strong>Modalidade Trail Running:</strong>
                        <span>${competicoesTrailRunning}</span>
                    </div>
                    <div class="metrica">
                        <strong>Atletas Cadastrados:</strong>
                        <span>${totalAtletas}</span>
                    </div>
                    <div class="metrica">
                        <strong>Total Acumulado de Inscrições:</strong>
                        <span>${totalInscricoes}</span>
                    </div>
                    <div class="metrica">
                        <strong>Total de Vagas (Limite Acumulado):</strong>
                        <span>${totalLimiteVagas}</span>
                    </div>
                    <div class="metrica">
                        <strong>Balanço de Vagas Disponíveis:</strong>
                        <span>${totalVagasDisponiveis} vagas livres (${percentualOcupacao}% de ocupação)</span>
                    </div>
                </div>

                <h3>Competições Cadastradas</h3>
                ${this.#renderizarTabelaResumoCompeticoes(competicoes)}
            </div>
        `;
        }
    }

    // Gera as linhas da tabela-resumo ou uma mensagem quando não há competições.
    #renderizarTabelaResumoCompeticoes(competicoes) {
        if (competicoes.length === 0) {
            return '<p>Nenhuma competição cadastrada até o momento.</p>';
        }

        const linhasTabela = competicoes.map((competicao) => {
            const nome = this.#escaparHtml(competicao.nome || 'Sem nome');
            const modalidade = this.#escaparHtml(competicao.modalidade || '-');
            const dataHorario = this.#escaparHtml(this.#formatarDataHorario(competicao));
            const local = this.#escaparHtml(competicao.local || '-');
            const distancia = this.#formatarDistancia(competicao);
            const quantidadeInscritos = this.#calcularInscritos(competicao);
            const limiteVagas = this.#obterLimiteVagas(competicao);
            const vagasDisponiveis = Math.max(0, limiteVagas - quantidadeInscritos);

            return `
                <tr>
                    <td>${nome}</td>
                    <td>${modalidade}</td>
                    <td>${dataHorario}</td>
                    <td>${local}</td>
                    <td>${distancia}</td>
                    <td>${quantidadeInscritos}</td>
                    <td>${limiteVagas}</td>
                    <td>${vagasDisponiveis}</td>
                </tr>
            `;
        }).join('');

        return `
            <table class="tabelaRelatorio">
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Tipo/Modalidade</th>
                        <th>Data/Horário</th>
                        <th>Local</th>
                        <th>Distância</th>
                        <th>Inscritos</th>
                        <th>Limite de Vagas</th>
                        <th>Vagas Restantes</th>
                    </tr>
                </thead>
                <tbody>${linhasTabela}</tbody>
            </table>
        `;
    }

    // Monta o relatório detalhado da competição indicada.
    #gerarRelatorioPorCompeticao(idCompeticao) {
        if (!this.#conteinerRelatorioCompeticao) {
            return false;
        }

        const { competicoes, atletas } = this.#obterDados();
        const competicaoEncontrada = competicoes.find(
            (competicao) => String(competicao.id) === String(idCompeticao)
        );

        if (!competicaoEncontrada) {
            this.#conteinerRelatorioCompeticao.innerHTML = '<p>Competição não encontrada.</p>';
            return false;
        }

        const nome = this.#escaparHtml(competicaoEncontrada.nome || 'Sem nome');
        const modalidade = this.#escaparHtml(competicaoEncontrada.modalidade || '-');
        const dataHorario = this.#escaparHtml(this.#formatarDataHorario(competicaoEncontrada));
        const local = this.#escaparHtml(competicaoEncontrada.local || '-');
        const distancia = this.#formatarDistancia(competicaoEncontrada);

        const atletasInscritos = this.#obterAtletasInscritos(competicaoEncontrada, atletas);
        const quantidadeInscritosAtual = atletasInscritos.length > 0
            ? atletasInscritos.length
            : this.#calcularInscritos(competicaoEncontrada);
        const limiteVagas = this.#obterLimiteVagas(competicaoEncontrada);
        const vagasDisponiveis = Math.max(0, limiteVagas - quantidadeInscritosAtual);
        const percentualOcupacao = limiteVagas > 0
            ? ((quantidadeInscritosAtual / limiteVagas) * 100).toFixed(1)
            : '0.0';

        const linhasAtletas = atletasInscritos.length > 0
            ? atletasInscritos.map((atleta, indice) => `
                <tr>
                    <td>${indice + 1}</td>
                    <td>${this.#escaparHtml(atleta.nome || '-')}</td>
                    <td>${this.#escaparHtml(atleta.cpf || '-')}</td>
                    <td>${this.#escaparHtml(this.#calcularIdade(atleta.dtNascimento))}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="4">Nenhum atleta inscrito nesta competição.</td></tr>';

        this.#conteinerRelatorioCompeticao.innerHTML = `
            <div class="relatorioCard relatorioIndividual">
                <h2>Relatório Individual: ${nome}</h2>
                <ul class="dadosObrigatoriosCompeticao">
                    <li><strong>Nome:</strong> ${nome}</li>
                    <li><strong>Tipo/Modalidade:</strong> ${modalidade}</li>
                    <li><strong>Data/Horário:</strong> ${dataHorario}</li>
                    <li><strong>Local:</strong> ${local}</li>
                    <li><strong>Distância:</strong> ${distancia}</li>
                    <li><strong>Número atual de inscritos:</strong> ${quantidadeInscritosAtual}</li>
                    <li><strong>Limite de vagas:</strong> ${limiteVagas}</li>
                    <li><strong>Vagas disponíveis:</strong> ${vagasDisponiveis} (${percentualOcupacao}% de ocupação)</li>
                </ul>

                <h3>Atletas Inscritos</h3>
                <table class="tabelaRelatorio">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Nome</th>
                            <th>CPF</th>
                            <th>Idade</th>
                        </tr>
                    </thead>
                    <tbody>${linhasAtletas}</tbody>
                </table>
            </div>
        `;

        return true;
    }
}

// Inicializa a interface após a árvore do documento estar disponível.
document.addEventListener('DOMContentLoaded', () => {
    new VisualizacaoRelatorios();
});
