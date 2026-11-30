# O que mudou no CarinaeOS

Registo das alterações feitas ao sistema, da mais recente para a mais antiga.
Regra de base: tudo o que entra existe na sessão **Wayland** (a principal) e na **X11**.
O que não funciona no Wayland fica só na X11, e a interface esconde-o no Wayland em vez de mostrar uma opção morta.

## Novembro de 2026

### Site
- Site redesenhado de raiz: maquete do ambiente feita em HTML (sem capturas de ecrã pessoais),
  demonstração viva dos seis modelos da Dock, os 22 apps, as Configurações, as ferramentas,
  a ficha técnica e a página de download com a versão lida das Releases do GitHub.

### Dock e lançador
- **Grupos (pastas) do lançador já não se perdem.** Ao sair da sessão, a Faixa podia ler o
  `faixa.json` vazio e gravar por cima a lista "semeada" de origem. Agora só grava depois de
  ter lido o ficheiro com sucesso, guarda sempre uma cópia (`faixa.json.copia`) antes de gravar
  e lê a cópia se o original estiver ilegível.
- **Beira direita da Dock**: a faixa invisível que abre o lançador passou a ter a altura toda do
  ecrã (menos a barra) e é reposta por cima das janelas sempre que o rato sai dela, para que
  nenhuma janela em ecrã inteiro a tape.
- Dentro das pastas, o "−" de remover só aparece no modo de organizar.
- Pasta maximizada ocupa o ecrã inteiro e reorganiza os ícones.
- Ícones em falta: os apps sem ícone recebem o ícone genérico em vez de um quadrado vazio.

### Aplicativos
- **Desinstalar qualquer app**, de qualquer origem (Debian, Flatpak, AppImage, sites como app,
  atalhos locais). A lista de desinstalar passou a ler as mesmas pastas que o lançador.
- **Atalhos fantasma**: ao desinstalar, os `.desktop` órfãos são limpos; um gancho do APT
  (`80carinaeos-fantasmas`) faz a mesma limpeza depois de cada remoção.
- Ícone e nome do gestor de arquivos atualizados para "Documentos".

### Cadeado
- Apps feitos de páginas web (ex.: Facebook instalado como app) e outros apps instalados só
  para o utilizador agora ficam trancados de verdade. O atalho é trancado no próprio sítio e o
  comando original fica guardado em `X-CarinaeOS-Cadeado-Exec=`, para destrancar sem perdas.

### Configurações (tudo num só lugar)
- Tudo o que funcionava no Supernova e na Carinae Central passou para as **Configurações**.
  Os perfis de aparência ("parecido com Mac/Windows") foram retirados.
- Cada ferramenta da Central tem a sua página com o próprio nome: Firewall, Cadeado,
  Acesso remoto (SSH), Entrada, Calendários, Área de transferência, Janelas e Alt+Tab,
  Celular, Drivers, Jogos, Vindo do Windows; Carinae Casa, Atualizações e Etiquetas abrem o
  respetivo app.
- Os modelos da Dock, das janelas, do rato e dos ecrãs aparecem como cartões nas páginas
  correspondentes.
- O Supernova e a Central continuam instalados até serem testados; depois saem.

### Carinae Central no Wayland
- Alt+Tab e várias opções não faziam efeito no Wayland porque eram gravadas no ficheiro da
  sessão X11. Passaram a ser gravadas nos dois (`carinaeos-shell.json` e
  `carinaeos-shell-wl.json`).
- Firewall: a Central passou a falar com o **nftables** (o firewall real do sistema) em vez do ufw.
- SSH: o estado tem em conta o `ssh.socket`; desligar desliga também o socket.
- Área de transferência e celular: chamadas D-Bus feitas com `busctl` (o `qdbus6` não existe).
- Luz noturna funciona no Wayland pela própria barra.
- Opções que só existem na X11 ficam escondidas no Wayland.

### Ponto de restauro
- Os pontos de restauro não apareciam: o Timeshift estava apontado para a partição antiga do
  disco HDD. Agora usa o disco do sistema, e o app Atualizações corrige isso sozinho se voltar
  a acontecer (guarda uma cópia da configuração antiga).
- Reiniciar depois de atualizar funciona na sessão Wayland.

## Em preparação
- Ponto de restauro completo, cifrado com senha, que se pode descarregar para um disco ou pen.
- Na ISO, logo no arranque, a opção "Restaurar a partir de um ponto de restauro": carrega o
  ficheiro, pede a senha e pergunta se substitui só as partições do CarinaeOS ou o disco todo.
- Gravidade-wl: Meta+V para a área de transferência, Meta+Alt+1/2/3 e efeitos de janela.
