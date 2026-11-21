const API = "https://script.google.com/macros/s/AKfycbxQ1KClYsUKEQx6HSs9FA74BETKEaOWIs41svp8LCdsOhlzbWazxCPrqVO6YXtLND0jgA/exec";
const TIMEOUT_MS = 20000;

/* ---------- helpers ---------- */

// Build an element. Strings become text nodes; never parsed as HTML.
function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
  for (const k of kids) n.append(typeof k === "string" ? document.createTextNode(k) : k);
  return n;
}

function strip(thin) {
  return el("div", { class: thin ? "blocks thin" : "blocks" });
}

function cursor() {
  return el("span", { class: "cursor", "aria-hidden": "true" }, "_");
}

// Single request with timeout. Resolves to parsed JSON or rejects.
function call(options) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  return fetch(API, Object.assign({
    signal: ctrl.signal,
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "follow"
  }, options))
    .then((r) => r.text())
    .then((t) => JSON.parse(t))
    .finally(() => clearTimeout(timer));
}

function randomHex() {
  const b = crypto.getRandomValues(new Uint8Array(3));
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
}

/* ---------- share page ---------- */

function initShare() {
  const form = document.getElementById("form");
  const txt = document.getElementById("txt");
  const hp = document.getElementById("website");
  const btn = document.getElementById("send");
  const readout = document.getElementById("readout");
  const status = document.getElementById("status");
  let sending = false;

  function setStatus(msg, assertive) {
    status.setAttribute("aria-live", assertive ? "assertive" : "polite");
    status.textContent = msg;
  }

  function count() {
    readout.textContent = "CARACTERES " + String(txt.value.length).padStart(4, "0") + " / 2000";
  }

  function clearError() {
    if (form.classList.contains("is-error")) {
      form.classList.remove("is-error");
      btn.textContent = "ENVIAR";
      setStatus("", false);
    }
  }

  function showError() {
    sending = false;
    txt.readOnly = false;
    btn.disabled = false;
    btn.textContent = "REINTENTAR";
    form.classList.add("is-error");
    setStatus("No se pudo enviar. El texto sigue aquí y no se ha borrado. Revisa la conexión e inténtalo de nuevo.", true);
  }

  function showReceived() {
    const h = el("h2", { class: "done-title sliced", "data-text": "RECIBIDO.", tabindex: "-1" }, "RECIBIDO.");
    form.replaceChildren(
      h,
      el("p", { class: "tag" }, "PENDIENTE DE REVISIÓN"),
      el("p", {}, "Todavía no está publicado. Se revisará antes de publicarse y se tacharán los datos que identifiquen a alguien."),
      el("p", {}, "No hay aviso de publicación. Consulta el muro más tarde."),
      el("a", { class: "btn g3", href: "leer.html" }, "VER EL MURO"),
      el("a", { class: "plain", href: "index.html" }, "Enviar otro texto")
    );
    h.focus();
  }

  txt.addEventListener("input", () => { count(); clearError(); });
  count();

  btn.addEventListener("click", () => {
    if (sending) return;
    const text = txt.value;
    if (!text.trim()) {
      setStatus("Escribe algo primero.", false);
      txt.focus();
      return;
    }

    sending = true;
    form.classList.remove("is-error");
    txt.readOnly = true;
    btn.disabled = true;
    btn.textContent = "ENVIANDO…";
    setStatus("Enviando. No cierres esta página.", false);

    // String body, no Content-Type header: keeps it a CORS "simple request".
    call({ method: "POST", body: JSON.stringify({ text: text, website: hp.value }) })
      .then((res) => {
        if (res && res.ok === true) showReceived();
        else showError();
      })
      .catch(showError);
  });
}

/* ---------- read page ---------- */

// Turn one story into paragraphs; "[tachado]" becomes a redaction block.
function renderStory(text) {
  const wrap = el("div", { class: "story" });
  const paras = String(text).replace(/\r\n?/g, "\n").split(/\n[ \t]*\n/);
  for (const raw of paras) {
    const para = raw.replace(/^\n+|\n+$/g, "");
    if (!para.trim()) continue;
    const p = el("p", {});
    para.split(/\[tachado\]/i).forEach((part, i) => {
      if (i === 0) { if (part) p.append(document.createTextNode(part)); return; }
      // Keep the block glued to trailing punctuation so "." never wraps alone.
      const glue = part.match(/^[^\s[]*/)[0];
      p.append(el("span", { class: "nb" },
        el("span", { class: "tachado", role: "img", "aria-label": "dato tachado" }), glue));
      if (part.length > glue.length) p.append(document.createTextNode(part.slice(glue.length)));
    });
    wrap.append(p);
  }
  return wrap;
}

function initRead() {
  const wall = document.getElementById("wall");

  function loading() {
    wall.replaceChildren(el("div", { class: "section" },
      el("h2", { class: "label g2" }, "> CARGANDO", cursor()),
      el("p", { class: "help" }, "Puede tardar unos segundos.")
    ));
  }

  function failed() {
    const retry = el("button", { class: "btn", type: "button" }, "REINTENTAR");
    retry.addEventListener("click", load);
    wall.replaceChildren(el("div", { class: "section" },
      el("h2", { class: "label fatal" }, "ERROR DE CARGA."),
      el("p", {}, "No se pudo cargar el muro. Revisa la conexión."),
      retry
    ));
  }

  function empty() {
    wall.replaceChildren(el("div", { class: "section" },
      el("h2", { class: "empty-title sliced", "data-text": "SIN PUBLICACIONES." }, "SIN PUBLICACIONES."),
      el("p", {}, "Todavía no hay textos publicados."),
      el("a", { class: "btn g3", href: "index.html" }, "ESCRIBIR")
    ));
  }

  function list(stories) {
    const nodes = stories.map((s) => el("article", {},
      strip(false),
      el("div", { class: "logline", "aria-hidden": "true" }, "[" + randomHex() + "] TEXTO_RECIBIDO ... OK"),
      renderStory(s)
    ));
    nodes.push(el("div", { class: "end" },
      strip(false),
      el("div", { class: "logline", "aria-hidden": "true" }, "[------] FIN_DE_LA_S▒Ñ▓L"),
      el("p", {}, "No hay más textos por ahora."),
      el("a", { class: "btn g3", href: "index.html" }, "ESCRIBIR")
    ));
    wall.replaceChildren(...nodes);
  }

  function load() {
    loading();
    call({ method: "GET" })
      .then((res) => {
        if (!res || !Array.isArray(res.stories)) throw new Error("bad shape");
        const stories = res.stories.filter((s) => typeof s === "string" && s.trim());
        if (stories.length === 0) empty();
        else list(stories);
      })
      .catch(failed);
  }

  load();
}

/* ---------- boot ---------- */

if (document.body.dataset.page === "share") initShare();
else if (document.body.dataset.page === "read") initRead();
