## Armazenamento externo (a partir da versão 1.0.7)
O aplicativo e os dados são independentes. Crie uma pasta permanente, por exemplo Documentos/Pet Localiza Dados, fora de todas as versões do aplicativo. Se já usa uma versão anterior, feche-a após confirmar Salvo, faça uma cópia de segurança e copie uma única vez todo o conteúdo da antiga pasta db (petshop.json e backups/) para a pasta permanente. Abra a versão nova, clique em Conectar catálogo e escolha diretamente a pasta permanente. Confira os cadastros e a mensagem Salvo antes de desativar a instalação antiga. Não mantenha duas cópias de trabalho simultaneamente. Nas atualizações seguintes, não mova nem substitua os dados: autorize a mesma pasta, se necessário. O navegador tenta lembrar a pasta dentro da mesma origem; file:// em outro caminho pode exigir nova seleção. Criar novo catálogo é uma ação separada, aceita somente pasta vazia e exige confirmação; não use para abrir dados existentes. Nenhum arquivo antigo é apagado ou migrado automaticamente. O modo piloto usa uma pasta de dados descartável e separada.

# Pet Localiza (nome provisório)

Localizador visual offline de medicamentos e quaisquer produtos para petshops, com plantas editáveis de ambientes físicos e estruturas personalizáveis (estantes, balcões, expositores e freezers). Um computador, sem servidor obrigatório ou banco online; bibliotecas locais leves quando justificadas. Não é sistema de estoque ou caixa.

## Estado
Fundação executável: abra [index.html](index.html) diretamente no navegador, apenas com dados fictícios. Permite criar rascunho, adicionar setores/itens básicos, abrir pasta, salvar com backup verificado e exportar. Editor de planta e estruturas inicial, associações, desfazer/refazer e recuperação auxiliar de rascunhos disponíveis para teste. Catálogo, imagens, busca, autosave opcional, arquivamento reversível e restauração assistida implementados para testes. [Testes locais](tests/index.html) sem bibliotecas.

Protótipo isolado de [colagem de imagem de produto](prototipos/imagem.html): Ctrl+V, seleção/arraste de arquivo, prévia e exportação de teste. Use dados fictícios.

Planejamento consolidado. Prova de conceito de persistência em [prototipos/persistencia.html](prototipos/persistencia.html). Baixe o código, extraia e abra a página localmente no Chrome ou Edge; use somente dados fictícios nesta etapa.

- [Arquitetura](docs/arquitetura.md)
- [Documento vivo](docs/execucao.md)
- [Critérios de aceitação](docs/aceitacao.md)
- [Orientações para agentes](AGENTS.md)

Repositório público: somente código, documentação e dados fictícios. Mantenha dados reais e backups em pasta separada, fora da cópia do Git. Nenhuma licença de distribuição foi definida ainda.

## Catálogo e localização — versão de desenvolvimento
Abra index.html, crie ou importe um documento fictício, configure setores/estruturas e espaços. Cadastre produtos, associe nos espaços pelo editor, pesquise globalmente e clique em Localizar. Ctrl+V dentro do cadastro cola imagens; F2 foca a busca. Preço em formato 19,90. Cadastro em massa: um nome completo por linha, opcionalmente no mesmo espaço, com prévia. O mapa de localização é somente leitura. Testes de navegador, clipboard real, restauração e autosave JSON em disco real pendentes; não use dados reais.

## Armazenamento e recuperação
Abra uma pasta autorizada ou vincule um rascunho a uma pasta vazia, fora do repositório. Salve manualmente ou habilite autosave (somente com Web Locks disponível). A Central de backups valida e lista cópias; restaure na pasta atual quando o principal estiver válido e não houver alterações pendentes, ou abra uma cópia independente para exportar/vincular a pasta vazia. Em erro, preserve e exporte o rascunho antes de reabrir. Backups antigos não são excluídos automaticamente. Arquive produtos em vez de apagar. Veja [roteiro de validação](docs/validacao-navegador.md).

## Produtividade
No editor, escolha a prateleira e clique em Cadastrar em novo espaço para acrescentar um produto na ordem física ou selecione um espaço e cadastre nele. A opção Continuar cadastrando neste local mantém o fluxo sequencial; cada produto é salvo como transação independente. Zoom e pan não alteram geometria. Arraste a alça azul da estrutura selecionada para redimensionar. Sugestões de grafia só aparecem sem correspondência normal e nunca para consultas com números; não são equivalência de medicamentos. Recorte visual: arraste sobre a prévia e confirme Aplicar recorte. [Smoke opcional de navegador](tests/browser-smoke.py) requer Python Playwright e Chromium apenas no ambiente de teste, não no aplicativo.

