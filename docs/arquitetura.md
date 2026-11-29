# Arquitetura proposta

## Ambiente e objetivo
Um computador, cerca de 100–300 medicamentos além de produtos. Estantes regulares lado a lado cobrindo uma parede, dois balcões expositores à frente com prateleiras internas. Na área de medicamentos, produtos visíveis frontalmente, sem divisórias físicas, densidade variável. Há outras prateleiras com fraldas, rações, petiscos e alimentos congelados. O mapa abrange qualquer setor do petshop; não presumir a disposição das demais áreas. Não alterar disposição real. Localizar em segundos sem afirmar disponibilidade de estoque.

## Interface e fluxos
- Localizador: busca permanente, visão geral por setores físicos opcionais (um único setor representa todo o petshop), planta baixa 2D editável por setor com vista superior, panorama frontal opcional e detalhe ampliado de cada estrutura. Busca global entre setores, mesmo quando outro setor está aberto. Sem 3D.
- Visualização híbrida aprovada: nomes/dosagens quando legíveis, detalhes no foco/clique/hover, destaque por cor, contorno e texto. Blocos proporcionais e cores opcionais de referência. Zoom preserva geometria.
- Busca por nome, princípio ativo, fabricante, dosagem, categoria e código; normalização de acentos e unidades, exatas antes de parciais, aproximações rotuladas, sem seleção automática de correspondência aproximada.
- Localização: nome do setor, nome da estrutura, prateleira de cima para baixo, posição horizontal, vizinhos quando conhecidos; listar todas as localizações. Espaço virtual não é divisória física.
- Catálogo: CRUD, duplicação, cadastro sequencial e em massa com prévia, itens sem localização, edição rápida de preço, filtro sem preço, atualização em massa com prévia e histórico. Modo operacional separado do editor.
- Editor de planta: arrastar, redimensionar, girar, alinhar, ajustar grade opcional, zoom/pan, selecionar e organizar estruturas dentro dos limites do ambiente; avisar sobre sobreposição, permitir ajuste consciente quando necessário; controles equivalentes por teclado/campos numéricos. Elementos de referência opcionais (paredes, entrada, caixa) não recebem produtos. Edição em rascunho, salvar/cancelar e desfazer/refazer; posição e orientação não alteram catálogo ou vínculos.
- Editor universal: criar, renomear, ordenar e excluir setores; adicionar, duplicar, mover e configurar estruturas (estante, balcão, expositor, freezer vertical/horizontal ou tipo livre), dimensões relativas, prateleiras/compartimentos, espaços flexíveis e vazios, movimentação/redimensionamento por mouse e controles acessíveis. Modelos iniciais editáveis, nunca restrições. Setor inicialmente vazio; nenhuma quantidade fixa de setores, estruturas ou prateleiras. Vários itens por espaço sem limite artificial. Freezer horizontal pode usar vista superior; demais estruturas inicialmente frontais, com orientação configurável. Alimentos congelados são itens comuns do catálogo; não há monitoramento de temperatura.
- Excluir espaço/estrutura/setor exige realocação ou retirada dos vínculos, nunca exclusão automática do catálogo. Desfazer/refazer, confirmar ações destrutivas. Cadastro direto pelo mapa cria espaço/vínculo internamente.

- Imagens opcionais por produto: colar captura com Ctrl+V diretamente no cadastro/edição via evento paste, selecionar arquivo e arrastar/soltar como alternativas; prévia, substituir, remover com confirmação e recorte simples previsto. Processamento e compressão local; sem consulta externa. Foto aparece nos resultados, detalhe ampliado e espaço correspondente no mapa de estante/balcão quando houver espaço; nome/apresentação sempre visíveis no detalhe. Espaço compartilhado mostra contagem ou miniaturas, e imagem exata do resultado selecionado; não inferir identidade/dosagem da foto. Mover item não altera imagem. Ver docs/imagens.md.

