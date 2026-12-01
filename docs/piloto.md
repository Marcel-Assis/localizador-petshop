# Pet Localiza — versão candidata ao piloto (29/11/2026)

**Roteiro de homologação local da edição 1.0 — somente dados fictícios durante a validação.** Código validado no PR #14 e integrado em 4464e8eae11c512b817a14733c124b395c9b230c. Ainda não constitui homologação no Windows alvo.

- [Baixar código validado (ZIP fixado no commit)](https://github.com/Marcel-Assis/localizador-petshop/archive/4464e8eae11c512b817a14733c124b395c9b230c.zip)
- [Resultado dos testes integrados](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46292338207)
- [Manual](manual.md) · [Validação completa](validacao-navegador.md)

## Preparação
1. Extraia o ZIP em uma pasta de código. Use o Chrome ou Edge atualizado, em uma aba normal, não no modo anônimo. Não é preciso instalar Python, Node ou servidor.
2. Crie uma pasta de dados vazia e descartável, por exemplo Documentos\PetLocaliza-Piloto\dados-teste. Use uma cópia descartável do projeto, distinta da instalação de produção. Autorize diretamente a pasta de dados descartável externa. Não selecione raiz de disco ou pasta sincronizada.
3. Abra index.html e acrescente ?piloto=1 ao endereço no navegador. Para experimentar com dados de exemplo, use Configurações > Importar JSON com exemplos/petshop.exemplo.json e depois Definir local de salvamento. Ou clique em Criar novo catálogo para criar um catálogo vazio no local escolhido.
4. Se o seletor estiver indisponível ou a permissão falhar, registre a mensagem e use apenas exportação de dados fictícios. Não desative proteções do navegador.

## Primeiro teste (triagem)
- [ ] Conferir estante de sete prateleiras, produto no último nível, ausência de rolagem interna na consulta e seleção vertical na Organização. Conferir também nomes, posições e legibilidade com vários itens por nível.
- [ ] Testar tema claro/escuro, home em três painéis, busca sem faixa branca no Catálogo e seleção de estante/prateleira; confirmar autosave após cada operação, aguardando Salvo.
- [ ] Criar uma estante com prateleiras de uma vez; inserir produtos no início, entre dois itens e no final, associar existentes e compartilhar posições. Confirmar que uma busca com resultado único apresenta preço, foto e localização sem clique adicional.
- [ ] Conferir favicon na aba, tela inicial Localizar, navegação Catálogo/Organização/Configurações, paleta e recorte sem coordenadas, criação de níveis e associação múltipla por prateleira.
- [ ] Criar catálogo de teste, aguardar indicador Salvo; conferir petshop.json no Explorador e reabrir pelo aplicativo.
- [ ] Cadastrar dois produtos fictícios em uma prateleira, com preços diferentes, colar uma captura fictícia (Win+Shift+S, Ctrl+V), pesquisar e confirmar foto, preço e posição.
- [ ] Editar um preço sem botão de salvamento em lote; aguardar confirmação por releitura; fechar e reabrir o aplicativo e conferir o novo valor e a foto.
- [ ] Abrir a Central de backups e conferir versões anteriores. Restaurar uma versão válida e verificar a existência de backup da versão anterior à restauração.
- [ ] Exportar JSON para uma pasta separada, importar como cópia e conferir os itens e localizações.

## Validação de integridade antes de liberar
Executar todos os passos de [validacao-navegador.md](validacao-navegador.md), inclusive concorrência, falhas de autorização, recuperação de rascunho, corrupção simulada somente em cópia descartável, teste de escala com imagens, desempenho e cópia externa. Não desligar o computador intencionalmente nem corromper arquivos de trabalho. Quando um teste não for possível, registrar como não executado, não aprovado.

## Registro de resultado
Copie e preencha localmente (não publique dados reais).
- Data:
- Windows / versão:
- Navegador / versão:
- Resolução:
- Triagem: aprovado / falhou / não executado
- Salvamento, restauração, permissões, concorrência: 
- Recuperação de rascunhos e corrupção:
- Escala com fotos: quantidade, tamanho JSON, tempo de busca e de gravação, espaço de backup:
- Cópia externa conferida:
- Mensagem de erro (sem caminhos pessoais ou dados reais):
- Observações de usabilidade:

## Critério de liberação
A versão só pode ser utilizada com dados reais após a validação de integridade no computador alvo, conferência da cópia externa e correção de falhas impeditivas. O CI aprovou Chromium em Linux: 149 verificações e smoke de interface via file://, além de OPFS/IndexedDB/Web Locks em origem loopback. Não validou o seletor nativo de pasta do Windows, a área de transferência do sistema, a recuperação após queda de energia ou a carga de 1.000 fotos no computador alvo. Backups automáticos não são excluídos; manter cópia em outro dispositivo e acompanhar espaço livre.

## Atualizações
O código e o JSON ficam separados. Antes de atualizar, salve, exporte e valide uma cópia externa. Extraia a próxima versão em pasta de código distinta. Nunca substitua a pasta de dados com arquivos do ZIP. Não rebaixe versão se o esquema tiver evoluído. Em falha, preserve o JSON original e exporte o rascunho; não force sobrescrita.

O modo piloto é explícito (?piloto=1); use projeto separado, com db exclusivamente fictício. A edição padrão não mostra faixa de teste. Teste também reordenar por setas e arraste, desfazer e reabrir para conferir ordem e vínculos. A remoção da faixa não significa aprovação do computador alvo.

## Revalidação 1.0.1
[Versão corretiva](https://github.com/Marcel-Assis/localizador-petshop/archive/839692e69b4534e20e7b9860c0cdd943d13c3fe6.zip) — CI 46297854429 aprovado. Em cópia de teste, cancelar seletor, selecionar pasta correta, confirmar Salvo, fechar/reabrir index.html no mesmo caminho e conferir catálogo. Se necessário, renovar autorização por Reabrir catálogo. Confirmar que a tela inicial desaparece e que db/petshop.json permanece válido. O teste nativo Windows ainda não foi concluído.

## Revalidação 1.0.2
[Versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/c057278968c14e1b5632312d46df1522a28e9415.zip) — CI 46299904384 aprovado. Em cópia fictícia, empilhar produtos em posição existente, reorganizar com setas, consultar cada produto, fechar/reabrir e conferir ordem, preços, imagens e número de posições. Validar desativação do empilhamento sem exclusão e manter cópia externa. Sem alteração automática de catálogo anterior; teste nativo Windows ainda pendente.

## Revalidação 1.0.3
[Versão corretiva](https://github.com/Marcel-Assis/localizador-petshop/archive/2766f3b275648b7e91477b5ee6c47e4ba229a63f.zip) — CI 46300923312 aprovado. Em cópia fictícia, verificar nomes longos em oito posições, transferência de produto existente sem duplicar, retirada individual, desfazer pilha e remoção explícita de vínculo antigo incorreto. Conferir autosave e reabertura. Validação nativa Windows ainda pendente.

## Revalidação 1.0.4
[Versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/7a4b3694773979fa900abb164fce1e82367675cc.zip) — CI 46303622516 aprovado. Em cópia fictícia, editar produto, cancelar exclusão, excluir, desfazer/refazer e conferir releitura, fotos, preços, vínculos e demais cadastros. Validação nativa Windows ainda pendente.

## Revalidação 1.0.5
[Versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/3aedee02ea6a5f2786c0f887d46921a7edef13a0.zip) — CI 46310968379 aprovado. Em cópia fictícia, trocar conteúdo entre prateleiras ocupadas e vazias, conferir consulta, ordem horizontal, pilhas, fotos, preços e persistência; desfazer e testar ordem física. Validar no Windows antes de usar dados reais. Sem migração de dados.

## Revalidação 1.0.6
[Versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/bcc2a6ef55ca93ff4b32ee70448e659ab95360b0.zip) — CI 46316891325 aprovado. Em cópia fictícia, preencher posição vazia, limpar individual e coletivamente, desfazer e conferir vínculos, ordem, pilhas e persistência. Validar no Windows antes de usar dados reais. Sem migração automática.

## Revalidação 1.0.8
[Versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/bfbd715e8c6c6a81f6d58f80785e4d720c0a3571.zip) — CI 46638359150 aprovado. Testar compacto e detalhado, pilha selecionada, sete níveis, fotos, enquadramento/planta inteira, catálogo externo e reconexão de nova versão. Capturas com dados fictícios no artefato capturas-redesign. O teste de encaixe de sete níveis vale para o cenário fictício 1366×552; estantes maiores podem exigir rolagem. Validação nativa Windows ainda pendente.

## Revalidação 1.0.9
[Versão atualizada](https://github.com/Marcel-Assis/localizador-petshop/archive/7e52da99f710b7e22ba4135357a16fac0200b1cf.zip) — CI 46642988989 aprovado. Conferir nomes curtos, tooltip, alvo, contagem e detalhes de pilhas, fotos no modo detalhado, sete prateleiras no cenário compacto de teste e integridade dos dados externos. Estantes maiores podem exigir rolagem. Windows nativo ainda pendente.
