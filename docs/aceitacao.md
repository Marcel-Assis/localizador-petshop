# Critérios de aceitação iniciais
Metas propostas, ainda não medidas.

- [ ] Abrir index.html diretamente em Chrome/Edge, sem internet nem servidor.
- [ ] Criar, ordenar, nomear e redimensionar qualquer quantidade de estantes, balcões, expositores, freezers e estruturas livres em setores configuráveis; editar prateleiras/compartimentos/espaços sem destruir cadastros.
- [ ] Cadastrar 300 itens fictícios de diversos setores (e testar cenário de 1.000 itens) e medir busca (meta 150 ms no computador alvo).
- [ ] Busca exata nome/dosagem, parcial, sem acentos, fabricante, princípio ativo e código; aproximações rotuladas.
- [ ] Busca global a partir de qualquer setor; destacar setor/estrutura/espaço corretos, indicar múltiplas localizações; nome/apresentação completos no detalhe.
- [ ] Preço desconhecido não vira zero; centavos; rejeitar negativo, inválido ou ambíguo; pt-BR.
- [ ] Atualização individual/em massa de preço com conferência e histórico; preservar vínculos.
- [ ] Cadastro em massa com prévia, duplicidade sinalizada e ordem física preservada.
- [ ] Excluir espaço ocupado não exclui item; realocação ou lista sem localização; desfazer restaura vínculos.
- [ ] Mapa legível em desktop, navegação por teclado, destaque não só por cor.
- [ ] Exportar, reabrir, restaurar, validar JSON; preservar IDs, preços, histórico, vínculos.
- [ ] Simular permissão negada/revogada, arquivo corrompido, falha de gravação e versão incompatível; sem sucesso falso.
- [ ] Backup e restauração com dados fictícios; nenhum dado real versionado.
- [ ] Validar com funcionários: meta localizar item conhecido em até 5 s na interface; medir separadamente tempo físico.

- [ ] Iniciar ambiente vazio; cadastrar setor com nome livre, mover estrutura entre setores preservando IDs, preços e associações; duplicar estrutura vazia com IDs novos; excluir setor ocupado com realocação ou retirada de vínculos, sem apagar catálogo.
- [ ] Configurar freezer horizontal em vista superior, com compartimentos; exibir localização correta de alimentos congelados. Confirmar orientação física escolhida pelo usuário.

- [ ] Criar um único setor para todo o petshop, misturar categorias na mesma prateleira e espaço; alterar categoria sem mudar localização; busca global.
- [ ] Criar/editar planta de setor, adicionar estruturas em qualquer posição válida, girar, redimensionar, alinhar, ampliar, cancelar e desfazer; manter IDs, preços e vínculos. Alterar dimensão da planta sem deslocar silenciosamente estruturas para fora dela.
- [ ] Persistir coordenadas, orientação e lado de acesso; localizar item na planta e abrir detalhe correto.
- [ ] Executar testes de falha e recuperação descritos em docs/integridade.md antes de implantação real.

- [ ] Capturar via Win+Shift+S e colar com Ctrl+V no cadastro e edição; testar arquivo e drop, texto normal, cancelamento, substituição, remoção, recorte e imagem inválida. Falha mantém cadastro e foto anterior.
- [ ] Exibir foto exata da apresentação pesquisada em resultados, detalhe e espaço em estante/balcão, inclusive espaço compartilhado; sem foto manter rótulos e localização.
- [ ] Exportar/importar/restaurar JSON incluindo fotos e metadados sem perda; medir tamanho, latência e consumo de memória com até 1.000 fotos fictícias e backups. Testar armazenamento insuficiente e imagens inválidas; não truncar catálogo nem descartar imagens silenciosamente.

- [ ] Criar estante e níveis em uma operação, sem espaços obrigatórios; inserir produtos no início/meio/fim, compartilhar posição, associar existentes, confirmar ordem e desfazer sem perda de cadastros. Verificar que consulta única mostra foto/preço/caminho sem clique extra; resultados ambíguos não selecionam automaticamente. Medir tempo de consulta e observar funcionário novato no piloto.

- [ ] Interface v2: home sem controles de arquivos durante consulta, busca centralizada, resultado único amplia localização, tema claro/escuro/automático e contraste. Selecionar estante/prateleira, mover para prateleira vazia e remover vínculo sem apagar produto. Novo catálogo conectado deve gravar automaticamente cada alteração confirmada, sem botão de lote; confirmar releitura e backups, erros e reabertura. Teste em modo sem arquivo não equivale a gravação confirmada.

- [ ] Verificar estante de sete níveis em 1366x552 e 1440x900: todos em ordem vertical, vazios visíveis, alvo no último nível claramente indicado, sem rolagem dentro da estante. Para níveis muito numerosos, somente a coluna central rola. Na Organização, selecionar cada nível na prévia vertical, conferir conteúdo e mover/remover sem alterar os demais vínculos.

- [ ] Foco de consulta: alvo único integral e contornado, prateleira identificada por AQUI, outros cartões atenuados sem ocultar posições ou alterar dimensões; estrutura exata na planta com demais estruturas visíveis. Testar tema claro/escuro, Compacta/Detalhada, pilha, troca/limpeza da busca, 1366x552 e ausência de alterações no catálogo.

- [ ] Ficha na consulta: foto da embalagem sem recorte, ampliação e fechamento por teclado, nome completo, preço correto inclusive desconhecido/zero, posição ativa; esconder ao limpar, trocar produto/locação sem foto obsoleta. Resultado inequívoco mostra automaticamente; sugestões exigem seleção. Busca e lista com área útil em 1366x552, ambos os temas; catálogo administrativo e JSON inalterados.
