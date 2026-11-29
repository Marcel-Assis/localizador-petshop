# Documento vivo de execução
Atualizado: 29/11/2026.

## Estado
Repositório público criado pelo usuário: Marcel-Assis/localizador-petshop, main. Planejamento consolidado. Lote 1 inclui documentação e protótipo de persistência. Não há aplicativo definitivo. Validação em navegador real pendente.

## Decisões
- HTML/CSS/JS/JSON offline, computador único, sem dependências.
- Parede panorâmica de estantes e dois balcões expositores dentro do setor de medicamentos; demais setores e estruturas livres. Mapa 2D híbrido, blocos e cores opcionais; vista superior opcional para freezer horizontal.
- Escopo ampliado a fraldas, rações, petiscos, congelados e quaisquer produtos. Setores e estruturas ilimitados por regra de negócio, criados pelo usuário; busca global, categorias independentes de setores; mover estruturas preserva vínculos.
- Catálogo independente, associações a espaços virtuais, múltiplas localizações, medicamentos e produtos, preços opcionais BRL.
- Nome provisório Pet Localiza. GitHub público por decisão do usuário; dados reais fora do Git. Licença não definida.
- Não alterar a organização física.

## Lotes
- [x] 0: requisitos e UX.
- [ ] 1: documentação e prova de persistência file://. Protótipo escrito; testar Chrome/Edge, permissão, gravação, reabertura, fallback. Protótipo utiliza formato descartável, não esquema definitivo.
- [ ] 2: interface, modelo versionado, validação, mapa geral por setores e detalhe.
- [ ] 3: editor de setores e estruturas universais, CRUD, associações, cadastro rápido/em massa, desfazer/refazer.
- [ ] 4: busca, destaque, referências, zoom, atalhos, preços.
- [ ] 5: backups, restauração, recuperação, testes integrados e manual.
- [ ] 6: piloto no petshop, ajustes e distribuição local.

## Registro
29/11/2026 — Lote 1: documentação inicial, exemplo fictício e prova de conceito isolada. Não há teste de navegador executado. Próxima ação: abrir protótipo via file://, gravar novo arquivo, modificar e gravar novamente, reabrir, conferir conteúdo e fallback. Não usar dados reais. Depois implementar persistência definitiva com validação integral e backups.

29/11/2026 — Refinamento do escopo: usuário pediu estantes e prateleiras personalizáveis para outras áreas do petshop. Modelo de dados proposto passou a incluir setores, tipos editáveis de estruturas, vista frontal/superior e compartimentos. Exemplo fictício atualizado; ainda sem implementação do editor. Nenhuma nova validação de navegador executada.
