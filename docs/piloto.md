# Pet Localiza — versão candidata ao piloto (29/11/2026)

**RC3 de teste — somente dados fictícios.** Código validado no PR #9 e integrado no commit 2c01b34142d9859c7589ee554db195831a85cb98. Não constitui aprovação para uso operacional.

- [Baixar código validado (ZIP fixado no commit)](https://github.com/Marcel-Assis/localizador-petshop/archive/2c01b34142d9859c7589ee554db195831a85cb98.zip)
- [Resultado dos testes integrados](https://github.com/Marcel-Assis/localizador-petshop/actions/runs/46282293742)
- [Manual](manual.md) · [Validação completa](validacao-navegador.md)

## Preparação
1. Extraia o ZIP em uma pasta de código. Use o Chrome ou Edge atualizado, em uma aba normal, não no modo anônimo. Não é preciso instalar Python, Node ou servidor.
2. Crie uma pasta de dados vazia e descartável, por exemplo Documentos\PetLocaliza-Piloto\dados-teste. Não selecione pasta de produção, raiz de disco, pasta do código ou pasta sincronizada.
3. Abra index.html diretamente pelo Explorador. Para experimentar com dados de exemplo, importe exemplos/petshop.exemplo.json e use Configurações > Vincular pasta vazia. Ou inicie um catálogo vazio por Abrir pasta de dados.
4. Se o seletor estiver indisponível ou a permissão falhar, registre a mensagem e use apenas exportação de dados fictícios. Não desative proteções do navegador.

## Primeiro teste (triagem)
- [ ] Criar uma estante com prateleiras de uma vez; inserir produtos no início, entre dois itens e no final, associar existentes e compartilhar posições. Confirmar que uma busca com resultado único apresenta preço, foto e localização sem clique adicional.
- [ ] Conferir favicon na aba, tela inicial Localizar, navegação Catálogo/Organização/Configurações, paleta e recorte sem coordenadas, criação de níveis e associação múltipla por prateleira.
- [ ] Abrir a pasta de teste e salvar manualmente; conferir petshop.json no Explorador e reabrir pelo aplicativo.
- [ ] Cadastrar dois produtos fictícios em uma prateleira, com preços diferentes, colar uma captura fictícia (Win+Shift+S, Ctrl+V), pesquisar e confirmar foto, preço e posição.
- [ ] Editar um preço; habilitar autosave se disponível; aguardar confirmação por releitura; fechar e reabrir o aplicativo e conferir o novo valor e a foto.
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
A versão só pode ser utilizada com dados reais após a validação de integridade no computador alvo, conferência da cópia externa e correção de falhas impeditivas. O CI aprovou Chromium em Linux: 142 verificações e smoke de interface via file://, além de OPFS/IndexedDB/Web Locks em origem loopback. Não validou o seletor nativo de pasta do Windows, a área de transferência do sistema, a recuperação após queda de energia ou a carga de 1.000 fotos no computador alvo. Backups automáticos não são excluídos; manter cópia em outro dispositivo e acompanhar espaço livre.

## Atualizações
O código e o JSON ficam separados. Antes de atualizar, salve, exporte e valide uma cópia externa. Extraia a próxima versão em pasta de código distinta. Nunca substitua a pasta de dados com arquivos do ZIP. Não rebaixe versão se o esquema tiver evoluído. Em falha, preserve o JSON original e exporte o rascunho; não force sobrescrita.
