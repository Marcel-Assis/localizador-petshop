# Orientações de desenvolvimento
Leia docs/arquitetura.md, docs/execucao.md e docs/aceitacao.md antes de alterar o projeto. Preserve decisões e atualize o documento vivo no mesmo lote.
- HTML5/CSS3/Vanilla JS/JSON, sem servidor obrigatório, CDN ou dependência de internet. Bibliotecas leves são permitidas quando justificadas, com versão fixa, licença compatível, código local e fallback quando relevante; preferir APIs nativas. Testes podem usar página HTML local e assertions JS com fixtures fictícias.
- Priorize lotes coerentes, validações direcionadas e regressão integrada antes de release; sem CI pesada.
- Nunca versionar catálogo real, preços reais, fotos do estabelecimento ou backups, inclusive logs, fixtures e PRs. Repositório público.
- Nunca apagar cadastros por edição de layout; preservar IDs e integridade referencial. Usar textContent para dados de usuário; não interpolar dados importados em innerHTML.
- Dinheiro em centavos; null significa preço desconhecido. Não sugerir substituição farmacológica; separar sugestões aproximadas de resultados exatos.
- Documentar decisões arquiteturais e discutir mudanças relevantes. Não afirmar testes ou publicações não realizados. Código simples e comentado quando necessário.

- Não fixar setores, quantidade de estruturas, tipos de produtos, fileiras ou quantidade de prateleiras. Modelos são conveniências editáveis; mapa inicia vazio. Setores físicos, estruturas, prateleiras e espaços têm IDs estáveis; mover ou excluir setores jamais apaga produtos. A visualização de freezer horizontal pode ser superior, sem obrigar planta baixa do estabelecimento.

- Setores são ambientes físicos opcionais: um único setor é suficiente. Nunca vincular categoria a setor, estrutura, prateleira ou espaço; produtos de categorias distintas podem compartilhar o mesmo espaço. Planta editável superior por setor; detalhe frontal/superior independente.
- Geometria da planta independente de geometria interna e catálogo; arraste/rotacione/redimensione sem alterar IDs, associações ou preços. Edição em rascunho, confirmação e desfazer/refazer.
- Tratar durabilidade como bloqueio de release: seguir docs/integridade.md; testes de falhas e recuperação antes de dados reais. Nunca substituir arquivo válido com dados inválidos, vazios por erro, ou versão desconhecida. Não marcar salvo antes de fechamento e verificação. Backups não são substituídos por undo. Atualizações de código não sobrescrevem dados.

- Imagens de produtos opcionais, coladas por evento paste (Ctrl+V), arquivo ou drop; não depender de leitura assíncrona de clipboard. Não interceptar colagem textual normal. Validar raster e dimensões, reencodar localmente, manter imagem anterior em falha/cancelamento. Não aceitar SVG/HTML ou URL remota como imagem persistida. Não enviar imagens, nem versionar prints reais. Foto vinculada ao item, não à localização. Backups/exportação incluem imagens; medir impacto em 1.000 itens. Não copiar automaticamente foto entre apresentações diferentes.

- Em mudanças de código, consultar o workflow Validação leve e exigir resultado aprovado quando disponível; não confundir check vazio/pendente com aprovação. Mudanças exclusivamente de documentação não disparam o workflow. Não criar build ou CI adicional sem justificativa. Antes de piloto real, executar docs/validacao-navegador.md.

- O usuário autorizou frameworks, especialmente de design, quando trouxerem benefício demonstrável. Preservar o modo offline/file://, separação entre interface e persistência, compatibilidade dos dados e testes. Não migrar a stack inteira apenas por estética; documentar alternativa escolhida, licença e empacotamento local se houver dependência.

- Priorizar consulta na home com preço, apresentação, foto e caminho físico explícitos; não selecionar automaticamente resultados ambíguos ou aproximados. Organizar estante > prateleira > posição segundo o mundo real; criar posições implicitamente apenas por ação confirmada. Ajustes avançados separados. Preservar IDs e undo. Aplicar heurísticas de Nielsen e reduzir carga cognitiva sem recorrer a padrões manipulativos.

- Autosave é comportamento padrão após conexão segura ao local dos dados; cada transação confirmada entra na fila sem exigir salvamento em lote. Nunca indicar Salvo antes de releitura confirmada; manter pausa em falha, backups e Web Locks. Importação e modo de teste sem arquivo são cópias independentes. Tema é preferência local, não dado do catálogo.

- Home em painel operacional conforme referência do usuário: busca/lista persistentes à esquerda, localização visual central (prateleira prioritária), foto/preço/caminho à direita. Aproveitar altura do desktop sem rolagem global, preservar navegação por teclado e tema escuro, verificar resolução 1366x552 e responsividade. Não copiar funções de PDV não solicitadas.

