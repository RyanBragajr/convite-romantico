// =====================================================================
//  Convite pra sair: lógica
//  © 2026 Braguinha (github.com/RyanBragaJr). Todos os direitos reservados.
//  Uso, cópia ou modificação só com autorização do autor.
//
//  O conteúdo vem do config.js. Aqui fica só o funcionamento:
//  telas, botão "Não" fugindo, escolhas, resumo e WhatsApp.
// =====================================================================
(() => {
  "use strict";

  const C = window.CONFIG;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const card = $("#card");
  const progresso = $("#progresso");
  const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Respostas da pessoa
  // hora = horário exato ("19:30") | periodo = nome do período ("À noite")
  const estado = { data: "", hora: "", periodo: "", programa: [], comida: [] };

  // ---------------------------------------------------------------
  //  Utilidades
  // ---------------------------------------------------------------
  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const juntar = (lista) => {
    try {
      return new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" }).format(lista);
    } catch {
      return lista.join(", ");
    }
  };

  // "2026-05-30" -> "sábado, 30 de maio" (sem bug de fuso horário)
  const formatarData = (iso) => {
    if (!iso) return "";
    const [a, m, d] = iso.split("-").map(Number);
    return new Date(a, m - 1, d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  };

  // "19:00" -> "19h" | "19:30" -> "19h30"
  const formatarHora = (h) => {
    if (!h) return "";
    const [hh, mm] = h.split(":");
    return mm === "00" ? `${Number(hh)}h` : `${Number(hh)}h${mm}`;
  };

  // "19:00" -> "às 19h" | "01:00" -> "à 1h" | "12:00" -> "ao meio-dia"
  const fraseHora = (h) => {
    const [hh, mm] = h.split(":").map(Number);
    if (mm === 0 && hh === 0) return "à meia-noite";
    if (mm === 0 && hh === 12) return "ao meio-dia";
    return `${hh === 1 ? "à" : "às"} ${formatarHora(h)}`;
  };

  const periodoEscolhido = () => (C.quando.periodos || []).find((p) => p.nome === estado.periodo);

  const hojeISO = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  };

  const valores = (extra = {}) => {
    const p = periodoEscolhido();
    return {
      nome: C.paraQuem,
      seuNome: C.seuNome,
      data: formatarData(estado.data),
      hora: estado.hora ? formatarHora(estado.hora) : p ? p.resumo || p.nome : "",
      horario: estado.hora ? fraseHora(estado.hora) : p ? p.frase || p.nome.toLowerCase() : "",
      programa: juntar(estado.programa),
      comida: juntar(estado.comida),
      ...extra,
    };
  };

  // Troca {palavras}. Linhas que usam um valor vazio são removidas.
  const preencher = (modelo = "", extra) => {
    const v = valores(extra);
    return String(modelo)
      .split("\n")
      .filter((linha) => [...linha.matchAll(/\{(\w+)\}/g)].every((m) => v[m[1]]))
      .map((linha) => linha.replace(/\{(\w+)\}/g, (_, t) => v[t]))
      .join("\n");
  };

  const midia = (tela) =>
    tela.imagem
      ? `<img class="midia-img" src="${esc(tela.imagem)}" alt="">`
      : tela.emoji
        ? `<div class="midia-emoji" aria-hidden="true">${esc(tela.emoji)}</div>`
        : "";

  const etiqueta = (tela, extra) => {
    const txt = tela.etiqueta ? preencher(tela.etiqueta, extra) : "";
    return txt ? `<p class="etiqueta">${esc(txt)}</p>` : "";
  };

  const botaoVoltar = () => `<button type="button" class="voltar" data-acao="voltar">← voltar</button>`;

  function mostrarAviso(texto) {
    const aviso = $("#aviso");
    aviso.textContent = texto;
    aviso.classList.add("visivel");
    clearTimeout(mostrarAviso.t);
    mostrarAviso.t = setTimeout(() => aviso.classList.remove("visivel"), 2600);
  }

  // ---------------------------------------------------------------
  //  Telas
  // ---------------------------------------------------------------
  const ETAPAS = ["quando", "programa", "comida"].filter((id) => C[id].ativa);
  const numeroEtapa = (id) => ({ etapa: `${ETAPAS.indexOf(id) + 1} de ${ETAPAS.length}` });

  const telas = [
    C.abertura.ativa && { id: "abertura", render: telaAbertura },
    { id: "pergunta", render: telaPergunta, progresso: true },
    C.reacao.ativa && { id: "reacao", render: telaReacao },
    C.quando.ativa && { id: "quando", render: telaQuando, progresso: true },
    C.programa.ativa && { id: "programa", render: telaOpcoes("programa"), progresso: true },
    C.comida.ativa && { id: "comida", render: telaOpcoes("comida"), progresso: true },
    { id: "final", render: telaFinal, progresso: true },
    // fora do caminho normal: só se chega clicando no "Não" cansado
    { id: "recusa", render: telaRecusa, semProgresso: true },
  ].filter(Boolean);

  const indiceDe = (id) => telas.findIndex((t) => t.id === id);

  function telaAbertura(el) {
    const t = C.abertura;
    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      <p class="texto">${esc(preencher(t.texto))}</p>
      <div class="botoes">
        <button type="button" class="botao botao-principal" data-acao="proxima">${esc(t.botao)}</button>
      </div>`;
  }

  function telaPergunta(el) {
    const t = C.pergunta;
    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      <p class="texto">${esc(preencher(t.texto))}</p>
      <p class="provocacao" aria-live="polite"></p>
      <div class="botoes">
        <button type="button" class="botao botao-principal botao-sim" data-acao="sim">${esc(t.botaoSim)}</button>
        <button type="button" class="botao botao-secundario botao-nao">${esc(t.botaoNao)}</button>
      </div>`;
    prepararNao($(".botao-nao", el), $(".botao-sim", el), $(".provocacao", el));
  }

  function telaReacao(el) {
    const t = C.reacao;
    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      <p class="texto">${esc(preencher(t.texto))}</p>
      <div class="botoes">
        <button type="button" class="botao botao-principal" data-acao="proxima">${esc(t.botao)}</button>
      </div>`;
  }

  function telaQuando(el) {
    const t = C.quando;
    el.innerHTML = `
      ${botaoVoltar()}
      ${midia(t)}
      ${etiqueta(t, numeroEtapa("quando"))}
      <h1 class="titulo">${esc(t.titulo)}</h1>
      ${t.texto ? `<p class="texto">${esc(t.texto)}</p>` : ""}
      <div class="campo">
        <label for="campo-data">${esc(t.rotuloData)}</label>
        <input type="date" id="campo-data" min="${hojeISO()}" value="${esc(estado.data)}">
      </div>
      <div class="campo">
        <span class="rotulo-campo" id="rotulo-hora">${esc(t.rotuloHora)}</span>
        <div class="periodos" role="group" aria-labelledby="rotulo-hora">
          ${(t.periodos || [])
            .map(
              (p) => `
            <button type="button" class="opcao-periodo" data-periodo="${esc(p.nome)}" aria-pressed="${estado.periodo === p.nome}">
              <span aria-hidden="true">${esc(p.emoji)}</span>${esc(p.nome)}
            </button>`
            )
            .join("")}
        </div>
        ${
          t.rotuloHoraExata
            ? `<label class="rotulo-exato" for="campo-hora">${esc(t.rotuloHoraExata)}</label>
               <input type="time" id="campo-hora" value="${esc(estado.hora)}">`
            : ""
        }
      </div>
      <div class="botoes">
        <button type="button" class="botao botao-principal" data-acao="proxima" id="avancar">${esc(t.botao)}</button>
      </div>`;

    const campoData = $("#campo-data", el);
    const campoHora = $("#campo-hora", el);
    const avancar = $("#avancar", el);
    const marcarPeriodos = () =>
      $$(".opcao-periodo", el).forEach((o) => o.setAttribute("aria-pressed", o.dataset.periodo === estado.periodo));
    const validar = () => {
      avancar.disabled = !(estado.data && estado.data >= hojeISO() && (estado.periodo || estado.hora));
    };

    campoData.addEventListener("input", () => {
      estado.data = campoData.value;
      validar();
    });
    // escolher um período apaga o horário exato, e vice-versa
    $$(".opcao-periodo", el).forEach((b) =>
      b.addEventListener("click", () => {
        estado.periodo = b.dataset.periodo;
        estado.hora = "";
        if (campoHora) campoHora.value = "";
        marcarPeriodos();
        validar();
      })
    );
    campoHora?.addEventListener("input", () => {
      estado.hora = campoHora.value;
      if (estado.hora) estado.periodo = "";
      marcarPeriodos();
      validar();
    });
    validar();
  }

  // Tela de cards (usada por "programa" e "comida")
  function telaOpcoes(chave) {
    return (el) => {
      const t = C[chave];
      const ordem = t.opcoes.map((o) => o.nome);
      el.innerHTML = `
        ${botaoVoltar()}
        ${midia(t)}
        ${etiqueta(t, numeroEtapa(chave))}
        <h1 class="titulo">${esc(t.titulo)}</h1>
        ${t.texto ? `<p class="texto">${esc(t.texto)}</p>` : ""}
        <div class="grade" role="group" aria-label="${esc(t.titulo)}">
          ${t.opcoes
            .map(
              (o) => `
            <button type="button" class="opcao-card" data-nome="${esc(o.nome)}" aria-pressed="${estado[chave].includes(o.nome)}">
              <span class="emoji" aria-hidden="true">${esc(o.emoji)}</span>${esc(o.nome)}
            </button>`
            )
            .join("")}
        </div>
        <div class="botoes">
          <button type="button" class="botao botao-principal" data-acao="proxima" id="avancar">${esc(t.botao)}</button>
        </div>`;

      const avancar = $("#avancar", el);
      const validar = () => {
        avancar.disabled = estado[chave].length === 0;
      };
      $$(".opcao-card", el).forEach((b) =>
        b.addEventListener("click", () => {
          const nome = b.dataset.nome;
          const marcados = new Set(t.multiplo ? estado[chave] : []);
          if (t.multiplo && marcados.has(nome)) marcados.delete(nome);
          else marcados.add(nome);
          estado[chave] = ordem.filter((n) => marcados.has(n));
          $$(".opcao-card", el).forEach((o) => o.setAttribute("aria-pressed", marcados.has(o.dataset.nome)));
          validar();
        })
      );
      validar();
    };
  }

  function telaFinal(el) {
    const t = C.final;
    const v = valores();
    const r = t.rotulos || {};
    const itens = [
      estado.data && { icone: "🗓️", rotulo: r.dia, valor: v.data },
      v.hora && { icone: "⏰", rotulo: r.hora, valor: v.hora },
      estado.programa.length && { icone: "🎟️", rotulo: r.programa, valor: v.programa },
      estado.comida.length && { icone: "🍽️", rotulo: r.comida, valor: v.comida },
    ].filter(Boolean);

    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      ${preencher(t.texto) ? `<p class="texto">${esc(preencher(t.texto))}</p>` : ""}
      ${
        itens.length
          ? `<div class="resumo">${itens
              .map(
                (i, n) => `
          <div class="item${itens.length % 2 && n === itens.length - 1 ? " largo" : ""}">
            <span class="icone" aria-hidden="true">${i.icone}</span>
            <div><div class="rotulo">${esc(i.rotulo)}</div><div class="valor">${esc(i.valor)}</div></div>
          </div>`
              )
              .join("")}</div>`
          : ""
      }
      <div class="botoes">
        ${t.botaoWhats ? `<button type="button" class="botao botao-principal" data-acao="whats">${esc(t.botaoWhats)}</button>` : ""}
        ${t.botaoCopiar ? `<button type="button" class="botao botao-secundario" data-acao="copiar">${esc(t.botaoCopiar)}</button>` : ""}
        ${linkInstagram() && C.instagram?.botao ? `<a class="botao botao-secundario" href="${esc(linkInstagram())}" target="_blank" rel="noopener">${esc(C.instagram.botao)}</a>` : ""}
      </div>
      ${t.ps ? `<p class="ps">${esc(t.ps)}</p>` : ""}
      ${t.mudarPlano ? `<button type="button" class="link" data-acao="mudar">${esc(t.mudarPlano)}</button>` : ""}`;

    setTimeout(() => {
      estouroCoracoes(card, 36);
      if (t.chuva) chuvaDeCoracoes();
    }, 250);
  }

  // Só aparece se a pessoa clicar no "Não" pequeno do canto
  function telaRecusa(el) {
    const t = C.recusa || { titulo: "Tudo bem!" };
    el.innerHTML = `
      ${midia(t)}
      ${etiqueta(t)}
      <h1 class="titulo">${esc(preencher(t.titulo))}</h1>
      ${t.texto ? `<p class="texto">${esc(preencher(t.texto))}</p>` : ""}
      ${
        t.botaoWhats
          ? `<div class="botoes"><button type="button" class="botao botao-secundario" data-acao="whats-recusa">${esc(t.botaoWhats)}</button></div>`
          : ""
      }
      ${t.voltar ? `<button type="button" class="link" data-acao="pergunta">${esc(t.voltar)}</button>` : ""}`;
  }

  // ---------------------------------------------------------------
  //  O botão "Não" que foge
  // ---------------------------------------------------------------
  let naoSolto = null;

  function prepararNao(nao, sim, provocacao) {
    const t = C.pergunta;
    let fugas = 0;
    let ultimaFuga = 0;
    let ponteiro = { x: innerWidth / 2, y: innerHeight / 2 };

    let cansouEm = 0; // momento em que o "Não" foi pro cantinho (0 = ainda fugindo)

    const sobrepoe = (x, y, w, h, r, folga = 12) =>
      x < r.right + folga && x + w > r.left - folga && y < r.bottom + folga && y + h > r.top - folga;

    const provocar = (texto) => {
      if (!provocacao || !texto) return;
      provocacao.textContent = texto;
      provocacao.classList.remove("troca");
      void provocacao.offsetWidth;
      provocacao.classList.add("troca");
    };

    // tira o botão do card e passa a ser "fixed" no mesmo lugar
    const soltar = () => {
      if (nao.classList.contains("fugindo")) return;
      const r = nao.getBoundingClientRect();
      nao.style.left = `${r.left}px`;
      nao.style.top = `${r.top}px`;
      nao.classList.add("fugindo");
      document.body.appendChild(nao);
      naoSolto = nao;
      nao.getBoundingClientRect(); // força o navegador a aplicar antes de animar
    };

    // cansou de fugir: fica pequeno no canto inferior direito
    const cansar = () => {
      cansouEm = performance.now();
      nao.classList.add("cansado");
      nao.textContent = t.textoNaoCansado || t.botaoNao;
      nao.setAttribute("aria-label", nao.textContent);
      provocar(t.provocacaoFinal);
      irProCantinho(nao);
    };

    const fugir = (e) => {
      if (e) {
        e.preventDefault();
        if (typeof e.clientX === "number" && (e.clientX || e.clientY)) ponteiro = { x: e.clientX, y: e.clientY };
      }
      if (!nao.isConnected || cansouEm) return;
      // um toque dispara vários eventos (pointerdown + click): conta só uma fuga
      const agora = performance.now();
      if (agora - ultimaFuga < 350) return;
      ultimaFuga = agora;
      fugas++;
      soltar();

      if (t.simCresce) sim.style.setProperty("--escala", Math.min(1 + fugas * 0.1, 1.7).toFixed(2));
      if (t.cansaDepoisDe && fugas >= t.cansaDepoisDe) {
        cansar();
        return;
      }
      if (t.frasesNao?.length) nao.textContent = t.frasesNao[(fugas - 1) % t.frasesNao.length];
      if (t.provocacoes?.length) provocar(t.provocacoes[(fugas - 1) % t.provocacoes.length]);

      // novo lugar: longe do mouse/dedo e sem cobrir nada importante.
      // 1º tenta fora do card; se não couber (tela pequena), só evita o "Sim" e os textos.
      const margem = 16;
      const w = nao.offsetWidth;
      const h = nao.offsetHeight;
      const sorteia = () => [
        margem + Math.random() * Math.max(0, innerWidth - w - margem * 2),
        margem + Math.random() * Math.max(0, innerHeight - h - margem * 2),
      ];
      const longeDoDedo = (x, y) => Math.hypot(x + w / 2 - ponteiro.x, y + h / 2 - ponteiro.y) >= 170;
      const botaoTema = $("#tema");
      const evitarSempre = botaoTema && !botaoTema.hidden ? [botaoTema.getBoundingClientRect()] : [];
      const evitarCard = [card.getBoundingClientRect(), ...evitarSempre];
      const evitarTextos = [sim, ...card.querySelectorAll(".titulo, .texto, .provocacao, .etiqueta, .midia-emoji, .midia-img")]
        .map((el) => el.getBoundingClientRect())
        .concat(evitarSempre);

      let pos = null;
      for (const evitar of [evitarCard, evitarTextos]) {
        for (let i = 0; i < 60 && !pos; i++) {
          const [x, y] = sorteia();
          if (longeDoDedo(x, y) && !evitar.some((r) => sobrepoe(x, y, w, h, r))) pos = [x, y];
        }
        if (pos) break;
      }
      pos ??= sorteia();
      nao.style.left = `${pos[0]}px`;
      nao.style.top = `${pos[1]}px`;
    };

    // Enquanto foge: mouse chegando perto, dedo encostando ou Enter no teclado fazem fugir.
    // Depois de cansado: o clique vale de verdade e leva para a tela "recusa".
    nao.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && fugir(e));
    nao.addEventListener("pointerdown", (e) => !cansouEm && fugir(e));
    nao.addEventListener("click", (e) => {
      e.preventDefault();
      if (!cansouEm) return fugir(e);
      // ignora o clique do mesmo toque que fez ele cansar
      if (performance.now() - cansouEm < 500) return;
      irPara(indiceDe("recusa"));
    });
  }

  // posiciona o "Não" cansado no canto inferior direito (com animação)
  function irProCantinho(nao) {
    const margem = 16;
    nao.style.left = `${innerWidth - nao.offsetWidth - margem}px`;
    nao.style.top = `${innerHeight - nao.offsetHeight - margem}px`;
  }

  function soltarNao() {
    if (naoSolto) naoSolto.remove();
    naoSolto = null;
  }

  // mantém o "Não" dentro da tela se a janela mudar de tamanho
  addEventListener("resize", () => {
    if (!naoSolto) return;
    if (naoSolto.classList.contains("cansado")) return irProCantinho(naoSolto);
    const r = naoSolto.getBoundingClientRect();
    naoSolto.style.left = `${Math.min(r.left, innerWidth - r.width - 16)}px`;
    naoSolto.style.top = `${Math.min(r.top, innerHeight - r.height - 16)}px`;
  });

  // ---------------------------------------------------------------
  //  Navegação
  // ---------------------------------------------------------------
  let atual = -1;
  let ultimoPreenchido = 0;
  let trocando = false;

  async function irPara(indice) {
    if (trocando || indice < 0 || indice >= telas.length) return;
    trocando = true;
    soltarNao();

    if (atual >= 0 && !reduzMovimento) {
      const saida = card.animate(
        [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px) scale(.98)" }],
        { duration: 170, easing: "ease-in", fill: "forwards" }
      );
      // não fica preso se o navegador pausar a animação (aba em segundo plano, economia de bateria)
      await Promise.race([saida.finished, new Promise((r) => setTimeout(r, 220))]);
      saida.cancel();
    }

    atual = indice;
    const tela = telas[atual];
    card.dataset.tela = tela.id;
    tela.render(card);
    atualizarProgresso();
    scrollTo({ top: 0, behavior: reduzMovimento ? "auto" : "smooth" });

    if (!reduzMovimento) {
      card.animate(
        [{ opacity: 0, transform: "translateY(14px) scale(.98)" }, { opacity: 1, transform: "none" }],
        { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }
      );
    }
    trocando = false;
  }

  function atualizarProgresso() {
    const tela = telas[atual];
    const comProgresso = telas.filter((t) => t.progresso);
    if (tela.id === "abertura" || tela.semProgresso) {
      progresso.hidden = true;
      return;
    }
    let preenchidos = 0;
    for (let i = 0; i <= atual; i++) if (telas[i].progresso) preenchidos++;
    progresso.hidden = false;
    progresso.setAttribute("aria-label", `Passo ${preenchidos} de ${comProgresso.length}`);
    progresso.innerHTML = comProgresso
      .map((_, i) => {
        const cls = [i < preenchidos ? "cheio" : "", i === preenchidos - 1 && preenchidos > ultimoPreenchido ? "novo" : ""];
        return `<span class="${cls.join(" ").trim()}">♥</span>`;
      })
      .join("");
    ultimoPreenchido = preenchidos;
  }

  // ---------------------------------------------------------------
  //  Ações dos botões
  // ---------------------------------------------------------------
  card.addEventListener("click", (e) => {
    const b = e.target.closest("[data-acao]");
    if (!b || b.disabled) return;
    switch (b.dataset.acao) {
      case "proxima":
        irPara(atual + 1);
        break;
      case "voltar":
        irPara(atual - 1);
        break;
      case "sim":
        estouroCoracoes(b, 28);
        irPara(atual + 1);
        break;
      case "whats":
        abrirWhats(mensagem());
        break;
      case "whats-recusa":
        abrirWhats(preencher(C.recusa.mensagem));
        break;
      case "pergunta":
        irPara(indiceDe("pergunta"));
        break;
      case "copiar":
        copiarPlano();
        break;
      case "mudar": {
        const primeiraEtapa = ETAPAS.length ? indiceDe(ETAPAS[0]) : indiceDe("pergunta");
        irPara(primeiraEtapa);
        break;
      }
    }
  });

  const mensagem = () => preencher(C.final.mensagem);

  function abrirWhats(texto) {
    const numero = String(C.whatsapp || "").replace(/\D/g, "");
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
    window.open(url, "_blank", "noopener");
  }

  // link do perfil no Instagram (config.instagram.usuario); "" se não tiver
  const linkInstagram = () => {
    const usuario = String(C.instagram?.usuario || "").replace(/^@/, "").trim();
    return usuario ? `https://www.instagram.com/${encodeURIComponent(usuario)}/` : "";
  };

  async function copiarPlano() {
    const texto = mensagem();
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const area = document.createElement("textarea");
      area.value = texto;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;opacity:0;top:0;left:0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    mostrarAviso(C.final.copiado);
  }

  // ---------------------------------------------------------------
  //  Efeitos: corações de fundo, estouro e chuva
  // ---------------------------------------------------------------
  function coracoesDeFundo() {
    const caixa = $(".coracoes");
    const qtd = innerWidth < 500 ? 12 : 22;
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement("span");
      s.textContent = "♥";
      s.style.left = `${Math.random() * 100}%`;
      s.style.fontSize = `${10 + Math.random() * 22}px`;
      s.style.opacity = (0.12 + Math.random() * 0.3).toFixed(2);
      s.style.animationDuration = `${12 + Math.random() * 14}s`;
      s.style.animationDelay = `${-Math.random() * 26}s`;
      s.style.setProperty("--deriva", `${Math.random() * 80 - 40}px`);
      s.style.setProperty("--y", `${Math.random() * 100}%`);
      caixa.appendChild(s);
    }
  }

  function estouroCoracoes(origem, qtd = 24) {
    if (reduzMovimento) return;
    const r = origem.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + Math.min(r.height / 2, 120);
    const simbolos = ["❤️", "💖", "💕", "💗", "✨"];
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement("span");
      s.className = "estouro";
      s.textContent = simbolos[i % simbolos.length];
      s.style.left = `${cx}px`;
      s.style.top = `${cy}px`;
      s.style.fontSize = `${14 + Math.random() * 18}px`;
      document.body.appendChild(s);
      const ang = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 180;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 60;
      s.animate(
        [
          { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)`, opacity: 1, offset: 0.7 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 70}px)) scale(.9)`, opacity: 0 },
        ],
        { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.15,.7,.3,1)" }
      ).onfinish = () => s.remove();
    }
  }

  function chuvaDeCoracoes(qtd = 45) {
    if (reduzMovimento) return;
    const simbolos = ["❤️", "🌸", "💕", "💖", "✨", "🌷"];
    for (let i = 0; i < qtd; i++) {
      const s = document.createElement("span");
      s.className = "chuva";
      s.textContent = simbolos[i % simbolos.length];
      s.style.left = `${Math.random() * 100}vw`;
      s.style.top = "-40px";
      s.style.fontSize = `${14 + Math.random() * 16}px`;
      document.body.appendChild(s);
      const deriva = Math.random() * 120 - 60;
      const giro = Math.random() * 360 - 180;
      s.animate(
        [
          { transform: "translate(0, 0) rotate(0deg)", opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: `translate(${deriva}px, 112vh) rotate(${giro}deg)`, opacity: 0.9 },
        ],
        { duration: 3200 + Math.random() * 2600, delay: Math.random() * 2200, easing: "linear", fill: "backwards" }
      ).onfinish = () => s.remove();
    }
  }

  // ---------------------------------------------------------------
  //  Início
  // ---------------------------------------------------------------
  // As cores do config.js viram variáveis de CSS. As do modo escuro
  // só valem quando o <html> está com data-tema="escuro".
  function aplicarCores() {
    const c = C.cores || {};
    const e = C.tema?.escuro || {};
    const bloco = (seletor, vars) => {
      const linhas = Object.entries(vars).filter(([, v]) => v).map(([k, v]) => `${k}: ${v};`);
      return linhas.length ? `${seletor} { ${linhas.join(" ")} }\n` : "";
    };
    const css =
      bloco(":root", { "--rosa": c.principal, "--rosa-clara": c.clara, "--fundo": c.fundo, "--texto": c.texto }) +
      bloco(':root[data-tema="escuro"]', { "--fundo": e.fundo, "--card": e.card, "--texto": e.texto });
    if (!css) return;
    const estilo = document.createElement("style");
    estilo.textContent = css;
    document.head.appendChild(estilo);
  }

  // ---------------------------------------------------------------
  //  Tema claro / escuro
  //  O index.html já aplica o tema certo antes de desenhar a página;
  //  aqui ficam o botão e a troca animada.
  // ---------------------------------------------------------------
  const CHAVE_TEMA = "convite-tema";
  const sistemaEscuro = matchMedia("(prefers-color-scheme: dark)");

  const temaSalvo = () => {
    try {
      const t = localStorage.getItem(CHAVE_TEMA);
      return t === "claro" || t === "escuro" ? t : null;
    } catch {
      return null;
    }
  };

  const temaAtual = () => (document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro");

  function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;
    const botao = $("#tema");
    if (botao) {
      const rotulo = tema === "escuro" ? "Mudar para o modo claro" : "Mudar para o modo escuro";
      botao.setAttribute("aria-label", rotulo);
      botao.title = rotulo;
    }
    // cor da barra do navegador no celular acompanha o fundo
    const fundo = getComputedStyle(document.documentElement).getPropertyValue("--fundo").trim();
    $('meta[name="theme-color"]')?.setAttribute("content", fundo || "#fff5f8");
  }

  // troca o tema com um círculo que se espalha a partir do botão
  function trocarTema(botao) {
    const novo = temaAtual() === "escuro" ? "claro" : "escuro";
    try {
      localStorage.setItem(CHAVE_TEMA, novo);
    } catch {}
    if (reduzMovimento || !document.startViewTransition) return aplicarTema(novo);

    const r = botao.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transicao = document.startViewTransition(() => aplicarTema(novo));
    transicao.ready
      .then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
        )
      )
      .catch(() => {});
  }

  function prepararTema() {
    const cfg = C.tema || {};
    const salvo = temaSalvo();
    const padrao = cfg.padrao === "claro" || cfg.padrao === "escuro" ? cfg.padrao : null;
    aplicarTema(salvo || padrao || (sistemaEscuro.matches ? "escuro" : "claro"));

    // no "auto", se o celular mudar de tema com a página aberta, acompanha
    if (!salvo && !padrao) {
      sistemaEscuro.addEventListener?.("change", (ev) => {
        if (!temaSalvo()) aplicarTema(ev.matches ? "escuro" : "claro");
      });
    }

    const botao = $("#tema");
    if (botao && cfg.botao !== false) {
      botao.hidden = false;
      botao.addEventListener("click", () => trocarTema(botao));
    }
  }

  function mostrarCredito() {
    const cr = C.credito;
    const el = $("#credito");
    if (!el || !cr?.texto) return;
    const texto = esc(preencher(cr.texto));
    const insta = linkInstagram();
    const arroba = String(C.instagram?.usuario || "").replace(/^@/, "").trim();
    el.innerHTML =
      (cr.link ? `<a href="${esc(cr.link)}" target="_blank" rel="noopener">${texto}</a>` : texto) +
      (insta ? `<span class="sep" aria-hidden="true">·</span><a href="${esc(insta)}" target="_blank" rel="noopener">📸 @${esc(arroba)}</a>` : "") +
      (cr.direitos ? `<small class="direitos">${esc(cr.direitos)}</small>` : "");
    el.hidden = false;
  }

  if (C.tituloAba) document.title = C.tituloAba;
  aplicarCores();
  prepararTema();
  mostrarCredito();
  coracoesDeFundo();
  irPara(0);
})();
