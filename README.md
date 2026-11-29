# Pet Localiza (nome provisório)

Localizador visual offline de medicamentos e quaisquer produtos para petshops, com plantas editáveis de ambientes físicos e estruturas personalizáveis (estantes, balcões, expositores e freezers). Um computador, sem servidor obrigatório ou banco online; bibliotecas locais leves quando justificadas. Não é sistema de estoque ou caixa.

## Estado
Fundação executável: abra [index.html](index.html) diretamente no navegador, apenas com dados fictícios. Permite criar rascunho, adicionar setores/itens básicos, abrir pasta, salvar com backup verificado e exportar. Editor de planta e estruturas inicial, associações, desfazer/refazer e recuperação auxiliar de rascunhos disponíveis para teste. Cadastro completo, imagens, busca, autosave do JSON e restauração assistida ainda pendentes. [Testes locais](tests/index.html) sem bibliotecas.

Protótipo isolado de [colagem de imagem de produto](prototipos/imagem.html): Ctrl+V, seleção/arraste de arquivo, prévia e exportação de teste. Use dados fictícios.

Planejamento consolidado. Prova de conceito de persistência em [prototipos/persistencia.html](prototipos/persistencia.html). Baixe o código, extraia e abra a página localmente no Chrome ou Edge; use somente dados fictícios nesta etapa.

- [Arquitetura](docs/arquitetura.md)
- [Documento vivo](docs/execucao.md)
- [Critérios de aceitação](docs/aceitacao.md)
- [Orientações para agentes](AGENTS.md)

Repositório público: somente código, documentação e dados fictícios. Mantenha dados reais e backups em pasta separada, fora da cópia do Git. Nenhuma licença de distribuição foi definida ainda.

## Catálogo e localização — versão de desenvolvimento
Abra index.html, crie ou importe um documento fictício, configure setores/estruturas e espaços. Cadastre produtos, associe nos espaços pelo editor, pesquise globalmente e clique em Localizar. Ctrl+V dentro do cadastro cola imagens; F2 foca a busca. Preço em formato 19,90. Cadastro em massa: um nome completo por linha, opcionalmente no mesmo espaço, com prévia. O mapa de localização é somente leitura. Testes de navegador, clipboard real, restauração e autosave JSON pendentes; não use dados reais.
