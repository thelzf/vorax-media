# Aplicativo Spotify integrado ao VORAX OS

## Intenção

Transformar o card e o ícone do Spotify da tela inicial em uma experiência completa dentro do VORAX OS. O motorista deve acessar conteúdo real da própria conta, pesquisar músicas e iniciar reprodução com um único toque, sem sair da central multimídia nem interromper o player inferior.

## Objetivos

- Abrir o aplicativo Spotify ao tocar no card principal ou no ícone Spotify da faixa de apps.
- Exibir uma seta no canto superior esquerdo que retorna à tela inicial sem interromper a reprodução.
- Mostrar dados reais: perfil, playlists do usuário, músicas curtidas, itens tocados recentemente e faixas mais ouvidas.
- Permitir busca de faixas, artistas, álbuns e playlists.
- Ao tocar em uma música, iniciar imediatamente a reprodução no dispositivo Web Playback SDK `VORAX OS`.
- Ao tocar em uma playlist, abrir sua lista de faixas; tocar em uma faixa reproduz imediatamente.
- Manter o player inferior sincronizado e utilizável dentro do aplicativo Spotify.
- Preservar o idioma em português, o visual automotivo preto/vermelho e os alvos de toque grandes.

## Fora do escopo

- Copiar pixel a pixel a interface oficial do Spotify ou seus elementos proprietários além do uso permitido de marca e metadados.
- Downloads, reprodução offline ou armazenamento de áudio.
- Edição completa de playlists nesta primeira versão; criação e alteração ficam para uma etapa posterior.
- Reprodução editorial avançada de podcasts e audiobooks; eles podem aparecer na busca, mas a experiência detalhada inicial prioriza músicas, artistas, álbuns e playlists.
- Suporte para contas sem Spotify Premium, pois a reprodução pelo Web Playback SDK e Player API exige Premium.

## Abordagens consideradas

1. **Aplicativo React integrado à Web API e ao Web Playback SDK — escolhida.** Mantém o usuário dentro do VORAX, utiliza dados reais e reaproveita token, dispositivo e controles já existentes.
2. **Integração híbrida com cards simulados.** Reduz dependência da API, mas pode divergir da conta real e foi rejeitada pelo usuário.
3. **Abrir o Spotify externo.** Tem menor esforço, porém quebra a experiência integrada e foi rejeitada.

## Arquitetura

- O estado de navegação ganha a página `spotify`, separada da tela genérica `media`.
- `SpotifyAppScreen` controla as abas internas `home`, `search` e `library`, além dos detalhes de playlist, artista e álbum.
- `useSpotifyCatalog(token)` consulta a Web API, normaliza respostas e expõe carregamento, erro, perfil, playlists, recentes, top tracks, curtidas, busca e faixas da playlist selecionada.
- `useSpotifyPlayer` continua responsável pelo dispositivo e pela reprodução. Ele passa a expor `playTrack(uri)` e `playContext(contextUri, offsetUri?)`, sempre direcionados ao `deviceId` do VORAX.
- A busca usa debounce e cancela a requisição anterior para evitar resultados fora de ordem.
- O cache é somente em memória durante a sessão. Tokens continuam no armazenamento atual; nenhum Client Secret é adicionado.

## Web API e escopos

Adicionar aos escopos OAuth atuais:

- `playlist-read-private`
- `playlist-read-collaborative`
- `user-read-recently-played`
- `user-top-read`

Endpoints principais:

- `GET /me`
- `GET /me/playlists`
- `GET /me/tracks`
- `GET /me/player/recently-played`
- `GET /me/top/tracks`
- `GET /search?type=track,artist,album,playlist&limit=10`
- `GET /playlists/{id}/items`
- `GET /artists/{id}`
- `GET /artists/{id}/albums`
- `GET /albums/{id}`
- `GET /albums/{id}/tracks`
- `PUT /me/player/play?device_id={deviceId}`

As respostas devem ser normalizadas defensivamente porque a API de fevereiro de 2026 renomeou `tracks` para `items` em playlists e limita a busca a no máximo 10 resultados por tipo. Itens de playlists que não pertencem ao usuário podem não expor conteúdo; nesse caso a tela mostra uma mensagem clara e oferece abrir o item no Spotify.

## Interface

### Estrutura persistente

- Cabeçalho VORAX existente permanece no topo.
- Seta de retorno ocupa o canto superior esquerdo da área de conteúdo, com alvo mínimo de 48 px e rótulo acessível `Voltar para o início`.
- Marca Spotify, abas `Início`, `Buscar` e `Sua Biblioteca`, e perfil aparecem na barra superior do aplicativo.
- Player inferior existente permanece visível e sincronizado.

### Início

- Saudação com o primeiro nome do perfil.
- Atalhos: Músicas Curtidas, playlists do usuário e faixas mais ouvidas.
- Grade `Suas playlists` com capa original, nome e quantidade disponível.
- Linha `Tocados recentemente` com capa, música, artista e botão de reprodução.

