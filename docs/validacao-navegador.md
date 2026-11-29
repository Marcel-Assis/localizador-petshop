# Roteiro de validação no navegador — somente dados fictícios

1. Baixar o ZIP do código, extrair fora da pasta de dados, abrir index.html em Chrome/Edge via file://. Abrir tests/index.html: resultado esperado 126 verificações aprovadas. Registrar versão do navegador e erros do console.
2. Criar pasta vazia fora do repositório. Abrir/vincular, cadastrar setor, estante, prateleiras, espaços e produtos fictícios. Colar print com Ctrl+V, testar recorte, localização em mais de um espaço, editar preço e arquivar/reativar.
3. Salvar, conferir petshop.json no Explorador e reabrir. Habilitar autosave se disponível, editar várias vezes, conferir revisão final e backups. Abrir segunda aba e testar alterações concorrentes; não sobrescrever revisão externa. Desabilitar/revogar permissões e verificar erro e preservação do rascunho.
4. Abrir Central de backups; conferir prévia e restaurar versão válida, verificar que a versão anterior foi preservada. Simular principal truncado apenas em pasta descartável; recuperar cópia independente e vincular outra pasta vazia, sem sobrescrever o original.
5. Fechar/reabrir após confirmar checkpoint auxiliar; recuperar rascunho como cópia independente. Testar indisponibilidade do IndexedDB, exportação e importação manual, e conferir que a interface não afirma gravação quando não verificou.
6. Testar catálogo fictício com 1.000 itens e imagens comprimidas; registrar latência, tamanho, espaço necessário para retenção e legibilidade. Simular falha de armazenamento somente em ambiente descartável. Manter backup em dispositivo externo.
7. Validar edição/consulta por mouse e teclado, pesquisa de dosagens diferentes, aparência em resolução do computador alvo e mensagens de erro. Registrar falhas antes de piloto.

Status: roteiro preparado, execução real pendente. Nenhum dado operacional antes da aprovação de integridade, restauração e recuperação. Os testes JavaScript simulados não substituem este roteiro.

Teste de desenvolvimento opcional: com Python Playwright e Chromium instalados, executar python tests/browser-smoke.py (CHROMIUM_PATH opcional). Interface via file://; fase de armazenamento em origem temporária de teste. Roteiro automatizado cobre importação, busca, zoom, cadastro direto, paste sintético, recorte e exportação. Executado com sucesso no run 46277013721 do PR #6. Não substitui testes manuais de autorização de pasta, disco real, backup, clipboard do Windows e recuperação.

8. Adicionar/editar referências e verificar no localizador; realocar um vínculo e todos de um espaço, testar duplicidade e desfazer; conferir filtro Sem localização e exportar backup individual. Nenhuma exclusão automática.

Lote 8: workflow Validação leve roda apenas em PRs com mudanças na aplicação, testes, fixtures ou no próprio workflow; também permite execução manual quando disponível na branch padrão. Um único job Chromium, sem build do aplicativo. Verifique o resultado real do job no PR. O teste automatizado não cobre o seletor nativo de pasta do Windows, permissões revogadas nem recuperação real após queda de energia.

Lote 9: smoke ampliado para disposição responsiva e operações reais em OPFS (armazenamento privado do navegador em contexto isolado) e IndexedDB. Não é teste de seletor nativo ou disco externo no Windows. Consultar execução do PR antes de declarar aprovado.

O smoke testa interface em file://. A fase OPFS usa servidor efêmero somente em 127.0.0.1 durante o teste, porque Chromium bloqueou OPFS na origem file://. Não introduz servidor na distribuição do aplicativo nem valida acesso a pastas reais do Windows. Run 46277383939 aprovou a interface e falhou na origem OPFS; nova execução necessária.

Resultado confirmado: run 46277597265 aprovado em todos os passos automatizados, incluindo OPFS/IndexedDB/Web Locks em loopback. PR #7 integrado em ca2445b. O roteiro manual no Windows continua pendente. Consulte [piloto](piloto.md) para triagem e registro.

Interface v2: autosave padrão após conectar catálogo (Web Locks obrigatório), fila imediata por operação confirmada, botão manual excepcional. Teste automatizado da UI usa seletor simulado que retorna handle OPFS real, sem automatizar seletor Windows. Validar no computador alvo criação de estante, cadastro/edição, movimentação e remoção, estado Salvo após releitura, restauração e autorização em nova sessão. Modo sem arquivo deve sinalizar dados não gravados. Retenção segue não destrutiva.
