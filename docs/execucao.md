# Documento vivo de execução
Atualizado: 29/11/2026.

## Estado
Repositório público criado pelo usuário: Marcel-Assis/localizador-petshop, main. Planejamento consolidado. Lote 1 inclui documentação e protótipo de persistência. Fundação executável em index.html, ainda não aprovada para dados reais. Validação em navegador real pendente.

## Decisões
- HTML/CSS/JS/JSON offline, computador único; bibliotecas locais leves permitidas quando justificadas. Sem CDN, servidor obrigatório ou internet.
- Parede panorâmica de estantes e dois balcões expositores dentro do setor de medicamentos; demais setores físicos opcionais e estruturas livres. Planta 2D superior editável por setor; geometria independente de prateleiras e produtos. Mapa 2D híbrido, blocos e cores opcionais; vista superior opcional para freezer horizontal.
- Escopo ampliado a fraldas, rações, petiscos, congelados e quaisquer produtos. Setores e estruturas ilimitados por regra de negócio, criados pelo usuário; busca global, categorias independentes de setores, estruturas e espaços (mistura irrestrita); mover estruturas preserva vínculos.
- Catálogo independente, associações a espaços virtuais, múltiplas localizações, medicamentos e produtos, preços opcionais BRL, imagens opcionais coladas no cadastro.
- Nome provisório Pet Localiza. GitHub público por decisão do usuário; dados reais fora do Git. Licença não definida.
- Não alterar a organização física.

## Lotes
- [x] 0: requisitos e UX.
- [ ] 1: documentação e prova de persistência file://. Protótipo escrito; testar Chrome/Edge, permissão, gravação, reabertura, fallback. Protótipo utiliza formato descartável, não esquema definitivo.
- [ ] 2: interface, modelo versionado, validação, planta geral editável por setor e detalhe; implementar núcleo de integridade/persistência desde o início.
- [ ] 3: editor de planta, setores e estruturas universais, CRUD, associações, cadastro rápido/em massa, imagens (colar/arquivo, recorte, substituição), desfazer/refazer.
- [ ] 4: busca, destaque, miniaturas de produtos, referências, zoom, atalhos, preços.
- [ ] 5: regressão de backups, restauração, recuperação, testes integrados e manual (proteções básicas entram nos lotes iniciais).
- [ ] 6: piloto no petshop, ajustes e distribuição local.

## Registro
29/11/2026 — Lote 1: documentação inicial, exemplo fictício e prova de conceito isolada. Não há teste de navegador executado. Próxima ação: abrir protótipo via file://, gravar novo arquivo, modificar e gravar novamente, reabrir, conferir conteúdo e fallback. Não usar dados reais. Depois implementar persistência definitiva com validação integral e backups.

29/11/2026 — Refinamento do escopo: usuário pediu estantes e prateleiras personalizáveis para outras áreas do petshop. Modelo de dados proposto passou a incluir setores, tipos editáveis de estruturas, vista frontal/superior e compartimentos. Exemplo fictício atualizado; ainda sem implementação do editor. Nenhuma nova validação de navegador executada.

29/11/2026 — Usuário esclareceu que categorias ficam misturadas, solicitou edição da planta do setor, autorizou bibliotecas pertinentes e priorizou evitar perda de dados. Documentados planta com coordenadas independentes, setores físicos opcionais, mistura irrestrita, regras de persistência e recuperação. Exemplo de esquema atualizado. Não há implementação definitiva da planta nem testes reais de falhas; protótipo anterior permanece isolado. Próximo lote: modelo validado e núcleo de persistência antes do editor, prova de gravação/recuperação local.

29/11/2026 — Usuário solicitou captura de imagem de produto e colagem direta no cadastro/edição; imagem no localizador e mapa de estante/balcão. Adicionados requisitos, esquema opcional, critérios de integridade e protótipo isolado de colagem e compressão. Recorte, integração com catálogo/mapa e persistência definitiva ainda pendentes. Nenhum teste real de clipboard/navegador executado. Próxima ação do registro anterior: núcleo de dados e persistência, incluindo imagens no orçamento de armazenamento.

29/11/2026 — Lote 2 (parcial): modelo validado, transações em memória, núcleo de salvamento manual por pasta autorizada com backup anterior verificado, detecção de alteração externa, bloqueio após gravação incerta, importação/exportação e interface inicial de teste com criação de setores/itens. 24 assertions passaram em ambiente JS com armazenamento simulado, verificação de sintaxe dos scripts de interface/testes. Não testado em navegador real. Pendentes: lock entre abas, IndexedDB, salvamento automático, retenção, recuperação/restauração assistida, migrações, editor visual, catálogo completo e integração de imagens. Elementos decorativos da planta ainda rejeitados pelo validador até definição do formato. Não usar dados reais. Próximo: validação de navegador e recuperação; editor/mapa em seguida, mantendo testes de integridade.

29/11/2026 — Lote 3 parcial: editor SVG de planta com setores, estruturas, arraste, posição/dimensões/rotação por campos, face de acesso, aviso conservador de sobreposição; edição de prateleiras/espaços, associações, duplicação vazia, exclusão com impacto, desfazer/refazer monotônico (30 estados). Recuperação auxiliar IndexedDB por sessão, fila serializada, lista de cópias e abertura independente sem sobrescrever original. 40 assertions aprovadas em runtime JS (24 anteriores, 16 novas); sintaxe dos módulos de aplicação e teste conferida. Testes de UI, IndexedDB real e file:// pendentes. Limites: sem redimensionamento por alças, zoom/pan, paredes/portas, realocação guiada, seleção visual de múltiplas localizações, retenção, autosave do JSON, lock entre abas, restauração assistida, catálogo completo, imagens e busca. Recuperação mantém registros de sessões distintas; comparar base/revisão manualmente, nunca aplicar automaticamente. Não usar dados reais. Próximo lote: catálogo completo, imagem e busca/destaque, seguido por validação no navegador e recuperação/backup assistidos.

29/11/2026 — PR #1 integrado à main (ea4689f), sem conflitos. Lote 4 parcial em feat/catalogo-localizador: CRUD de catálogo, duplicação sem foto/código de barras, campos de apresentação, preço em centavos e histórico, edição em massa de preços, filtro sem preço, cadastro em massa atômico com prévia (um nome completo por linha, opcionalmente mesmo espaço), imagens opcionais por Ctrl+V/arquivo/drop, compressão JPEG local, recorte numérico e ampliação, busca global normalizada com nome/dose/fabricante/princípio ativo/categoria/código, seleção explícita de resultados ambíguos, mapa de consulta independente com destaque simultâneo em planta e espaço, múltiplas localizações, vizinhos e miniaturas. F2 busca, Esc limpa, Enter localiza apenas resultado único ou foca primeiro de múltiplos. 65 assertions em runtime JS (40 anteriores + 25 de catálogo), incluindo teste de distinção 16/116/160 mg e 1.000 produtos. Sintaxe verificada. Sem navegador real, teste de imagens/canvas/clipboard e desempenho de fotos em escala; sem busca aproximada, zoom/pan, integração do cadastro diretamente no editor, arquivamento reversível persistente (exclusão explícita com undo na sessão e backups), restauração assistida, retenção, lock ou autosave JSON. Próximo: integridade de salvamento/recuperação e testes reais de navegação, depois refinamento visual. Não usar catálogo real.