### Buscar

- Campo de busca com teclado e botão de limpar.
- Estado inicial explicativo, carregamento, nenhum resultado e erro.
- Resultados agrupados; faixas recebem o maior destaque e começam a tocar ao toque.
- Artistas, álbuns e playlists abrem páginas completas dentro do VORAX.

### Biblioteca

- Alternância entre playlists, músicas curtidas e álbuns salvos.
- Paginação incremental com botão `Carregar mais` quando houver próxima página.

### Playlist

- Capa, nome, descrição, quantidade e lista de faixas.
- Tocar no cabeçalho inicia a playlist; tocar numa faixa inicia naquela faixa.
- A faixa atual recebe destaque vermelho e indicador de reprodução.
- Listas longas usam paginação incremental com `Carregar mais`.
- Quando a API de 2026 não permitir listar itens de uma playlist não pertencente ao usuário, o VORAX ainda permite reproduzir o contexto da playlist, mas informa que a listagem detalhada não está disponível.

### Artista

- Imagem, nome e ações de reprodução no cabeçalho.
- Seção de músicas encontradas para o artista, com toque para reprodução imediata.
- Grade de álbuns do artista; tocar abre o detalhe do álbum.
- Paginação incremental para discografia extensa.

### Álbum

- Capa original sem recorte destrutivo, nome, artista, ano quando disponível e quantidade de faixas.
- Botão principal reproduz o contexto completo do álbum.
- Lista numerada de faixas; tocar inicia imediatamente naquela música.
- Link interno do artista abre a página completa do artista.

### Navegação interna

- Uma pilha de navegação mantém o caminho `busca → artista → álbum` ou `início → playlist`.
- A seta superior esquerda volta um nível dentro do Spotify; quando estiver na raiz do aplicativo, volta ao painel inicial do VORAX.
- O botão lateral `Início` sempre retorna diretamente ao painel inicial.
- Após uma nova autorização OAuth, o VORAX restaura a tela Spotify e o destino interno anterior.

## Estados e falhas

- Sem autenticação: exibir chamada para conectar ao Spotify.
- Token expirado: usar renovação existente; se falhar, solicitar reconexão.
- SDK ainda conectando: desabilitar reprodução e mostrar `Preparando player…`.
- Resposta `204`: mostrar estado vazio, nunca dados fictícios.
- `401`: limpar sessão inválida e apresentar reconexão.
- `403`: explicar falta de permissão, conteúdo inacessível ou necessidade de Premium.
- `429`: informar limite temporário e permitir tentar novamente.
- Falha de imagem: usar bloco gráfico neutro sem distorcer capas do Spotify.

## Interações touchscreen e acessibilidade

- Alvos de toque de pelo menos 48 × 48 px.
- Feedback de pressionado já usado no VORAX.
- Foco visível, nomes acessíveis e suporte básico a teclado.
- Busca não dispara a cada tecla imediatamente; debounce reduz distração e tráfego.
- A seta volta para `home`; o botão físico/lateral `Início` também volta ao painel.

## Migração da autorização existente

- A versão de escopos OAuth é persistida separadamente do token.
- Tokens emitidos antes dos novos escopos são invalidados uma única vez e o usuário vê `Autorizar biblioteca do Spotify`.
- Antes do redirecionamento, o aplicativo salva a rota interna atual; depois do callback, restaura essa rota.
- Renovar o refresh token não é tratado como concessão de novos escopos.

## Decisões do produto fechadas após revisão

- Artistas e álbuns têm experiências completas, não apenas resultados estáticos.
- A seção inicial usa playlists do usuário; não tenta inferir “playlists recentes” a partir de histórico de faixas.
- Biblioteca e listas detalhadas usam paginação incremental.
- O aplicativo não abre links externos automaticamente; conteúdo indisponível recebe explicação dentro do VORAX.
- A reprodução continua ativa ao navegar ou voltar ao painel inicial.

## Validação

- Testes puros para normalização de perfil, playlists, faixas e respostas de busca.
- Testes do reducer para abrir Spotify, trocar abas, abrir playlist e voltar ao início.
- Testes do comando de reprodução para faixa e contexto usando o `deviceId` correto.
- Testes de estados vazios, `401`, `403` e `429`.
- Build de produção e verificação visual no navegador em 1672 × 941.
- Verificação manual: card e ícone abrem o app; seta retorna; busca real funciona; tocar em faixa inicia reprodução e atualiza o player inferior.

## Decisões deixadas ao implementador

- Valores exatos de espaçamento e tamanhos internos, desde que mantenham a composição da referência e os alvos mínimos.
- Estratégia de cache em memória e duração curta para evitar requisições duplicadas.
- Organização interna dos adaptadores de resposta, desde que permaneçam testáveis e independentes do React.
