/* Müviuz · o que muda com o tempo fica aqui.
   Lista vazia ([]) ou texto vazio ("") esconde o bloco inteiro e o link dele no menu: discos, casas, arcanos, cartas (galeria), video e redes. */
window.KIT = {
  email: "contatomuviuz@gmail.com",
  /* texto completo do botão "Copiar release" (na página ele é mais curto, para não repetir a abertura) */
  release: "Müviuz é DJ, produtor e cantor de São Paulo, com um repertório de pop house e dance-pop. Faz música para a pista cantar junto e dançar de olho fechado, com brasilidade aparecendo como memória quando a noite pede.\n\nEm 2026, levou o som a festas e eventos corporativos na capital paulista e foi homenageado no Prêmio Rolês LGBT, na categoria Melhor DJ LGBT+ de São Paulo.",
  /* endereço do app da web que grava na planilha dele (ver fonte/inscricao). Vazio = o formulário não aparece no site */
  inscricao: "https://script.google.com/macros/s/AKfycbw0b3TJvVHoWyMlKpY6De9oga4FleCVskFr66MJzWjpm3xzEhh1Gkz4gLrQqXtiPxru/exec",
  /* true = o bloco aparece mesmo sem o endereço acima, só para ver; o envio avisa que ainda não abriu e nada é gravado */
  inscricaoPrevia: false,
  /* tipo do CD: 0 = teia, 1 = cristais, 2 = galáxia */
  discos: [
    { cd: 1, capa: "capa1", titulo: "Home Sessions Vol. 1: Drive and Mix", info: "Set completo · 35 min", onde: "YouTube", link: "https://youtu.be/Vwgo2cLHvr0", player: "https://www.youtube-nocookie.com/embed/Vwgo2cLHvr0?autoplay=1&rel=0" },
    { cd: 2, capa: "capa3", titulo: "Set Brunch Latino", info: "Set completo · 54 min", onde: "YouTube", link: "https://youtu.be/M2XZsNYvPCw", player: "https://www.youtube-nocookie.com/embed/M2XZsNYvPCw?autoplay=1&rel=0" }
  ],
  /* bloco "Tire sua carta". disco = posição na lista de cima (0 é o primeiro) e abre o player; sem disco, usa o link */
  arcanos: [
    { arte: "lua", numero: "XVIII", nome: "A Lua", titulo: "Home Sessions Vol. 1", frase: "Para dirigir de noite, sem pressa de chegar.", disco: 0, botao: "Ouvir o set" },
    { arte: "estrela", numero: "XVII", nome: "A Estrela", titulo: "O que vem por aí", frase: "Os próximos sets já estão no céu.", link: "#proximos", botao: "Ver próximos sets" },
    { arte: "sol", numero: "XIX", nome: "O Sol", titulo: "Set Brunch Latino", frase: "Para a festa que começa de dia.", disco: 1, botao: "Ouvir o set" }
  ],
  /* vídeo do "Ao vivo". somVideo: true mostra o botão "Ligar o som" */
  video: "assets/videos/ao-vivo.mp4", capaVideo: "assets/videos/ao-vivo.jpg", somVideo: true,
  /* perfis que aparecem no fim do bloco Música */
  casas: [
    { nome: "YouTube", user: "@Muviuz", url: "https://www.youtube.com/@Muviuz" },
    { nome: "Spotify", user: "Müviuz", url: "https://open.spotify.com/artist/6p9LA7iAVdg5b8yoop9Pno" },
    { nome: "SoundCloud", user: "muviuz", url: "https://soundcloud.com/muviuz-742708286" }
  ],
  redes: [
    { nome: "Instagram", user: "@muviuz", url: "https://www.instagram.com/muviuz" },
    { nome: "TikTok", user: "@muviuz", url: "https://www.tiktok.com/@muviuz" },
    { nome: "YouTube", user: "@Muviuz", url: "https://www.youtube.com/@Muviuz" },
    { nome: "Spotify", user: "Müviuz", url: "https://open.spotify.com/artist/6p9LA7iAVdg5b8yoop9Pno" },
    { nome: "SoundCloud", user: "muviuz", url: "https://soundcloud.com/muviuz-742708286" },
    { nome: "Komi", user: "muviuz", url: "https://muviuz.komi.io" }
  ],
  /* ordem alterna fundo e pose */
  cartas: [
    ["c1", "Müviuz com expressão de vilão sob luz vermelha e azul"], ["c2", "Müviuz de camiseta verde com as mãos no queixo"], ["c3", "Müviuz de perfil com fone de ouvido"],
    ["c4", "Müviuz com a mão no cabelo"], ["c5", "Müviuz tocando na cabine"], ["c6", "Müviuz fazendo sinal de paz"],
    ["c7", "Müviuz visto de cima em piso xadrez"], ["c8", "Müviuz inclinado olhando para a câmera"], ["c9", "Müviuz olhando para o lado sob luz vermelha"]
  ]
};
