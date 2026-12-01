# Player touchscreen preparado para Spotify

## Intenção

Transformar o player da tela inicial em um componente realmente interativo para demonstração local, preservando o visual exato da referência e deixando a fonte de dados desacoplada para futura integração com Spotify.

## Objetivos

- Playlist local de teste com quatro faixas, capas, título, artista e duração.
- Favorito, aleatório, anterior, play/pausa, próxima e repetir funcionais.
- Progresso automático durante a reprodução e barra tocável/arrastável.
- Estado sincronizado entre o player principal e o rodapé.
- Feedback visual touchscreen sem alterar a composição em repouso.
- Modelo de faixa e comandos compatíveis com uma futura camada Spotify.
- Login real com Spotify por OAuth Authorization Code + PKCE.
- Reprodução e metadados reais pelo Web Playback SDK quando autenticado.
- Playlist local mantida como fallback quando desconectado.

## Fora do escopo agora

- Persistência de favoritos após recarregar a página.
- Homologação comercial do Spotify Embedded SDK/Spotify Connect.

## Abordagens consideradas

1. Playlist local desacoplada, escolhida: funciona offline, permite testar toda a interface e depois trocar o adaptador local por Spotify.
2. Spotify diretamente agora: daria dados reais, mas exige credenciais, login, internet e regras do Web Playback SDK antes de validar a experiência touchscreen.

## Estrutura

- `tracks`: dados locais com identificador, título, artista, duração e capa.
- Estado do player no reducer: faixa atual, posição, reprodução, favorito, aleatório e repetição.
- Comandos genéricos: play/pause, seek, previous, next, shuffle, repeat e favorite.
- Componente visual de capa e informações sobreposto à imagem mestre, cobrindo somente as regiões que precisam mudar.
- Controles transparentes independentes sobre cada ícone da referência.
- Futuro adaptador Spotify traduzirá eventos do SDK para os mesmos comandos e estado.
- O adaptador Spotify usa o Client ID público `c975847d539940a4846dd05cd39914ba`, PKCE sem Client Secret e callback local `http://127.0.0.1:3000/callback`.
- Tokens ficam no navegador durante o teste e são renovados com refresh token.

## Comportamento

- `play`: alterna reprodução e pausa; tocando, a posição avança a cada segundo.
- `previous`: volta ao início quando a posição está acima de três segundos; caso contrário, seleciona a faixa anterior.
- `next`: seleciona a próxima faixa; em modo aleatório escolhe outra faixa.
- `repeat`: alterna entre desligado, repetir playlist e repetir faixa.
- `favorite`: alterna o favorito da faixa atual.
- Barra de progresso: aceita toque ou arraste e atualiza a posição imediatamente.
- Ao terminar: repete a faixa, avança na playlist ou pausa ao final, conforme o modo.

## Validação

- Testes do reducer para todos os comandos e limites do progresso.
- Build de produção.
- Teste no navegador dos controles, troca de capa/dados e sincronização com o rodapé.
