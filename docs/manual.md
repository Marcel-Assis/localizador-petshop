## Armazenamento externo (a partir da versão 1.0.7)
O aplicativo e os dados são independentes. Crie uma pasta permanente, por exemplo Documentos/Pet Localiza Dados, fora de todas as versões do aplicativo. Se já usa uma versão anterior, feche-a após confirmar Salvo, faça uma cópia de segurança e copie uma única vez todo o conteúdo da antiga pasta db (petshop.json e backups/) para a pasta permanente. Abra a versão nova, clique em Conectar catálogo e escolha diretamente a pasta permanente. Confira os cadastros e a mensagem Salvo antes de desativar a instalação antiga. Não mantenha duas cópias de trabalho simultaneamente. Nas atualizações seguintes, não mova nem substitua os dados: autorize a mesma pasta, se necessário. O navegador tenta lembrar a pasta dentro da mesma origem; file:// em outro caminho pode exigir nova seleção. Criar novo catálogo é uma ação separada, aceita somente pasta vazia e exige confirmação; não use para abrir dados existentes. Nenhum arquivo antigo é apagado ou migrado automaticamente. O modo piloto usa uma pasta de dados descartável e separada.

# Manual de utilização — Pet Localiza

**Versão de desenvolvimento. Use apenas dados fictícios até concluir o roteiro de validação.**

## Instalação e primeiros passos
1. Baixe o ZIP do repositório e extraia em uma pasta do aplicativo, por exemplo C:\PetLocaliza\app.
2. Crie outra pasta para os dados, por exemplo C:\PetLocaliza\dados. Não coloque dados na pasta de código.
3. Abra index.html no Chrome ou Edge. Clique em Conectar catálogo para abrir dados existentes ou Criar novo catálogo para uma pasta vazia.
4. Ative Salvamento automático se disponível; caso contrário, utilize Salvar na pasta. A exportação manual é alternativa, mas um download solicitado não confirma a gravação.
5. Não mova os dados para dentro do repositório público. Não publique preços, fotos ou cadastros do estabelecimento.

## Configurar o espaço físico
Abra a aba Organização. Crie um setor com nome livre (um único setor basta). Adicione estantes, balcões ou outros tipos. Arraste cada estrutura na planta; use a alça azul, rotação e campos numéricos para ajustar dimensões. A linha verde indica a face de acesso. Adicione referências como parede, porta e entrada com nome, posição e dimensões; são apenas visuais, sem produtos associados. Use +, −, setas e Ajustar para navegar na planta.
Selecione uma estrutura e adicione prateleiras e espaços. Ajuste dimensões relativas e ordem. Não é necessário separar categorias. Para modificar dimensões do setor, use Aplicar setor; referências e estruturas fora da planta são rejeitadas.

## Cadastro e imagens
Na aba Catálogo, clique em Novo produto, informe nome, tipo e apresentação/dosagem, preço (ex.: 19,90) e dados opcionais. Para cadastrar pelo editor, selecione prateleira e Cadastrar em novo espaço ou selecione um espaço existente e Cadastrar produto neste espaço. Marque Continuar cadastrando neste local para repetir. O novo espaço fica ao final da prateleira.
Para foto, pressione Win+Shift+S, selecione a captura e cole Ctrl+V dentro do cadastro. Confira a embalagem. Pode recortar arrastando na imagem e aplicando o recorte, ou selecionar arquivo. Não há campos de coordenadas do recorte; arraste na foto e confirme. Confirme o cadastro para preservar a alteração. Não confie somente na foto para distinguir medicamentos.
Cadastro em massa: um nome completo por linha, com revisão antes de aplicar. Preços em massa: confira e confirme a alteração.

## Atendimento
A aba Localizar é a tela inicial, somente de consulta. F2 volta à busca, Esc limpa. Pesquise nome, dosagem, fabricante, princípio ativo ou código de barras. Localizar abre a planta e a prateleira com destaque, preço e foto. Confirme apresentação e dosagem. Sugestões de grafia não são substituições farmacológicas. O sistema não informa estoque disponível.
Na aba Catálogo, use Sem localização para conferir produtos sem vínculos. Abra o produto e escolha Adicionar localização. Para mudar a posição, use Realocar localização selecionada; outras localizações continuam intactas. No editor é possível mover todas as associações de um espaço para outro. Se houver duplicidade de vínculo, o lote é rejeitado integralmente.
Arquive produtos fora de uso; reative pelo filtro Arquivados. O catálogo conserva dados e vínculos. Excluir uma estrutura ou espaço não apaga os produtos; confira o impacto e a lista Sem localização. Desfazer/refazer atua sobre os últimos 30 estados da sessão.

