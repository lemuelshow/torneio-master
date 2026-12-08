# Torneio de Futevôlei — Categoria Master

Sistema de gestão de torneios conforme o documento de regras de negócio da
TC Tecnologia (v1.1): base única de atletas, **vários campeonatos**, inscrições,
categorias, dois sorteios, classificação, súmulas em PDF, mata-mata e um
dashboard financeiro consolidado.

Cada campeonato tem o seu próprio fluxo guiado, em cinco etapas:

`Participantes → Fase de grupos → Classificação e súmulas → 2º sorteio (duplas) → Chave final`

O botão de avanço faz o trabalho da etapa atual para todas as categorias:
sorteia os grupos, fecha a classificação, sorteia as duplas e monta a chave.
Também dá para voltar uma etapa — o que a etapa anterior produziu é preservado.

Na chave final, com o campeão definido, aparecem dois botões: **"Encerrar
torneio"** e **"Etapa Duplas Fechadas"**. O segundo abre, dentro do mesmo
torneio, uma **2ª etapa** no formato de duplas fechadas (veja
[Etapa de Duplas Fechadas](#etapa-de-duplas-fechadas)).

**O banco de dados é uma planilha Excel local:** `dados/torneio.xlsx`. O
sistema roda num PC só (localhost), não depende de internet, e o arquivo pode
ser aberto e editado à mão entre uma operação e outra. O botão **"Atualizar"**,
no canto superior direito, relê o arquivo depois de uma edição manual.

> As gravações entram numa fila e são feitas uma de cada vez — nada se perde
> mesmo com cliques seguidos ou várias abas abertas.

## Rodar (localhost)

**Jeito simples:** dê dois cliques em **INICIAR.bat**. Ele confere o Node, instala
as dependências na primeira vez, gera o build, escolhe uma porta livre a partir
da 3000, abre o navegador e avisa se o Excel estiver aberto. Para parar, feche a
janela preta ou aperte Ctrl+C.

**Pela linha de comando:**

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

O arquivo local é criado no primeiro acesso, já formatado. Para apontar para
outro arquivo, defina `PLANILHA` com o caminho completo.

> Feche o arquivo no Excel antes de operar pelo sistema. Com
> o arquivo aberto o Windows bloqueia a gravação — nesse caso o sistema mostra
> *"A planilha está aberta no Excel. Feche o arquivo e tente de novo."* e não
> perde a operação.

## Telas

| Rota | Função |
|---|---|
| `/` | Campeonatos: lista, criação e progresso de cada um no fluxo |
| `/campeonatos/[id]` | Fluxo completo do campeonato, etapa por etapa |
| `/financeiro` | Dashboard: faturamento por campeonato, entrada por mês e pendências |
| `/financeiro/[id]` | Financeiro de um torneio: lançamento das 4 parcelas de cada inscrito |
| `/atletas` | Base de atletas: nome, nascimento, sexo, lado (D/E/Ambos), telefone, uniforme |
| `/config` | Organização, padrões de novos campeonatos e faixas de categoria |

Dentro de `/campeonatos/[id]`, cada etapa tem o seu painel:

| Etapa | O que dá para fazer |
|---|---|
| Participantes | Selecionar atletas da base ou cadastrar um novo já inscrevendo (o pagamento fica no Financeiro) |
| Fase de grupos | Ver os grupos, trocar atletas de vaga, **excluir um atleta do grupo** (ícone de lixeira), lançar os placares dos 3 jogos |
| Classificação e súmulas | Conferir a ordenação, **ajustar a classificação à mão** e **baixar as súmulas em PDF** (geral ou por categoria) |
| 2º sorteio — duplas | Duplas fixas do Ouro e da Prata, com opção de sortear de novo e **súmulas em PDF por divisão** |
| Chave final | Mata-mata com bye, lançamento de placar e campeão de cada divisão |

## Identidade visual

O escudo **Futevôlei Master Brasil** (`LOGOPNG.png`, na raiz do projeto) define a
paleta: azul-marinho profundo do escudo, dourado das estrelas e verde-bandeira.
O fundo escuro da arte foi removido, então a logo aparece limpa tanto no menu
escuro quanto no papel da súmula.

- `public/logo.png` — escudo recortado, usado no menu, no painel e nas súmulas
- `app/icon.png` — favicon gerado do mesmo escudo
- A faixa verde/dourado/azul aparece no topo e no menu como assinatura da marca

## Estrutura da planilha

| Aba | Tipo | Conteúdo |
|---|---|---|
| **Leia-me** | referência | Como a planilha funciona e as regras aplicadas |
| **Config** | entrada | Organização e padrões de novos campeonatos (valor, atletas por grupo) |
| **Faixas** | entrada | Categorias por sexo e faixa de idade |
| **Campeonatos** | entrada | Um por linha: nome, data, local, valor, etapa atual |
| **Atletas** | entrada | Base única, reaproveitada por todos os campeonatos |
| **Participantes** | entrada | Inscrição por campeonato: 4 parcelas com SIM/NÃO e data |
| **Grupos** | entrada | Composição dos grupos e a posição manual da classificação, editáveis à mão |
| **Jogos** | entrada | Confrontos da fase de grupos e placares |
| **Classificação** | calculada | Reescrita pelo sistema a cada gravação |
| **Duplas** | entrada | Duplas fixas do 2º sorteio |
| **Mata-Mata** | entrada | Chave, placares e vencedores |

Cabeçalho congelado, filtro automático, datas como data de verdade e valores em
R$ — a planilha é para ser usada, não só lida por máquina.

## Regras implementadas

**Idade e categoria.** A idade vale **na data da competição**, não hoje: quem
tem 49 no cadastro e completa 50 até o evento é enquadrado no 50+. As faixas
saem da aba Faixas (padrão 40–49, 50–59, 60–69, 70+ e Feminino 40+).

**Filtro por categoria.** Ao inscrever (atletas no sorteio, duplas no
torneio de duplas), escolher a categoria primeiro faz a lista mostrar só quem
cabe nela na data do torneio: no 40+, homens de 40 a 49; no Feminino, mulheres
de 40 anos para cima, sem limite. A data de nascimento é obrigatória no
cadastro, e a Base de atletas avisa quem ainda está sem ela.

**Inscrição.** Sempre 4 parcelas, com situação individual (`2/4`), total pago e
saldo por atleta — **por campeonato**. O mesmo atleta pode estar em vários
campeonatos com pagamentos independentes, e um atleta inscrito em algum
campeonato não pode ser excluído da base. O lançamento das parcelas vive só no
Financeiro: a etapa de Participantes cuida de quem entra no torneio.

**Financeiro.** O dashboard soma tudo: previsto, recebido e a receber por
campeonato, entrada mês a mês (pela data de cada parcela) e a lista de quem
está pendente, ordenada pelo maior saldo em aberto, com telefone de contato.
Clicando no torneio abre a tela dele, onde as parcelas são marcadas uma a uma
(ou de quatro em quatro, no botão Quitar) — com o cadeado travado por padrão
para ninguém baixar parcela sem querer.

**1º sorteio — grupos.** Grupos de 4 buscando **2 D + 2 E**. Atletas marcados
como **Ambos** entram como curinga para fechar as vagas. Falta de equilíbrio
**não bloqueia** o sorteio: o sistema forma os grupos, avisa o desvio e deixa o
operador ajustar. A composição é editável vaga por vaga, e grupos que mudam têm
os jogos refeitos (com aviso de que os placares zeram).

**Fase de grupos.** Sem dupla fixa: **3 jogos por grupo**, cada atleta joga uma
vez com cada um dos outros três como parceiro (AB×CD, AC×BD, AD×BC).

**Classificação.** Soma de vitórias e, no desempate, número de pontos (depois
saldo e nome). Saída de 1º a 4º. **1º e 2º → Ouro; 3º e 4º → Prata.**
O botão **"Editar classificação"** abre as setas de subir/descer em cada grupo:
a ordem salva à mão passa a valer por cima do cálculo — inclusive para definir
quem vai ao Ouro e à Prata — e fica gravada na coluna *Posição manual* da aba
Grupos, até o operador voltar o grupo ao automático. Mexer na composição do
grupo (trocar, adicionar ou excluir um atleta) derruba o ajuste daquele grupo,
porque os jogos são refeitos.

**2º sorteio — duplas fixas.** Os classificados são separados por lado dentro da
divisão e sorteados de novo. O pareamento evita repetir a dupla do mesmo grupo.
Se faltar D ou E entre os classificados, formam-se duplas do mesmo lado com
aviso — ninguém que classificou fica fora.

**Mata-mata.** Cruzamentos até a final; quando o número de duplas não fecha
potência de 2, as sobrantes avançam direto (bye) e o sistema recusa placar em
confronto sem as duas duplas. O vencedor de cada jogo é levado à fase seguinte
automaticamente. Placar aceita só números inteiros de 0 a 99, e empate no
mata-mata é recusado.

**Duplas fechadas — grupos e corte.** Grupos **sempre de 3 duplas**. Quando o
total não fecha em múltiplo de 3, a sobra completa grupos de 4 — 7 duplas viram
2 grupos (3 e 4), 10 viram 3 grupos (3, 3 e 4). Cabeças
de chave ficam em grupos diferentes. No corte **"1º e 2º + melhores 3º"** a
chave tem o menor tamanho potência de 2 que caiba todos os 1º e 2º, e os
melhores 3º entram só para completar as vagas que sobram (3 grupos → 6 + 2
melhores 3º = chave de 8). No corte **"só o 1º"** com um grupo só, a final é
entre o 1º e o 2º.

**Travas por etapa.** Cada etapa só aceita alterações enquanto o torneio está
nela: depois do sorteio dos grupos não se inscreve nem remove participante
pela lista, com a chave em andamento não se mexe em placar de grupo, e torneio
encerrado não aceita mais placar. A fase de grupos não avança se algum grupo
ficou sem jogos (ex.: sobra de atleta num grupo incompleto). "Voltar etapa",
"Sortear novamente" e "Refazer chave" pedem confirmação, porque apagam o que
foi lançado depois.

**Súmulas.** Uma folha por grupo, com escudo no cabeçalho, faixa da bandeira e
linhas de assinatura. Na **fase de grupos** a folha é só a lista de jogos, para
o operador conduzir a rodada no papel. Na **classificação** a mesma folha abre
com os atletas do grupo já com vitórias, pontos, saldo e divisão apurados, e o
PDF termina com uma página de classificação geral. No **2º sorteio** sai a
súmula da segunda fase: uma folha por divisão (Ouro e Prata) com as duplas
fixas, os grupos de origem e os confrontos da chave — em branco, já na
estrutura certa, enquanto o mata-mata não foi montado.

## Etapa de Duplas Fechadas

Depois que a chave final do torneio de sorteio tem campeão, o botão **"Etapa
Duplas Fechadas"** (ao lado de "Encerrar torneio") abre a 2ª etapa:

- A página do torneio ganha duas abas: **1ª etapa · Sorteio**, concluída e
  travada para consulta, e **2ª etapa · Duplas fechadas**.
- Na 2ª etapa o operador monta as duplas com quem jogou o torneio **ou com
  atletas novos** (cadastro na própria tela), e segue o mesmo fluxo do formato
  de duplas fechadas: grupos → classificação → chave final → encerrar.
- **Sem cobrança:** a inscrição já foi paga no torneio, então a 2ª etapa não
  aparece no Financeiro nem na lista de torneios.
- **Desfazer:** enquanto a 2ª etapa estiver na inscrição das duplas, o botão
  "Desfazer etapa de duplas fechadas" apaga a etapa e o torneio volta para a
  chave final. Excluir o torneio leva a 2ª etapa junto.

Na planilha, a 2ª etapa é uma linha da aba Campeonatos (nome com o sufixo
"· Duplas fechadas") com a coluna **Etapa do torneio (ID)** apontando para o
torneio principal; grupos, jogos, duplas e mata-mata dela usam o ID dessa linha.

## Pendências do documento

- **60+**: o documento pede validar o limite superior. Aqui está 60–69 com uma
  faixa 70+ separada — ajustável na aba Faixas sem tocar no código.
- **Feminino**: idade mínima 40 e sem subdivisão, também configurável.
- **3º e 4º lugares**: o PDF marca como pendente; implementado como **Prata**,
  conforme o áudio original do cliente.

## Estrutura do código

```
lib/
  tipos.ts             modelo de dados
  excel.ts             esquema das abas + leitura/escrita do arquivo local (.xlsx)
  armazenamento.ts     ponto único de leitura/gravação do estado
  fila.ts              fila de gravação (uma ação de cada vez)
  regras.ts            idade, categoria, sorteios, jogos, classificação, chave, etapas
  financeiro.ts        consolidação do dinheiro (previsto, recebido, pendências, meses)
  pdf.ts               súmulas da fase de grupos, do 2º sorteio e classificação em PDF
  cliente.tsx          estado no navegador e chamadas à API
components/
  etapas/      um painel por etapa do campeonato
app/
  api/estado    GET  — lê o estado do arquivo local
  api/acao      POST — todas as operações, cada uma regravando o estado inteiro
  api/planilha  GET  — gera e baixa um .xlsx com os dados atuais
```
