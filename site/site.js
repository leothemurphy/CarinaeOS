// CarinaeOS — o site. Demonstração da Dock, abas, copiar e a versão mais recente.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // ---------- topo com linha ao rolar ----------
  const topo = $("#topo");
  const marcar = () => topo && topo.classList.toggle("rolado", scrollY > 8);
  addEventListener("scroll", marcar, { passive: true }); marcar();

  // ---------- a área de trabalho: Dock na beira de baixo, menu da lótus, música, lançador ----------
  const ecra = $("#area-ecra");
  if (ecra) {
    let esconder = 0;
    const mostrarDock = () => { clearTimeout(esconder); ecra.classList.add("com-dock"); };
    const talvezEsconder = () => {
      clearTimeout(esconder);
      esconder = setTimeout(() => { if (!ecra.classList.contains("com-faixa")) ecra.classList.remove("com-dock"); }, 700);
    };
    const beira = $(".area-beira"), dockImg = $(".area-dock"), dockToque = $(".area-toque-dock");
    [beira, dockToque].forEach(el => {
      el.addEventListener("mouseenter", mostrarDock);
      el.addEventListener("mouseleave", talvezEsconder);
    });
    // no toque não há "encostar": tocar na beira mostra a Dock
    beira.addEventListener("click", () => ecra.classList.toggle("com-dock"));
    const fechar = (menos) => ["menu", "musica", "faixa"].forEach(n => { if (n !== menos) ecra.classList.remove("com-" + n); });
    $$(".area-toque").forEach(b => b.addEventListener("click", e => {
      e.stopPropagation();
      const n = b.dataset.abre;
      fechar(n);
      ecra.classList.toggle("com-" + n);
      if (n === "faixa" && !ecra.classList.contains("com-faixa")) talvezEsconder();
    }));
    ecra.addEventListener("click", e => {
      if (e.target.closest(".area-toque, .area-beira")) return;
      fechar(""); talvezEsconder();
    });
    addEventListener("keydown", e => { if (e.key === "Escape") { fechar(""); talvezEsconder(); } });
    dockImg && dockImg.decode && dockImg.decode().catch(() => {});
  }

  // ---------- a Dock: capturas reais de cada modelo ----------
  const foto = $("#dock-foto"), desc = $("#dock-desc");
  const textos = {
    fluent: ["Padrão", "O modelo padrão: um holofote desliza por baixo do ícone onde está o rato."],
    simples: ["Sem efeitos", "Sem animações: o ícone só acende. Para quem prefere tudo quieto ou tem um computador mais modesto."],
    icones: ["Só ícones", "Sem fundo nenhum, só os ícones sobre o papel de parede. Ao passar o rato, ondas como um sonar."],
    orbita: ["Órbita", "Um anel gira à volta do ícone onde está o rato."],
    glass: ["Vidro", "Vidro mais fino, com brilho na aresta. O ícone inclina-se na direção do rato."],
    windows: ["Windows 11", "Barra inteira no fundo do ecrã com os ícones ao centro, a pesquisa e o relógio, como no Windows 11."]
  };
  const escolherDock = b => {
    $$("[data-dock]").forEach(x => x.setAttribute("aria-selected", x === b ? "true" : "false"));
    const n = b.dataset.dock, t = textos[n] || ["", ""];
    foto.src = "img/real/dock-" + n + ".webp";
    foto.width = n === "windows" ? 2560 : 880;
    foto.alt = "A Dock do CarinaeOS no modelo " + t[0] + ", com o rato por cima do ícone Fotos";
    foto.parentElement.classList.toggle("largo", n === "windows");
    desc.textContent = t[1];
  };
  if (foto && desc) {
    Object.keys(textos).forEach(n => { const i = new Image(); i.src = "img/real/dock-" + n + ".webp"; });
    $$("[data-dock]").forEach(b => b.addEventListener("click", () => escolherDock(b)));
    $(".dock-escolha")?.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const bs = $$("[data-dock]"), i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      const n = bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length];
      n.focus(); escolherDock(n);
    });
  }

  // ---------- abas de juntar as partes ----------
  const abas = $$(".abas [role=tab]");
  const escolherAba = b => {
    if (!b) return;
    abas.forEach(x => {
      const sel = x === b;
      x.setAttribute("aria-selected", sel ? "true" : "false");
      const p = document.getElementById(x.getAttribute("aria-controls"));
      if (p) p.hidden = !sel;
    });
  };
  abas.forEach(b => b.addEventListener("click", () => escolherAba(b)));
  const so = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent).toLowerCase();
  if (so.includes("mac") || so.includes("linux")) escolherAba($("#a-mac"));

  // ---------- copiar ----------
  $$(".copiar").forEach(b => b.addEventListener("click", async () => {
    const texto = b.dataset.texto || b.parentElement.querySelector("code").textContent;
    try { await navigator.clipboard.writeText(texto); b.textContent = "Copiado"; }
    catch { b.textContent = "Selecione e copie"; }
    setTimeout(() => { b.textContent = "Copiar"; }, 1800);
  }));

  // ---------- a versão mais recente, direto das Releases do GitHub ----------
  const tam = n => n >= 1e9 ? (n / 1073741824).toLocaleString("pt-PT", { maximumFractionDigits: 1 }) + " GB"
                             : Math.round(n / 1048576) + " MB";
  fetch("https://api.github.com/repos/leothemurphy/CarinaeOS/releases?per_page=30")
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(lista => {
      const v = lista.find(r => r.tag_name.startsWith("carinaeos-v") && r.assets.some(a => a.name.endsWith(".parte00")));
      if (!v) return;
      const partes = v.assets.filter(a => /\.parte\d+$/.test(a.name)).sort((a, b) => a.name.localeCompare(b.name));
      const nome = v.tag_name.replace("carinaeos-v", "").replace(/-beta/, " beta").replace(/-teste-(\d+)/, " (teste $1)");
      $("#versao") && ($("#versao").textContent = nome);
      $("#pagina-versao") && ($("#pagina-versao").href = v.html_url);
      $("#tamanho") && ($("#tamanho").textContent = tam(partes.reduce((s, a) => s + a.size, 0)) + (partes.length > 1 ? ` em ${partes.length} partes` : ""));
      partes.slice(0, 2).forEach((a, i) => {
        const el = $("#parte0" + i); if (!el) return;
        el.href = a.browser_download_url;
        const t = $("#t-parte0" + i); if (t) t.textContent = tam(a.size);
      });
      if (v.tag_name !== "carinaeos-v1.0-beta" && $("#sha")) {
        const sha = v.assets.find(a => a.name.endsWith(".sha256"));
        $("#sha").textContent = sha ? "Veja o arquivo " + sha.name + " na página da versão." : "Veja a página da versão.";
      }
    })
    .catch(() => {});
})();
