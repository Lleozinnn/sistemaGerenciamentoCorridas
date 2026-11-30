<div align="center">

<img src="docs/banner.svg" alt="Sistema de Gerenciamento de Competições de Corridas" width="100%"/>

<br/>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Figma](https://img.shields.io/badge/Figma-Protótipo-F24E1E?style=for-the-badge&logo=figma&logoColor=white)
![Trello](https://img.shields.io/badge/Trello-Kanban-0052CC?style=for-the-badge&logo=trello&logoColor=white)

![Arquitetura](https://img.shields.io/badge/arquitetura-MVC-18AEA2?style=flat-square)
![Paradigma](https://img.shields.io/badge/paradigma-POO-18AEA2?style=flat-square)
![Persistência](https://img.shields.io/badge/persistência-localStorage-18AEA2?style=flat-square)
![Status](https://img.shields.io/badge/status-em%20desenvolvimento-F5B53F?style=flat-square)
![Ifes](https://img.shields.io/badge/Ifes-TSI%20·%202º%20período-2E7D32?style=flat-square)

**Plataforma web para organizadores de provas: cadastre atletas e competições, controle vagas e acompanhe inscrições em um só lugar.**

[Sobre](#-sobre-o-projeto) ·
[Funcionalidades](#-funcionalidades) ·
[Telas](#-telas-do-sistema) ·
[Arquitetura](#-arquitetura-e-modelagem) ·
[Como executar](#-como-executar) ·
[Equipe](#-equipe)

</div>

---

## 📖 Sobre o projeto

O **Sistema de Gerenciamento de Competições de Corridas** é uma aplicação web feita para quem organiza eventos esportivos. Com ele é possível cadastrar **atletas** e **competições**, inscrever participantes respeitando o limite de vagas, impedir inscrições duplicadas e consultar relatórios de ocupação.

O sistema nasceu de um **trabalho interdisciplinar** do 2º período do curso de **Tecnologia em Sistemas para Internet (TSI)** do **Instituto Federal do Espírito Santo (Ifes)**, unindo três frentes:

| Disciplina | Professor | O que o projeto aplica |
|---|---|---|
| 🧱 **Programação Orientada a Objetos** | Archimedes Detoni | Classes, encapsulamento, herança, polimorfismo e exceções personalizadas |
| 📐 **Análise de Sistemas** | Bruno Clemente | Levantamento de requisitos, regras de negócio e diagrama de classes |
| 🎨 **UX Design** | Bruno Clemente | Protótipo no Figma, fluxos de navegação e interface orientada ao usuário |

<div align="center">
<img src="front-end/assets/competition.png" alt="Troféu" width="120"/>
</div>

---

## ✨ Funcionalidades

<table>
<tr>
<td width="50%" valign="top">

### 🏃 Atletas
- Cadastro com validação de campos obrigatórios
- Bloqueio de **CPF duplicado**
- Modalidade: **Urbano** ou **Trail Running**
- Consulta por CPF e filtro por modalidade
- Edição e exclusão
- Cálculo automático da **idade**
- Consulta das **inscrições ativas** de cada atleta

</td>
<td width="50%" valign="top">

### 🏆 Competições
- Cadastro com dados gerais (local, data e hora, distância, valor, vagas)
- **Campos específicos por modalidade** (altimetria, terreno, checkpoints...)
- Listagem, edição e exclusão
- Status automático: **Aberta** ou **Vagas Esgotadas**
- Consulta de vagas disponíveis

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📝 Inscrições
- Só aceita atletas **da mesma modalidade** da prova
- Lista apenas atletas ainda **não inscritos**
- Impede inscrição em prova **sem vagas** ou **encerrada**
- Mensagens claras de sucesso e erro

</td>
<td width="50%" valign="top">

### 📊 Relatórios
- Inscritos por competição
- Painel de **inscrições e vagas**
- Relatório por competição na **área do organizador**
- Dados de exemplo carregados automaticamente na primeira execução

</td>
</tr>
</table>

---

## 🖥️ Telas do sistema

| Área | Tela | Arquivo |
|---|---|---|
| **Atletas** | Cadastrar atleta | `cadastrarAtleta.html` |
| | Consultar e filtrar atletas | `consultarAtletas.html` |
| | Editar atleta | `editarAtleta.html` |
| | Inscrições ativas do atleta | `inscricoesAtivas.html` |
| **Competições** | Cadastrar competição | `cadastroCompeticao.html` |
| | Consultar competições | `consultarCompeticoes.html` |
| | Editar competição | `editarCompeticao.html` |
| | Configurar modalidade | `configurarModalidade.html` |
| **Inscrições** | Inscrever atleta | `inscreverAtleta.html` |
| | Inscrições e vagas | `inscricoesVagas.html` |
| | Inscritos da competição | `inscritosCompeticao.html` |
| **Relatórios** | Relatórios da competição | `relatoriosCompeticao.html` |

> 💡 Adicione prints das telas em `docs/screenshots/` e referencie aqui para deixar a vitrine ainda mais completa.

---

## 🧩 Arquitetura e modelagem

### Camadas (MVC)

```mermaid
flowchart LR
    V["🖥️ View<br/>front-end/HTML + JS"] -->|"chama métodos"| C["⚙️ Controller<br/>AtletaController<br/>CompeticaoController"]
    C -->|"cria e manipula"| M["🧱 Model<br/>Atleta · Competicao<br/>Urbano · TrailRunning"]
    C <-->|"salvar / carregar"| S[("💾 localStorage<br/>atletas · competicoes")]
    D["📄 JSONs mockados"] -.->|"1ª execução"| S
    C -->|"retorna tipo + mensagem"| V
```

### Diagrama de classes

```mermaid
classDiagram
    direction TB

    class Atleta {
        -int id
        -string nome
        -string cpf
        -string dtNascimento
        -string nacionalidade
        -string modalidade
        +calcularIdade() int
        +validarCPF() boolean
    }

    class Competicao {
        -int id
        -string nome
        -string local
        -string dataHorario
        -number distanciaKm
        -number valorInscricao
        -int limiteVagas
        -string status
        -Atleta[] atletasInscritos
        +inscreverAtleta(atleta) boolean
        +vagasDisponiveis() int
        +atualizarStatusCompeticao() void
        +gerarRelatorioAtletasInscritos() string
    }

    class Urbano {
        -number altimetriaAcumulada
        -string percursoUrbano
        -string descricaoTrajeto
        -string pontosLargadaChegada
        +modalidade string
        +opMod object
    }

    class TrailRunning {
        -string tipoTerreno
        -string nivelDificuldade
        -int quantidadeCheckpoints
        -string localizacaoCheckpoints
        -string tipoProva
        +modalidade string
        +opMod object
    }

    class ErroValidacaoInscricao {
        +string etapa
    }

    class AtletaController {
        +cadastrarAtleta()
        +consultarAtleta()
        +editarAtleta()
        +excluirAtleta()
        +listarAtletasPorModalidade()
        +salvarAtletas()
        +carregarAtletas()
    }

    class CompeticaoController {
        +cadastrarCompeticao()
        +inscreverAtleta()
        +listarCompeticoes()
        +listarInscricoesCompeticao()
        +vagasDisponiveis()
        +excluirCompeticao()
    }

    Competicao <|-- Urbano
    Competicao <|-- TrailRunning
    Competicao "1" o-- "0..*" Atleta : inscritos
    Error <|-- ErroValidacaoInscricao
    AtletaController ..> Atleta : gerencia
    CompeticaoController ..> Competicao : gerencia
    CompeticaoController ..> AtletaController : consulta
    CompeticaoController ..> ErroValidacaoInscricao : lança
```

### Fluxo de inscrição

```mermaid
sequenceDiagram
    actor O as Organizador
    participant V as View
    participant C as CompeticaoController
    participant P as Competicao
    participant S as localStorage

    O->>V: Escolhe competição e atleta
    V->>C: inscreverAtleta(idCompeticao, cpf)
    C->>C: Atleta e competição existem?
    C->>P: Status é "Aberta"?
    C->>P: vagasDisponiveis() > 0?
    C->>P: inscreverAtleta(atleta)
    P-->>C: true (sem duplicidade)
    C->>S: salva dados
    C-->>V: { tipo: "SUCESSO", mensagem }
    V-->>O: Exibe confirmação
```

### Pilares de POO aplicados

| Pilar | Onde aparece |
|---|---|
| **Encapsulamento** | Atributos privados com `#` e acesso por *getters/setters* em todas as classes de modelo |
| **Herança** | `Urbano` e `TrailRunning` estendem `Competicao` e usam `super(...)` |
| **Polimorfismo** | `modalidade` e `opMod` existem nas duas subclasses, cada uma com seu conteúdo |
| **Atributos estáticos** | Contadores de ID em `Atleta` e `Competicao` |
| **Exceções personalizadas** | `ErroValidacaoInscricao` carrega a mensagem e a **etapa** do erro |
| **Agregação** | `Competicao` mantém a lista de `Atleta` inscritos |

---

## 📋 Requisitos

<details>
<summary><b>Requisitos funcionais</b></summary>

- **RF01 a RF04:** cadastrar atletas, associar modalidade, consultar e filtrar por modalidade
- **RF05 a RF09:** cadastrar competições com dados comuns e específicos, listar e filtrar por tipo
- **RF10 e RF11:** inscrever respeitando a lotação e impedir inscrição duplicada
- **RF12 e RF13:** listar atletas por competição e competições por atleta
- **RF14 e RF15:** gerar relatórios específicos e gerais

</details>

<details>
<summary><b>Requisitos não funcionais</b></summary>

- **RNF01 e RNF02:** resposta em menos de 2 segundos e bom desempenho com volume local de dados
- **RNF03 e RNF04:** fluxo de cadastro simples e interface intuitiva
- **RNF05 e RNF06:** arquitetura extensível para novas modalidades (princípio *Open/Closed*)
- **RNF07 e RNF08:** compatibilidade com navegadores modernos e código padronizado
- **RNF09 e RNF10:** validação de entradas e consistência das regras de negócio

</details>

---

## 🗂️ Estrutura do repositório

```bash
sistemaGerenciamentoCorridas/
├── controllers/
│   ├── atletaController.js          # Regras e persistência de atletas
│   ├── competicaoController.js      # Regras de competições e inscrições
│   └── carregarDadosMockados.js     # Carga inicial dos dados de exemplo
├── model/
│   ├── Atleta.js
│   ├── Competicao.js                # Superclasse + ErroValidacaoInscricao
│   ├── Urbano.js
│   └── TrailRunning.js
├── front-end/
│   ├── HTML/                        # 12 telas do sistema
│   ├── CSS/                         # Estilos globais e por tela
│   ├── JS/                          # Views (ligam a tela aos controllers)
│   ├── data/                        # JSONs mockados (atletas e competições)
│   └── assets/                      # Imagens
├── docs/
│   └── banner.svg
└── README.md
```

---

## 🚀 Como executar

> **Pré-requisito:** [Visual Studio Code](https://code.visualstudio.com/) com a extensão **Live Server**.
> O sistema usa `fetch` e módulos ES, por isso **não funciona abrindo o HTML direto (`file://`)**.

```bash
# 1. Clone o repositório
git clone https://github.com/Lleozinnn/sistemaGerenciamentoCorridas.git

# 2. Entre na pasta
cd sistemaGerenciamentoCorridas

# 3. Abra no VS Code
code .
```

4. Clique com o botão direito em `front-end/HTML/consultarCompeticoes.html` e escolha **Open with Live Server**.

Na primeira execução, os dados de `front-end/data/` são copiados para o `localStorage`. Para voltar ao estado inicial, limpe o armazenamento no navegador: `F12` → `Application` → `Local Storage` → `Clear`.

---

## 🛣️ Próximos passos

- [ ] Implementar a validação real de CPF (`Atleta.validarCPF`)
- [ ] Adicionar novas modalidades, como **Maratona**
- [ ] Persistir os dados em um back-end com banco de dados
- [ ] Incluir gráficos nos relatórios
- [ ] Testes automatizados para as regras de inscrição

---

## 🔗 Links do projeto

| Recurso | Link |
|---|---|
| 📌 Quadro no Trello | [Trello](https://trello.com/b/i2asG3eO/projeto-integrador-ifes-tsi-2026-2) |
| 🎨 Protótipo no Figma | [Figma](https://www.figma.com/proto/UmpdsFO05jHmeLrGRYb9hW/Projeto-Integrador-Ifes-TRI2?node-id=79-9&t=GC6vLo7vLho6nUU2-1) |
| 📊 Diagrama de classes (UML) | _adicionar link_ |

---

## 👥 Equipe

<div align="center">

| Integrante |
|:---:|
| **Leonardo Silva Beling** · [@Lleozinnn](https://github.com/Lleozinnn)|
| **Gabriel Zanotti Ratunde Westfal** · [@gabrielwestfal](https://github.com/gabrielwestfal) |
| **Miguel Perini Broetto** · [@Miguelbroetto](https://github.com/MiguelBroetto)|
| **José Henrique Pereira Loose** · [@Josecra](https://github.com/Josecra)|

**Professores:** Archimedes Detoni (POO) · Bruno Clemente (Análise de Sistemas e UX Design)

</div>

---

<div align="center">

Feito com 💚 por estudantes do **Ifes** · Tecnologia em Sistemas para Internet · 2026/02

</div>
