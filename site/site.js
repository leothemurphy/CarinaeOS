// CarinaeOS — o site. Demonstração da Dock, abas, copiar e a versão mais recente.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // ---------- topo com linha ao rolar ----------
  const topo = $("#topo");
  const marcar = () => topo && topo.classList.toggle("rolado", scrollY > 8);
  addEventListener("scroll", marcar, { passive: true }); marcar();

  // ---------- relógio da maquete ----------
  const hora = $("#maq-hora");
  const tic = () => { if (hora) hora.textContent = new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }); };
  tic(); setInterval(tic, 30000);

  // ---------- a Dock, ao vivo ----------
  const dock = $("#demo-dock"), desc = $("#dock-desc");
  const textos = {
    fluent: "O modelo padrão. Um holofote desliza por baixo do ícone onde está o rato, e o ícone cresce um pouco.",
    simples: "Sem animações: o ícone só acende. Para quem prefere tudo quieto ou tem um computador mais modesto.",
    icones: "Sem fundo nenhum, só os ícones a flutuar sobre o papel de parede. Ao passar o rato, ondas como um sonar.",
    orbita: "Um anel gira à volta do ícone onde está o rato. Fundo escuro e discreto.",
    glass: "Vidro mais espesso, com brilho na aresta. O ícone inclina-se na direção do rato.",
    windows: "Barra inteira no fundo do ecrã com os ícones ao centro, como no Windows 11. Bom para quem chega do Windows."
  };
  const escolherDock = b => {
    $$("[data-dock]").forEach(x => x.setAttribute("aria-selected", x === b ? "true" : "false"));
    const nome = b.dataset.dock;
    dock.className = "demo-dock estilo-" + nome;
    dock.style.removeProperty("--x");
    desc.textContent = textos[nome] || "";
  };
  if (dock && desc) {
    $$("[data-dock]").forEach(b => b.addEventListener("click", () => escolherDock(b)));
    // setas esquerda/direita entre os modelos
    $(".dock-escolha")?.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const bs = $$("[data-dock]"), i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      const n = bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length];
      n.focus(); escolherDock(n);
    });
    // holofote e inclinação seguem o rato
    dock.addEventListener("mousemove", e => {
      const r = dock.getBoundingClientRect();
      dock.style.setProperty("--x", (e.clientX - r.left) + "px");
      dock.classList.add("sobre");
      if (dock.classList.contains("estilo-glass")) {
        dock.querySelectorAll("img").forEach(img => {
          const q = img.getBoundingClientRect();
          const dx = (e.clientX - (q.left + q.width / 2)) / 120, dy = (e.clientY - (q.top + q.height / 2)) / 120;
          img.style.setProperty("--ry", Math.max(-25, Math.min(25, dx * 25)) + "deg");
          img.style.setProperty("--rx", Math.max(-20, Math.min(20, -dy * 20)) + "deg");
        });
      }
    });
    dock.addEventListener("mouseleave", () => {
      dock.classList.remove("sobre");
      dock.querySelectorAll("img").forEach(img => { img.style.removeProperty("--ry"); img.style.removeProperty("--rx"); });
    });
    const primeiro = $("[data-dock][aria-selected=true]") || $("[data-dock]");
    if (primeiro) escolherDock(primeiro);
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