- Consulta e organização devem preservar ordem visual física dos níveis (de cima para baixo na vista frontal). Exibir níveis vazios, destacar alvo com texto e cor, evitar rolagem dentro da representação da estante; quando necessário, rolar coluna central. Prévia vertical clicável e edição do nível selecionado separadas; não alterar ordem persistida apenas para apresentação.

- Persistir dados em pasta permanente autorizada externa ao aplicativo, contendo petshop.json e backups/. Nunca enviar catálogo real. Conectar somente catálogo existente e validado; criar separadamente com confirmação e pasta vazia. Nunca migrar, apagar ou sobrescrever automaticamente dados antigos. Lembrar handle por origem e edição; file:// pode requerer nova autorização. Atualizações substituem somente código. Home: produto à esquerda, estante ao centro, planta do ambiente à direita, sem informações de produto redundantes.

- Home fiel à referência de três colunas: cartões inteiros clicáveis, níveis com rótulo acima e faixa de posições, planta lateral, sem duplicação. Reordenação local move a posição inteira, preservando IDs e vínculos, por setas/arraste e autosave. Edição operacional padrão sem faixa de teste; modo piloto explícito em cópia separada. Não confundir aprovação CI com validação nativa Windows.

- Empilhamento vertical opcional por posição, sem migração de cadastros. Ordem interna da pilha é top-to-bottom somente após ativação explícita; produtos novos na base. Reordenar preserva IDs, associações, preços e fotos e não altera ordem horizontal. Posições compartilhadas antigas não presumem altura. Consulta destaca o item correto, não apenas a posição. Manter autosave, undo e compatibilidade v1.

- Pilhas devem manter altura compacta mesmo com nomes longos e muitas posições; sem quebra letra a letra, preservar nome completo acessível. Empilhar existente usa transferência de origem explícita ou pré-seleção inequívoca; localização adicional somente por escolha explícita. Tirar da pilha e Desfazer pilha criam posições separadas sem perder vínculos; nunca deduplicar cadastros existentes automaticamente. Testar geometria em resolução baixa e preservar autosave/undo.

- Catálogo deve oferecer Editar, Excluir (confirmação explícita de impacto), Arquivar e Desfazer/Refazer diretamente, sem depender da aba Organização. Exclusão remove apenas o produto escolhido e referências; preserva estrutura física e demais cadastros. Histórico de sessão não é recuperação permanente. Manter consulta sem controles administrativos.

- Troca de prateleiras deve ser atômica e reversível: conteúdo troca somente shelfId dos espaços (IDs, posições, pilhas e vínculos intactos), ordem física troca níveis na mesma estante. Confirmar origem/destino e mostrar impacto; sem migração automática ou cópia de produto.

- Posições vazias: limpeza explícita por prateleira ou posição, somente sem vínculos, com confirmação e renumeração estável. + Adicionar produto reutiliza a primeira vazia; + entre cartões insere. Após edição, remover apenas origens afetadas recém-esvaziadas sem personalização; não limpar dados no carregamento nem excluir espaços ocupados/arquivados. Preservar IDs, produtos, pilhas, fotos, preços, undo e autosave.

- Redesign aprovado: estante com moldura e prateleiras visuais, modo compacto/detalhado (preferência de interface, nunca no JSON), fotos reais quando cadastradas, todas as posições mantidas, nomes truncados sem quebra letra a letra (o alvo usa nome completo em até duas linhas), planta fiel à geometria real, destaque do alvo e legenda. Validar resoluções pequenas e ambos os temas. Não inventar produtos ou geometria nem substituir dados do catálogo.

- Consulta guiada: caminho em três passos (estrutura, prateleira, lugar da esquerda para a direita); somente a prateleira alvo é ampliada, com posições numeradas, e o alvo recebe destaque âmbar, seta e nome comercial completo. Demais posições usam a primeira palavra e, no modo compacto, ficam visualmente como blocos sem texto. Vizinhos imediatos com nome completo na ficha; pilha do alvo sempre visível fora da grade, de cima para baixo. Balcão usa tampo próprio. Sem texto LOCALIZADO dentro da posição; contador discreto para pilhas. Preservar tooltip, aria-current, identificação exata, modo detalhado com foto/ícone e todas as posições. Nunca alterar dados salvos por preferências de visualização.

- Foco visual da consulta: destaque progressivo estante/prateleira/posição, atenuação moderada de itens não alvo sem ocultar níveis ou posições (a ampliação da prateleira e do lugar alvo é permitida, sem alterar a geometria salva); manter rótulo AQUI, contorno e semântica aria-current. Sem pulsação contínua, sem tutorial, sem alterações na organização, catálogo ou JSON. Validar temas e densidades.

- Consulta: ficha fixa do produto selecionado abaixo da busca e acima da lista, foto maior com object-fit contain e ampliação opcional, nome completo, preço e localização ativa; fallback explícito sem foto. Não ocultar resultados nem mudar regra de seleção inequívoca; modo compacto em telas baixas, sem duplicar ficha na planta. Não persistir estado de seleção no JSON.
