# Moldura React idêntica à Home VORAX

## Intenção

Substituir a separação atual entre uma home baseada em imagem e páginas internas genéricas por um único sistema React. A imagem `vorax-home-reference.png` continuará apenas como referência de comparação visual. Cabeçalho, menu lateral, área principal, painéis, grid e player inferior serão elementos React reais, interativos e reutilizáveis.

## Objetivos

- Reproduzir visualmente a home de referência no canvas nativo de 1672 × 941.
- Usar a mesma moldura, medidas e linguagem visual em todas as páginas.
- Preservar navegação, Spotify, controles de áudio, estados ativos e responsividade proporcional.
- Manter alvos de toque com pelo menos 44 px, foco visível e textos acessíveis.

## Não objetivos

- Não redesenhar a identidade VORAX.
- Não transformar a interface em uma imagem clicável.
- Não alterar APIs, autenticação ou dados do Spotify além do necessário para encaixar a apresentação.
- Não criar layouts administrativos diferentes para páginas internas.

## Antirrequisitos

- Nenhuma página poderá voltar a usar título solto, abas genéricas ou colunas que quebrem o grid da home.
- Nenhum menu ativo poderá permanecer gravado no fundo.
- A imagem de referência não poderá ser usada como camada visível da interface final.

## Abordagens consideradas

1. **Apenas CSS sobre as páginas atuais:** descartada porque preserva estruturas incompatíveis, como `pageHead`, abas e colunas verticais.
2. **Imagem de fundo com hotspots:** descartada porque deixa estados visuais gravados e não constitui um sistema React real.
3. **Moldura React compartilhada:** escolhida. Recria a composição da referência com componentes, tokens e áreas de grid reutilizáveis.

## Estrutura escolhida

### Canvas

- Base lógica fixa de 1672 × 941, escalada proporcionalmente para a janela.
- Regiões compartilhadas: cabeçalho, linha neon, menu lateral, conteúdo e player inferior.
- Nenhuma região será distorcida; apenas o canvas completo será escalado.

### Moldura compartilhada

- `CockpitHeader`: relógio, marca VORAX e indicadores.
- `CockpitSidebar`: sete destinos, com estado ativo dinâmico.
- `CockpitPageGrid`: grade principal baseada nas mesmas linhas e colunas da home.
- `CockpitPanel`: superfície preta, borda clara, brilho vermelho e variantes de tamanho.
- `CockpitAppRail`: faixa horizontal de aplicativos/atalhos.
- `CockpitBottomPlayer`: faixa inferior compartilhada com dados reais do Spotify quando conectado.

### Grade visual

- Linha superior: dois painéis largos equivalentes ao player e mapa da home.
- Linha intermediária: faixa horizontal de atalhos ou submenus.
- Linha inferior: três painéis nas mesmas proporções de Rádio, Som e Conectividade.
- Páginas de detalhe poderão unir células, mas deverão manter os mesmos limites, espaçamentos e alturas do grid.

### Aplicação por página

- **Home:** reconstruída em React com o mesmo conteúdo e aparência da referência.
- **Multimídia:** player e rádio no topo; fontes na faixa intermediária; biblioteca, som e conexões na linha inferior.
- **Spotify:** navegação do Spotify na faixa intermediária; conteúdo do catálogo distribuído nos painéis do grid; detalhes ocupam células unidas sem criar outra moldura.
- **Navegação:** mapa no painel largo, rota no segundo painel e opções nas células inferiores.
- **Apps:** atalhos e categorias usando a mesma faixa e os mesmos painéis.
- **Telefone:** contatos, discador e chamadas dentro das células padrão.
- **Veículo:** telemetria, modos e controles dentro das células padrão.
- **Configurações:** categorias na faixa intermediária e ajustes nos painéis inferiores.

## Estados e comportamento

- Ativo, hover, pressionado, foco, carregamento, vazio e erro usarão tokens compartilhados.
- O item ativo do menu será derivado da rota atual.
- O player inferior será persistente e trocará entre dados locais e Spotify real.
- Todos os botões continuarão funcionais durante a migração.

## Validação

- Testes de estado garantirão a seleção correta de moldura, menu e rota.
- Build e lint validarão a integração.
- Comparação visual em 1672 × 941 verificará alinhamentos e proporções contra a referência.
- Serão conferidas todas as páginas e os estados principais do Spotify.