## Salvamento, recuperação e atualizações
Em Configurações, gerencie arquivos, backups e salvamento automático. Confirme o status de gravação, especialmente antes de fechar. Se houver erro, não reinicie ou sobrescreva imediatamente: exporte a cópia pendente. A central de backups apresenta revisões, tamanho, validade e retenção sugerida; pode exportar uma cópia individual. Nenhuma cópia é apagada automaticamente. Faça cópias em outro dispositivo.
Se o JSON principal estiver válido e sem edições pendentes, a restauração preserva a versão anterior. Se estiver corrompido, abra uma cópia independente e vincule uma pasta vazia distinta. O original permanece intacto. Rascunhos recuperáveis são auxiliares e não substituem o JSON.
Para atualizar o código, feche o aplicativo após salvar e conferir backup. Extraia uma nova versão do código em outra pasta e abra os dados existentes. Não sobrescreva a pasta de dados. Versões anteriores do aplicativo podem rejeitar arquivos com novas referências da planta; não remova as referências para forçar abertura.
Utilize uma aba apenas, especialmente sem Web Locks. Não apague o arquivo principal nem backups manualmente enquanto houver gravações.

## Antes da implantação
Execute [validação de navegador](validacao-navegador.md) e registre resultados. Ainda não há aprovação operacional nem teste completo de disco/clipboard no computador alvo. O aplicativo não garante proteção contra falha física do disco; mantenha cópia externa.

Na Organização, use Quantidade de níveis e Espaços por nível para criar a estrutura em lote. Em cada nível, + Produto cadastra em novo espaço e Associar existentes permite pesquisar e selecionar vários produtos já cadastrados, criando um espaço por item selecionado. O campo de localização inicial do cadastro também permite escolher um espaço existente ou um novo espaço na prateleira. A paleta de cor permite escolher padrões, sem cor ou cor personalizada, sem digitar código.

## Organização guiada e consulta
Na aba Organização, clique em + Criar estante ou estrutura, informe o nome e número de prateleiras. Se não houver ambiente, Loja é criado automaticamente. Selecione uma prateleira e clique em + na posição desejada: antes, entre ou depois dos produtos. Escolha cadastrar novo produto ou selecionar existentes. Clique em uma posição existente para compartilhar aquela posição; para inserir ao lado, use o +. A ordem e IDs dos demais produtos são mantidos. Personalizações e planta estão nos painéis expansíveis. Na tela inicial, digite a pesquisa: resultado único normal abre localização automaticamente; resultados múltiplos ou sugestões exigem escolha. Preço e posição são explícitos. Continue usando dados fictícios até validação operacional.

## Interface v2 e salvamento automático
No primeiro uso, Começar configuração solicita uma vez o local dos dados e cria o catálogo. Depois, criar estantes/prateleiras, cadastrar, editar, mover ou remover uma associação e desfazer iniciam gravação automática após confirmação da operação. Aguarde o indicador Salvo antes de fechar; falha interrompe autosave e preserva o rascunho, consulte o aviso. Não é necessário clicar em salvar em lote. O navegador pode pedir nova autorização ao reabrir o catálogo. Experimentar sem configurar e Importar JSON abrem rascunhos independentes: use Configurações > Definir local de salvamento (local vazio) ou exporte. Sem Web Locks não habilitamos autosave, use uma única aba e gravação manual. Na Organização, selecione a estante e a prateleira por seus cartões, clique em + Adicionar produto ou no + entre itens. Selecione um item existente para mover ou remover somente a associação. Tema pode ser alternado no cabeçalho ou escolhido em Configurações.

## Consulta em painel operacional
Na home, pesquise na coluna esquerda ou selecione um produto da lista alfabética. A coluna central mostra a prateleira e a planta; a direita exibe foto, preço e caminho físico. Os painéis rolam independentemente no desktop. A lista permanece visível mesmo com resultado único. Sugestões aproximadas exigem escolha explícita. Em telas menores, os painéis se reorganizam.

## Estante completa
Em Localizar, a estante aparece de cima para baixo com todos os níveis, inclusive vazios. O nível do produto recebe a marca AQUI; a posição é destacada e numerada. A planta fica abaixo; para estantes muito altas, role a coluna central, não a estante. Na Organização, selecione o nível na prévia vertical para editar suas posições abaixo. A prévia mostra quantos produtos e os nomes abreviados, preservando a ordem cadastrada. A visualização compacta é esquemática, não representa escala física exata.

## Dados no projeto e planta lateral
Selecione Conectar catálogo e autorize a pasta permanente que contém petshop.json. Veja as instruções de armazenamento externo acima.

## Reordenar produtos na prateleira
Na Organização, selecione a prateleira. Arraste o cartão de uma posição sobre outro para deslocá-lo e reorganizar a sequência; ou use ← / → abaixo de cada cartão. Todos os produtos que compartilham a posição se movem juntos, preservando vínculos, preço e imagem. As setas nos extremos ficam desabilitadas. A alteração é gravada automaticamente quando o catálogo está conectado. Desfazer restaura a ordem anterior. Para mover entre prateleiras, continue usando Mover.

## Edição operacional
Abra index.html normalmente. O aviso de teste e a opção de experimentar sem configurar aparecem somente com ?piloto=1. Use o modo piloto em uma cópia separada do projeto, nunca sobre o db real. Antes de usar a edição operacional com dados reais, confira a autorização, a gravação/reabertura e a recuperação no Windows e mantenha cópia externa.

