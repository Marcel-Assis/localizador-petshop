# Orientações de desenvolvimento
Leia docs/arquitetura.md, docs/execucao.md e docs/aceitacao.md antes de alterar o projeto. Preserve decisões e atualize o documento vivo no mesmo lote.
- HTML5/CSS3/Vanilla JS/JSON, sem frameworks, CDN, pacotes ou servidor obrigatório. Testes podem usar página HTML local e assertions JS com fixtures fictícias.
- Priorize lotes coerentes, validações direcionadas e regressão integrada antes de release; sem CI pesada.
- Nunca versionar catálogo real, preços reais, fotos do estabelecimento ou backups, inclusive logs, fixtures e PRs. Repositório público.
- Nunca apagar cadastros por edição de layout; preservar IDs e integridade referencial. Usar textContent para dados de usuário; não interpolar dados importados em innerHTML.
- Dinheiro em centavos; null significa preço desconhecido. Não sugerir substituição farmacológica; separar sugestões aproximadas de resultados exatos.
- Documentar decisões arquiteturais e discutir mudanças relevantes. Não afirmar testes ou publicações não realizados. Código simples e comentado quando necessário.

- Não fixar setores, quantidade de estruturas, tipos de produtos, fileiras ou quantidade de prateleiras. Modelos são conveniências editáveis; mapa inicia vazio. Setores, estruturas, prateleiras e espaços têm IDs estáveis; mover ou excluir setores jamais apaga produtos. A visualização de freezer horizontal pode ser superior, sem obrigar planta baixa do estabelecimento.
