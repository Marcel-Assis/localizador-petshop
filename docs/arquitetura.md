# Arquitetura proposta

## Ambiente e objetivo
Um computador, cerca de 100–300 medicamentos além de produtos. Estantes regulares lado a lado cobrindo uma parede, dois balcões expositores à frente com prateleiras internas. Na área de medicamentos, produtos visíveis frontalmente, sem divisórias físicas, densidade variável. Há outras prateleiras com fraldas, rações, petiscos e alimentos congelados. O mapa abrange qualquer setor do petshop; não presumir a disposição das demais áreas. Não alterar disposição real. Localizar em segundos sem afirmar disponibilidade de estoque.

## Interface e fluxos
- Localizador: busca permanente, visão geral por setores, panorama 2D de cada setor (incluindo parede e balcões de medicamentos), resultados e detalhe ampliado. Busca global entre setores, mesmo quando outro setor está aberto. Sem planta baixa obrigatória nem 3D.
- Visualização híbrida aprovada: nomes/dosagens quando legíveis, detalhes no foco/clique/hover, destaque por cor, contorno e texto. Blocos proporcionais e cores opcionais de referência. Zoom preserva geometria.
- Busca por nome, princípio ativo, fabricante, dosagem, categoria e código; normalização de acentos e unidades, exatas antes de parciais, aproximações rotuladas, sem seleção automática de correspondência aproximada.
- Localização: nome do setor, nome da estrutura, prateleira de cima para baixo, posição horizontal, vizinhos quando conhecidos; listar todas as localizações. Espaço virtual não é divisória física.
- Catálogo: CRUD, duplicação, cadastro sequencial e em massa com prévia, itens sem localização, edição rápida de preço, filtro sem preço, atualização em massa com prévia e histórico. Modo operacional separado do editor.
- Editor universal: criar, renomear, ordenar e excluir setores; adicionar, duplicar, mover e configurar estruturas (estante, balcão, expositor, freezer vertical/horizontal ou tipo livre), dimensões relativas, prateleiras/compartimentos, espaços flexíveis e vazios, movimentação/redimensionamento por mouse e controles acessíveis. Modelos iniciais editáveis, nunca restrições. Setor inicialmente vazio; nenhuma quantidade fixa de setores, estruturas ou prateleiras. Vários itens por espaço sem limite artificial. Freezer horizontal pode usar vista superior; demais estruturas inicialmente frontais, com orientação configurável. Alimentos congelados são itens comuns do catálogo; não há monitoramento de temperatura.
- Excluir espaço/estrutura/setor exige realocação ou retirada dos vínculos, nunca exclusão automática do catálogo. Desfazer/refazer, confirmar ações destrutivas. Cadastro direto pelo mapa cria espaço/vínculo internamente.

## Modelo JSON (proposta)
Arquivo único: schemaVersion, revision, updatedAt, settings, sectors, structures, shelves, spaces, items, placements, priceHistory. Identificadores estáveis e referências validadas.
- sectors: id, name, order, color (opcional). Setores definidos pelo usuário, independentes de categorias de produtos.
- structures: id, sectorId, type (shelf/counter/display/freezerVertical/freezerHorizontal/custom), customTypeLabel (opcional), name, row (identificador de faixa visual configurável, exemplos wall/front), order, relativeWidth, relativeHeight, position, color, view (front/top). Mover estrutura entre setores preserva IDs, prateleiras e vínculos. Duplicar cria novos IDs e estrutura vazia por padrão; copiar associações exige escolha explícita.
- shelves representam também níveis e compartimentos de estruturas não convencionais; nomes livres.
- shelves: id, structureId, order, relativeHeight, name.
- spaces: id, shelfId, order, relativeWidth, color, label. Sem associações = vazio.
- items: id, type (medicine/product), name, strength, activeIngredient, manufacturer, category, presentation, barcode (string), notes, referenceColor, priceCents (inteiro não negativo ou null), priceUpdatedAt (ISO ou null), updatedAt.
- placements: id, itemId, spaceId; par item/espaço único; múltiplas localizações.
- priceHistory: itemId, oldPriceCents, newPriceCents, changedAt. Apenas alterações efetivas.
- Nome/tipo obrigatórios; outros campos opcionais. Diferenciar apresentações, inclusive peso/volume/tamanho e sabor quando aplicável; reutilizar presentation e strength ou atributo de variação opcional, sem campos obrigatórios por categoria. Preço em BRL por apresentação cadastrada; zero diferente de desconhecido. Não inferir preço ou dados farmacológicos.

## Persistência
JSON único local, scripts clássicos defer, sem fetch de arquivo local ou módulos ES que exijam servidor. Validar File System Access no Chrome/Edge em file://, permissões, gravação e reabertura; fallback de seletor de arquivo e download explícito. Não prometer salvamento automático sem autorização.
Validar versão, IDs, referências, dimensões e preços antes de carregar/salvar. Arquivo inválido não substitui estado. Confirmar gravação somente após sucesso, avisar pendências. Backup antes de importação/restauração e alterações estruturais relevantes; automático apenas com pasta autorizada; alternativa manual. Testar restauração. Avaliar concorrência de abas e IndexedDB auxiliar, nunca fonte principal ou localStorage exclusivo.
Dados reais em pasta separada fora do Git, backups em mídia separada. Atualizar código sem sobrescrever dados. Repositório público.

## Fora do escopo
Login, sincronização, estoque, vendas, emissão fiscal, IA, 3D, telemetria, CDN, APIs externas. Fotos e leitor de código de barras são evoluções possíveis.

## Pendências
Dimensões e contagem de prateleiras na implantação; lado de observação dos balcões; configuração real dos demais setores e formatos dos equipamentos de congelados; nome definitivo; teste do salvamento no computador real. Histórico e edição em massa de preços ajustáveis após validação.