### Se a conexão não concluir
Extraia o ZIP antes de abrir index.html. Selecione a pasta permanente de dados; permita gravação quando solicitado. Se a autorização expirar, use Reabrir catálogo ou Escolher outra pasta. Não apague dados para resolver erros.

## Produtos empilhados na mesma posição
Na Organização, selecione a estante e prateleira. Use + Empilhar produto em uma posição ocupada para cadastrar ou associar outro produto sem ocupar uma nova posição horizontal. Se os produtos já compartilham a posição, selecione-a e use Organizar como pilha vertical. A ordem inicial segue as associações cadastradas; ajuste ↑/↓ para corresponder à disposição física (de cima para baixo). Novos vínculos entram na base. Para transferir um produto de outra posição sem duplicar sua localização, use Mover e escolha a posição de destino; para manter múltiplas localizações, use associar. Desativar empilhamento conserva todos os produtos. A consulta destaca o produto exato e sua ordem vertical. As posições antigas não são convertidas automaticamente. Preserve db/ antes de atualizar.

### Corrigir e desfazer pilhas
Clique na posição empilhada para abrir as ações. Tirar da pilha move somente aquele produto para uma posição nova ao lado, preservando seu cadastro e vínculo. Desfazer pilha separa todos lado a lado. Remover da prateleira retira apenas o vínculo selecionado. Ao empilhar produto existente, confira a origem indicada: a movimentação preserva o vínculo e deixa a antiga posição vazia se não houver outros produtos. Manter locais existentes é uma escolha explícita para produtos realmente armazenados em vários locais. Se um produto já aparece na pilha e fora dela na mesma prateleira, o painel mostra Remover vínculo fora da pilha; confirme somente se aquela localização não existe fisicamente. Nada é deduplicado automaticamente. Nomes abreviados nos cartões têm título completo ao passar o mouse; nome completo do alvo aparece acima da estante.

## Editar e excluir no Catálogo
Pesquise o produto e use Editar para alterar dados ou foto, ou Excluir para remover o cadastro, histórico e todas as suas localizações. A confirmação informa o produto e a quantidade de vínculos. As estantes, posições e demais cadastros não são excluídos. Arquivar é alternativa para ocultar sem apagar. Desfazer e Refazer ficam disponíveis na aba Catálogo durante a sessão, com salvamento automático. Após fechar o aplicativo, utilize backups se necessário; mantenha cópia externa de db.

## Trocar prateleiras
Na Organização, selecione a prateleira de origem e clique em Trocar prateleiras. Por padrão, troque o conteúdo com a prateleira de destino: os nomes e a ordem física ficam no lugar; todos os produtos, posições e pilhas trocam de prateleira, inclusive se uma estiver vazia. A outra opção, Ordem física das prateleiras, troca os níveis dentro da mesma estante, levando nomes e conteúdo juntos. Confira a prévia e confirme. A troca é salva automaticamente e pode ser desfeita na sessão. Nenhum produto é excluído ou duplicado.

## Posições vazias
Na Organização, selecione uma prateleira. Remover posições vazias limpa todos os espaços sem produtos nela, após confirmação; Remover posição elimina apenas um espaço vazio. Os produtos permanecem na mesma ordem relativa. + Adicionar produto preenche a primeira posição vazia; o + entre cartões continua criando uma nova posição. Ao mover, empilhar ou excluir um produto, a posição de origem simples recém-esvaziada é removida automaticamente; espaços personalizados ficam disponíveis. A atualização não apaga posições antigas automaticamente. Use Desfazer durante a sessão se necessário.

## Visualização das estantes (1.0.8)
Na aba Localizar, escolha Compacta para leitura rápida em telas baixas ou Detalhada para ver as fotos cadastradas e cartões maiores. A escolha é lembrada pelo navegador quando possível; a localização e a ordem física não mudam. Os nomes longos aparecem abreviados nos cartões e completos no título ao passar o mouse. Todas as posições permanecem representadas, sem ocultar produtos em menus de excesso. A planta mantém somente as estruturas reais cadastradas. Para alterar dados físicos, utilize Organização.

## Estante simplificada (1.0.9)
Na consulta, cada posição mostra somente a primeira palavra do nome comercial. A visualização Compacta é padrão quando não há preferência anterior; Detalhada acrescenta foto pequena ou ícone. A cor verde identifica a posição localizada e o número discreto indica uma pilha ou posição compartilhada. Para conferir os produtos da pilha selecionada, abra os detalhes abaixo da estante. O nome completo continua no catálogo e ao passar o mouse. Nenhum dado é abreviado no JSON.

## Foco visual (1.0.10)
Ao localizar um produto, a estante na planta, a prateleira e a posição correta são realçadas automaticamente. As outras continuam visíveis com contraste menor. O seletor Foco permite Normal (sem atenuação), Suave, Equilibrado (padrão) ou Forte. Passe o mouse sobre uma área atenuada para ver sua intensidade original. A preferência é local ao navegador; não altera o catálogo nem as posições físicas.