## Operação e manual
Referências físicas editáveis (paredes, portas, entradas, referências livres), filtro Sem localização com contagem, associação direta de produtos, realocação individual ou coletiva preservando os vínculos e exportação individual de backups. Consulte o [manual de utilização](docs/manual.md). Não usar dados reais antes de validar.

## Validação de desenvolvimento
O workflow [Validação leve](.github/workflows/validacao.yml) executa o smoke em Chromium e a regressão JavaScript em PRs que alterem código/testes. Não adiciona dependências à aplicação offline. O teste nativo de pasta, clipboard do Windows, recuperação de disco e desempenho com fotos no computador alvo continuam obrigatórios antes de usar dados reais.

## Consulta em desktop
A localização selecionada aparece ao lado da lista em telas largas, e abaixo em telas menores. Nenhuma biblioteca de runtime ou alteração de dados foi introduzida. PR #7 aprovado no Chromium, incluindo OPFS e IndexedDB em origem isolada. A validação de pasta real no Windows continua necessária.

A fase de armazenamento do smoke utiliza uma origem loopback temporária exclusiva dos testes; abrir o aplicativo não requer servidor. A interface em file:// foi aprovada no run 46277383939; OPFS aprovado na execução 46277597265.

## Versão candidata ao piloto
[Baixar ZIP do commit validado](https://github.com/Marcel-Assis/localizador-petshop/archive/4784a27f25e44811521b3c94b7fb94b6c96151e1.zip) · [Roteiro de piloto Windows](docs/piloto.md). Somente dados fictícios até aprovação operacional.

## Revisão de UX após piloto
A tela inicial é Localizar. Catálogo reúne cadastro e manutenção, Organização reúne planta e prateleiras, Configurações concentra arquivos e backups. A paleta visual substitui campos HEX; o recorte é visual. A organização permite configurar níveis em lote e cadastrar/associar produtos a partir da prateleira. Consulte o manual. PR #8 aprovado no CI (46280413570), integrado à main; RC2 disponível para validação local com dados fictícios.

## RC3 — Organização guiada
PR #9 aprovado (CI 46282293742, 142 verificações e smoke integrado). Criação de estante e prateleiras conjunta, inserção visual de produtos por posição e consulta compacta com preço, foto e caminho físico. RC3 disponível para piloto fictício; validação Windows e usabilidade real ainda pendentes.

## Interface v2
Home centralizada, tema claro/escuro/automático, gestão por prateleira selecionada, movimentação para níveis vazios. Após definir o local do catálogo, cada alteração confirmada é gravada automaticamente com verificação e backup. Rascunho importado ou modo de teste exige definir local vazio ou exportar. PR #10 aprovado no CI 46283880134, inclusive autosave pela interface em armazenamento isolado. RC4 disponível; validação Windows ainda obrigatória.

## RC5 — Painel operacional
PR #11 aprovado no CI 46287465511 (142 verificações, smoke integrado). Home em três painéis com pesquisa à esquerda, prateleira/planta ao centro e foto/preço à direita. Barra de pesquisa do Catálogo corrigida nos dois temas. RC5 disponível para piloto fictício; validação Windows ainda pendente.

## RC6 — Estante completa
PR #12 aprovado (CI 46290104959), com representação vertical completa, níveis vazios, destaque do alvo, sem scroll interno, e prévia vertical na Organização. RC6 disponível para piloto fictício; validação visual e armazenamento Windows ainda pendentes.

## Edição operacional e refinamento final
PR #13 integrado (f2b0b2c). Nova home baseada na referência visual e reordenação por arraste/setas; 149 verificações de lógica e CI integrado aprovados. A edição padrão não exibe faixa de teste; use ?piloto=1 em cópia separada para testes. Não considerar a validação Windows concluída sem executá-la. Dados ficam em db/ e nunca devem ser publicados.

## Pet Localiza 1.0 — edição operacional
[Baixar código validado](https://github.com/Marcel-Assis/localizador-petshop/archive/4464e8eae11c512b817a14733c124b395c9b230c.zip) · [CI aprovado](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46292338207) · [Manual](docs/manual.md). PR #14 integrado. Abra index.html sem parâmetros. Preserve db/ e cópia externa. Antes de inserir dados reais, confirme gravação/reabertura e recuperação no Windows conforme roteiro de validação. Distribuição por ZIP de commit, sem release/tag formal.

## Pet Localiza 1.0.1 — correção de conexão
[Baixar versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/839692e69b4534e20e7b9860c0cdd943d13c3fe6.zip) · [CI aprovado](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46297854429). Corrige layout desconectado, mensagens de autorização, abertura e reconexão. Preservar db ao atualizar. Validar no Windows antes de utilizar dados reais.

## Pet Localiza 1.0.2 — produtos empilhados
[Baixar versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/c057278968c14e1b5632312d46df1522a28e9415.zip) · [CI aprovado](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46299904384). Empilhamento opcional de produtos na mesma posição, setas verticais e destaque na consulta. 162 verificações aprovadas. Compatível com os cadastros anteriores, sem conversão automática. Preserve db ao atualizar e valide no Windows.

## Pet Localiza 1.0.3 — correções de empilhamento
[Baixar versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/2766f3b275648b7e91477b5ee6c47e4ba229a63f.zip) · [CI aprovado](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46300923312). Pilhas compactas, transferência sem duplicar vínculos, retirada individual e separação completa. 176 verificações aprovadas. Nenhuma migração automática; preserve db e valide no Windows.

## Pet Localiza 1.0.4 — gerenciamento do catálogo
[Baixar versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/7a4b3694773979fa900abb164fce1e82367675cc.zip) · [CI aprovado](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46303622516). Editar e Excluir diretamente no catálogo, confirmação de impacto, Desfazer/Refazer na sessão e salvamento automático. 181 verificações aprovadas. Preserve db e valide no Windows.

## Pet Localiza 1.0.5 — troca de prateleiras
[Baixar versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/3aedee02ea6a5f2786c0f887d46921a7edef13a0.zip) · [CI aprovado](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46310968379). Troca de conteúdo entre prateleiras, inclusive de estantes diferentes, ou troca de ordem física na mesma estante. Preservação dos cadastros, posições e pilhas, prévia, confirmação, autosave e desfazer. 195 verificações aprovadas. Preserve db e valide no Windows.

## Pet Localiza 1.0.6 — posições vazias
[Baixar versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/bcc2a6ef55ca93ff4b32ee70448e659ab95360b0.zip) · [CI aprovado](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46316891325). Limpeza individual/coletiva, reaproveitamento de espaços vazios, retirada de origens simples recém-esvaziadas e desfazer. 205 verificações aprovadas. Preserve db e valide no Windows.

## Pet Localiza 1.0.7 — dados externos
[Baixar versão validada](https://github.com/Marcel-Assis/localizador-petshop/archive/e8cda423fdd8bc8de94a47e05e2b66e663c20096.zip) · [CI aprovado](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46635208921). Conecte a pasta permanente que contém petshop.json e backups, fora da instalação. Não copie dados a cada atualização; consulte o manual. Windows nativo ainda não validado.

## Pet Localiza 1.0.8 — redesign e armazenamento externo
[Baixar versão validada](https://github.com/Marcel-Assis/localizador-petshop/archive/bfbd715e8c6c6a81f6d58f80785e4d720c0a3571.zip) · [CI aprovado e capturas](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46638359150). 205 verificações aprovadas. Modos compacto/detalhado, moldura e prateleiras, planta enquadrada e dados permanentes fora do aplicativo. Siga a transferência única descrita acima, sem substituir os dados nas atualizações seguintes. Validação Windows nativa pendente.

## Pet Localiza 1.0.9 — estante minimalista
[Baixar versão validada](https://github.com/Marcel-Assis/localizador-petshop/archive/7e52da99f710b7e22ba4135357a16fac0200b1cf.zip) · [CI aprovado e capturas](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46642988989). Primeira palavra do nome comercial, cartões uniformes, contador de pilha discreto, modo detalhado com miniaturas. 205 verificações aprovadas. Conecte a mesma pasta permanente de dados, sem copiar o JSON. Windows nativo ainda não validado.


## Pet Localiza 1.0.10 — foco visual (em validação)
A consulta atenua visualmente os produtos fora da prateleira e os vizinhos imediatos, destacando o cartão procurado com contorno, a prateleira com AQUI e a estante na planta. Todos os espaços permanecem visíveis, sem alterar dimensões ou cadastros. Compatível com a pasta externa de dados. A versão só é considerada aprovada após o CI.


## Pet Localiza 1.0.11 — ficha do produto selecionado (em validação)
A coluna esquerda passa a mostrar a embalagem cadastrada em tamanho maior, nome completo, preço e localização do item selecionado. Clique na foto para ampliar. Busca e resultados continuam acessíveis; não altera o formato do catálogo nem a pasta externa de dados.
