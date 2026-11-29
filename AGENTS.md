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
