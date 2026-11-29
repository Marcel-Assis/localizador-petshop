# Integridade e recuperação de dados — requisito de release

## Fonte de verdade
Arquivo JSON versionado, em diretório de dados fora da pasta de código e do Git. Um único arquivo lógico contém catálogo, preços, planta e associações. Sem dados reais em repositório público. IDs estáveis, revisão crescente e timestamp; distinguir documento novo de falha de leitura. Nunca iniciar vazio silenciosamente se a abertura do documento anterior falhar. Validação integral na entrada e antes de commit: tipos, versões, unicidade, referências, geometria finita/positiva, preços inteiros em centavos ou null. Rejeitar versões futuras e preservar original. Migrações em cópia com backup e validação.

## Edição e gravação
Estado confirmado separado do rascunho. Ações são transações em memória: construir candidato, validar, aplicar como unidade; desfazer/refazer não substitui backup. Ações destrutivas têm confirmação e lista de impacto; excluir planta/estrutura/prateleira/espaço remove apenas vínculos afetados após realocação ou escolha explícita, não catálogo. Exclusão de item é ação explícita separada, preferir arquivamento reversível.
Fila de gravações serializada, debounce curto para alterações comuns, botão salvar agora, estado pendente/salvando/salvo/erro. Não perder versão nova se o usuário editar durante gravação. Ao gravar, congelar snapshot, conferir arquivo/revisão anterior e detectar conflito externo; não sobrescrever arquivo alterado por outra aba/processo. Bloquear segunda aba editora quando mecanismo disponível, caso contrário avisar e verificar antes de cada gravação; não afirmar exclusão mútua absoluta. Sem gravações concorrentes.
Quando houver handle autorizado, preservar cópia validada do último arquivo antes de substituir; não prosseguir com substituição se backup obrigatório falhar. Usar createWritable, close, reler e validar o conteúdo esperado antes de confirmar sucesso. Se falhar, manter rascunho e último backup válido, mostrar erro e opção de exportar outra cópia. Não prometer fsync, atomicidade universal ou proteção absoluta contra queda de energia. Sem acesso direto, exportação manual com nome versionado; informar que download solicitado não prova gravação. Não marcar salvo sem confirmação verificável.
Rascunho de recuperação em IndexedDB quando disponível e permitido, com revisão base e conteúdo validado; testar disponibilidade em file://. Ao reabrir, comparar revisões, mostrar recuperação quando houver rascunho mais recente ou conflitante, nunca substituir automaticamente. Se indisponível, deixar condição visível e solicitar gravação/exportação explícita. Aviso ao fechar com alterações pendentes é complementar, não garantia. Não usar localStorage como fonte principal.

## Backups e restauração
Arquivo principal + cópias rotativas versionadas (proposta inicial: 10 últimas cópias válidas e 14 diárias quando houver mudanças e acesso autorizado). Backup prévio a importação, migração, restauração e alterações estruturais destrutivas; retenção só após validar nova cópia e nunca excluir a última cópia válida. Nomes únicos e data/revisão; backup manual disponível. Usuário escolhe pasta autorizada; recomendar cópia periódica em outro dispositivo para falha física do disco. Backups locais não protegem contra perda total do computador.
Restaurar: selecionar cópia, validar, mostrar data/revisão e contagem de itens/estruturas, preservar estado atual válido como backup, confirmar substituição e verificar leitura. Se principal inválido, preservar arquivo bruto para diagnóstico sem sobrescrever backups válidos. Importação inválida não altera estado; importação de arquivo válido requer prévia e confirmação. Atualizações do aplicativo não devem tocar dados nem backups.

## Testes obrigatórios antes de dados reais
- Rodar em Chrome/Edge via file://; permissões negadas/revogadas; APIs indisponíveis; exportação manual e reabertura.
- Arquivo truncado, JSON inválido, IDs repetidos, referências quebradas, versão futura, geometria inválida; manter estado e cópia anterior.
- Simular falhas antes/depois de write, close e verificação; sem status salvo falso; recuperar rascunho e último backup.
- Simular gravação atrasada, várias edições rápidas, duas abas e alteração externa; não perder revisão recente nem sobrescrever conflito conhecido.
- Simular falta de espaço/erro de backup; impedir substituição arriscada e oferecer exportação alternativa.
- Restaurar backup real de teste; testar perda do principal e recuperação com cópia externa; comparar catálogo, preços, IDs, planta e vínculos.
- Migrar esquema em cópia, testar versão anterior e rejeitar versão futura. Atualizar código mantendo arquivos reais intactos.
- Testar mover/rotacionar/redimensionar estrutura, excluir setor ocupado, cancelar/desfazer; contagem de itens e vínculos conforme impacto aprovado.
- Validar 1.000 itens fictícios e registrar resultados, limites e ambiente. Nenhum dado real antes de aprovação dos testes essenciais.

Status: planejamento; nenhum mecanismo de recuperação definitiva implementado ou validado ainda. A retenção inicial é proposta configurável, não garantia de durabilidade.

## Imagens de produtos
A proposta inicial embute raster comprimido no JSON para que exportações e backups sejam autocontidos. Validar estrutura, MIME permitido, tamanho codificado/decodificado, dimensões e conteúdo raster antes de confirmar. Não aceitar URL remota, SVG/HTML ou dados arbitrários. Reencodar via canvas e descartar metadados; erro de processamento não substitui imagem anterior. Substituição/remoção somente ao confirmar edição; cadastro e foto gravados juntos. Recuperação de rascunho e backups incluem fotos; medir tamanho e latência e informar espaço necessário, especialmente retenção. Se escala tornar o arquivo impraticável, propor migração em cópia para ativos separados com manifesto e backup completo antes de alterar formato. Nenhum descarte silencioso. Evitar reencodar fotos em operações de layout. Ver docs/imagens.md.
