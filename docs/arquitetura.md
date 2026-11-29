# Arquitetura proposta

## Ambiente e objetivo
Um computador, cerca de 100–300 medicamentos além de produtos. Estantes regulares lado a lado cobrindo uma parede, dois balcões expositores à frente com prateleiras internas. Produtos visíveis frontalmente, sem divisórias físicas, densidade variável. Não alterar disposição real. Localizar em segundos sem afirmar disponibilidade de estoque.

## Interface e fluxos
- Localizador: busca permanente, panorama 2D da parede e balcões, resultados e detalhe ampliado. Sem planta baixa nem 3D.
- Visualização híbrida aprovada: nomes/dosagens quando legíveis, detalhes no foco/clique/hover, destaque por cor, contorno e texto. Blocos proporcionais e cores opcionais de referência. Zoom preserva geometria.
- Busca por nome, princípio ativo, fabricante, dosagem, categoria e código; normalização de acentos e unidades, exatas antes de parciais, aproximações rotuladas, sem seleção automática de correspondência aproximada.
- Localização: nome da estrutura, prateleira de cima para baixo, posição horizontal, vizinhos quando conhecidos; listar todas as localizações. Espaço virtual não é divisória física.
- Catálogo: CRUD, duplicação, cadastro sequencial e em massa com prévia, itens sem localização, edição rápida de preço, filtro sem preço, atualização em massa com prévia e histórico. Modo operacional separado do editor.
- Editor universal para estantes e balcões: ordenar estantes, posicionar balcões, dimensões relativas, prateleiras, espaços flexíveis e vazios, movimentação/redimensionamento por mouse e controles acessíveis. Vários itens por espaço sem limite artificial.
- Excluir espaço/estrutura exige realocação ou retirada dos vínculos, nunca exclusão automática do catálogo. Desfazer/refazer, confirmar ações destrutivas. Cadastro direto pelo mapa cria espaço/vínculo internamente.

## Modelo JSON (proposta)
Arquivo único: schemaVersion, revision, updatedAt, settings, structures, shelves, spaces, items, placements, priceHistory. Identificadores estáveis e referências validadas.
- structures: id, type (shelf/counter), name, row (wall/front), order, relativeWidth, relativeHeight, position, color.
- shelves: id, structureId, order, relativeHeight, name.
- spaces: id, shelfId, order, relativeWidth, color, label. Sem associações = vazio.
- items: id, type (medicine/product), name, strength, activeIngredient, manufacturer, category, presentation, barcode (string), notes, referenceColor, priceCents (inteiro não negativo ou null), priceUpdatedAt (ISO ou null), updatedAt.
- placements: id, itemId, spaceId; par item/espaço único; múltiplas localizações.
- priceHistory: itemId, oldPriceCents, newPriceCents, changedAt. Apenas alterações efetivas.
- Nome/tipo obrigatórios; outros campos opcionais. Diferenciar apresentações. Preço em BRL por apresentação cadastrada; zero diferente de desconhecido. Não inferir preço ou dados farmacológicos.

## Persistência
JSON único local, scripts clássicos defer, sem fetch de arquivo local ou módulos ES que exijam servidor. Validar File System Access no Chrome/Edge em file://, permissões, gravação e reabertura; fallback de seletor de arquivo e download explícito. Não prometer salvamento automático sem autorização.
Validar versão, IDs, referências, dimensões e preços antes de carregar/salvar. Arquivo inválido não substitui estado. Confirmar gravação somente após sucesso, avisar pendências. Backup antes de importação/restauração e alterações estruturais relevantes; automático apenas com pasta autorizada; alternativa manual. Testar restauração. Avaliar concorrência de abas e IndexedDB auxiliar, nunca fonte principal ou localStorage exclusivo.
Dados reais em pasta separada fora do Git, backups em mídia separada. Atualizar código sem sobrescrever dados. Repositório público.

## Fora do escopo
Login, sincronização, estoque, vendas, emissão fiscal, IA, 3D, telemetria, CDN, APIs externas. Fotos e leitor de código de barras são evoluções possíveis.

## Pendências
Dimensões e contagem de prateleiras na implantação; lado de observação dos balcões; nome definitivo; teste do salvamento no computador real. Histórico e edição em massa de preços ajustáveis após validação.