## Modelo JSON (proposta)
Arquivo único: schemaVersion, revision, updatedAt, settings, sectors, structures, shelves, spaces, items, placements, priceHistory. Identificadores estáveis e referências validadas.
- sectors: id, name, order, color (opcional). Setores físicos definidos pelo usuário, independentes de categorias de produtos; nenhuma associação obrigatória de categoria a espaço/estrutura/setor. Produtos de categorias distintas podem compartilhar inclusive o mesmo espaço. Cada setor tem uma planta {width, height, elements}; dimensões em unidades lógicas proporcionais, elementos opcionais (paredes/portas/referências) sem catálogo associado.
- structures: id, sectorId, type (shelf/counter/display/freezerVertical/freezerHorizontal/custom), customTypeLabel (opcional), name, order, relativeWidth, relativeHeight, color, view (front/top), footprint {x,y,width,depth,rotation,accessSide}. Coordenadas e dimensões no referencial lógico da planta, rotação em graus; accessSide indica a face observada/acessada. Geometria da planta independente da representação interna. Mover estrutura entre setores preserva IDs, prateleiras e vínculos. Duplicar cria novos IDs e estrutura vazia por padrão; copiar associações exige escolha explícita.
- shelves representam também níveis e compartimentos de estruturas não convencionais; nomes livres.
- shelves: id, structureId, order, relativeHeight, name.
- spaces: id, shelfId, order, relativeWidth, color, label. Sem associações = vazio.
- items: id, type (medicine/product), name, strength, activeIngredient, manufacturer, category, presentation, barcode (string), notes, referenceColor, archivedAt (opcional, ISO ou null), image (null ou objeto raster embutido conforme docs/imagens.md), priceCents (inteiro não negativo ou null), priceUpdatedAt (ISO ou null), updatedAt.
- placements: id, itemId, spaceId; par item/espaço único; múltiplas localizações.
- priceHistory: itemId, oldPriceCents, newPriceCents, changedAt. Apenas alterações efetivas.
- Nome/tipo obrigatórios; outros campos opcionais. Diferenciar apresentações, inclusive peso/volume/tamanho e sabor quando aplicável; reutilizar presentation e strength ou atributo de variação opcional, sem campos obrigatórios por categoria. Preço em BRL por apresentação cadastrada; zero diferente de desconhecido. Não inferir preço ou dados farmacológicos.

## Persistência
Regras detalhadas e testes de recuperação: [integridade.md](integridade.md).
JSON único local, scripts clássicos defer, sem fetch de arquivo local ou módulos ES que exijam servidor. Validar File System Access no Chrome/Edge em file://, permissões, gravação e reabertura; fallback de seletor de arquivo e download explícito. Não prometer salvamento automático sem autorização.
Validar versão, IDs, referências, dimensões e preços antes de carregar/salvar. Arquivo inválido não substitui estado. Confirmar gravação somente após sucesso, avisar pendências. Backup antes de importação/restauração e alterações estruturais relevantes; automático apenas com pasta autorizada; alternativa manual. Testar restauração. Prevenir concorrência de abas/escritores e detectar revisão externa; IndexedDB auxiliar para recuperação de rascunhos quando disponível, nunca fonte principal ou localStorage exclusivo. Se indisponível, sinalizar e exigir exportação/gravação explícita.
Dados reais em pasta separada fora do Git, backups em mídia separada. Atualizar código sem sobrescrever dados. Repositório público.

## Fora do escopo
Login, sincronização, estoque, vendas, emissão fiscal, IA, 3D, telemetria, CDN, APIs externas. Bibliotecas locais leves permitidas por decisão do usuário; preferir SVG/Pointer Events nativos inicialmente, avaliar biblioteca de interação apenas se demonstrar benefício. Nenhuma biblioteca escolhida ainda. Fotos de referência do ambiente e leitor de código de barras são evoluções possíveis; imagens individuais de produtos fazem parte do escopo inicial.

## Pendências
Dimensões e contagem de prateleiras na implantação; lado de observação dos balcões; dimensões e orientação física das plantas; configuração real dos demais setores e formatos dos equipamentos de congelados; nome definitivo; teste do salvamento no computador real. Histórico e edição em massa de preços ajustáveis após validação.

Arquivamento reversível: produtos arquivados permanecem no JSON com preço, foto e associações, são ocultados da busca operacional padrão e podem ser reativados. A exclusão definitiva não é oferecida na UI nesta fase.

Referências: plan.elements contém {id,type,name,x,y,width,height}, com tipo wall/door/entrance/reference e retângulo dentro da planta; ID global único. Não recebem vínculos. Extensão do esquema 1: documentos anteriores válidos são aceitos; versões anteriores rejeitam elementos não vazios sem perda silenciosa. Realocar preserva ID da associação e demais vínculos; movimento coletivo deve executar dentro de transação, abortando integralmente em duplicidade.
