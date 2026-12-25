(function () {
  "use strict";

  const CFG = window.REGALO;
  const WORLDS = CFG.categorias;
  const PER_WORLD = 4;      // preguntas (y casillas) por mundo
  const MAX_FAILS = 6;      // partes del ahorcado
  const HINT_AT = 2;        // fallos en una pregunta para ver la pista
  const RESCUE_AT = 3;      // fallos en una pregunta para ir al minijuego
  const KEY = "regalo-mark:v2";
  const GAMES = ["runner", "memory", "stars"];

  const $ = (id) => document.getElementById(id);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Código ---------- */

  function readCode() {
    try {
      const code = atob(CFG.codigo);
      return code.length === PER_WORLD * WORLDS.length ? code : null;
    } catch (e) {
      return null;
    }
  }
  const CODE = readCode();

  /* ---------- Progreso ---------- */

  // Solo se guarda por dónde va Mark. Nunca se guardan letras del código.
  const fresh = () => ({
    screen: "start", // start, intro, question, letter, gameover, game, final
    world: 0,
    q: 0,
    fails: 0,        // fallos en este mundo
    tries: 0,        // fallos en esta pregunta
    crossed: [],     // opciones ya descartadas
    shown: false,    // respuesta desvelada tras el minijuego
    game: "runner",
    reason: "bonus", // bonus (entre mundos) o rescue (tras 3 fallos)
    played: 0
  });

  function validState(s) {
    const int = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
    return !!s && ["start", "intro", "question", "letter", "gameover", "game", "final"].includes(s.screen) &&
      int(s.world, WORLDS.length) && (s.world < WORLDS.length || s.screen === "final") &&
      int(s.q, PER_WORLD - 1) && int(s.fails, MAX_FAILS) && int(s.tries, RESCUE_AT) &&
      Array.isArray(s.crossed) && typeof s.shown === "boolean" &&
      GAMES.includes(s.game) && ["bonus", "rescue"].includes(s.reason) && int(s.played, 1e6);
  }

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (validState(s)) return s;
    } catch (e) { /* sin progreso guardado */ }
    return fresh();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* se juega sin guardar */ }
  }

  let state = load();
  let feedback = null;  // mensaje pasajero: { kind, text }
  let losses = 0;       // derrotas en el minijuego actual; cada una lo hace más fácil
  let stopGame = null;

  const revealed = () => state.world * PER_WORLD + state.q + (state.screen === "letter" ? 1 : 0);

  function go(changes, message) {
    Object.assign(state, changes);
    feedback = message || null;
    save();
    render();
  }

  /* ---------- Respuestas ---------- */

  function normalize(text) {
    let t = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, " ").trim();
    t = t.replace(/^es /, "").replace(/^(un|una|unos|unas|el|la|los|las) /, "");
    return t.replace(/ /g, "");
  }

  const answerOf = (question) => question.opciones ? question.correcta : question.respuestas[0];

  function isRight(question, value) {
    return question.opciones
      ? value === question.correcta
      : question.respuestas.some((r) => normalize(r) === normalize(value));
  }

  function submit(value) {
    const question = WORLDS[state.world].preguntas[state.q];
    if (isRight(question, value)) {
      go({ screen: "letter" });
      return;
    }
    if (state.shown) {
      go({}, { kind: "bad", text: "Esa no es. Mira la respuesta de arriba e inténtalo otra vez." });
      return;
    }
    const fails = state.fails + 1;
    const tries = state.tries + 1;
    const crossed = question.opciones ? state.crossed.concat(value) : [];

    if (fails >= MAX_FAILS) {
      go({ fails, tries, crossed, screen: "gameover" });
    } else if (tries >= RESCUE_AT) {
      losses = 0;
      go({ fails, tries, crossed, screen: "game", reason: "rescue", game: nextGame() });
    } else {
      const left = MAX_FAILS - fails;
      go({ fails, tries, crossed }, {
        kind: "bad",
        text: `¡Casi! No es esa. Te ${left === 1 ? "queda 1 fallo" : `quedan ${left} fallos`} en este mundo.`
      });
    }
  }

  function afterLetter() {
    const clean = { tries: 0, crossed: [], shown: false };
    if (state.q + 1 < PER_WORLD) {
      go({ ...clean, q: state.q + 1, screen: "question" });
    } else if (state.world + 1 < WORLDS.length) {
      losses = 0;
      go({ ...clean, world: state.world + 1, q: 0, fails: 0, screen: "game", reason: "bonus", game: nextGame() });
    } else {
      go({ ...clean, world: WORLDS.length, q: 0, fails: 0, screen: "final" });
    }
  }

  function nextGame() {
    if (calm.matches) return "memory";
    return GAMES[state.played++ % GAMES.length];
  }

  /* ---------- Ayudas para construir la página ---------- */

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    el.append(...kids.flat().filter((k) => k != null && k !== false));
    return el;
  }

  function svg(w, height, cls, inner) {
    const t = document.createElement("template");
    t.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${height}" class="${cls}" aria-hidden="true" focusable="false">${inner}</svg>`;
    return t.content.firstChild;
  }

  /* ---------- Gráficos propios ---------- */

  const COLORS = {
    k: "#1d1b33", r: "#c8371f", d: "#8f2413", y: "#ffc93c", o: "#d9931a", w: "#ffffff",
    b: "#2f6fde", g: "#2fa866", s: "#b9c0d0", t: "#6b7288", p: "#fff3d9", n: "#7a4a2a"
  };

  const SPRITES = {
    gift: [
      "...yyy....yyy...",
      "..y...y..y...y..",
      "..y....yy....y..",
      "...yyyyyyyyyy...",
      "kkkkkkkkkkkkkkkk",
      "krrrrrryyrrrrrrk",
      "krrrrrryyrrrrrrk",
      "kkkkkkkkkkkkkkkk",
      ".krrrrkkkkrrrrk.",
      ".krrrksssskrrrk.",
      ".krrrkskkskrrrk.",
      ".krrkkkkkkkkrrk.",
      ".krrkttttttkrrk.",
      ".krrkttkkttkrrk.",
      ".krrkttkkttkrrk.",
      ".krrkttttttkrrk.",
      ".kddkkkkkkkkddk.",
      ".kkkkkkkkkkkkkk."
    ],
    giftOpen: [
      "y......yy......y",
      "..y....yy....y..",
      "...y...yy...y...",
      "................",
      "yy..kkkkkkkk..yy",
      "...kwwwyywwwk...",
      "...kwyyyyyywk...",
      "...kwwyyyywwk...",
      "kkkkkkkkkkkkkkkk",
      "krrrrrryyrrrrrrk",
      "kkkkkkkkkkkkkkkk",
      ".krrrrryyrrrrrk.",
      ".krrrrryyrrrrrk.",
      ".kyyyyyyyyyyyyk.",
      ".krrrrryyrrrrrk.",
      ".kdddddyydddddk.",
      ".kkkkkkkkkkkkkk."
    ],
    arcade: [
      "....kkkk....",
      "...krrrrk...",
      "...krwrrk...",
      "...krrrrk...",
      "....kkkk....",
      ".....kk.....",
      ".....kk.....",
      ".kkkkkkkkkk.",
      "kbbbbbbbbbbk",
      "kbbbbbbyybbk",
      "kbbbbbbyybbk",
      "kkkkkkkkkkkk"
    ],
    cueva: [
      "...kkkkkk...",
      "..kyyyyyyk..",
      ".kyywyyyyyk.",
      ".kywyyyyyyk.",
      ".kyyyyyyyyk.",
      "..kyykkyyk..",
      "...kyyyyk...",
      "....kyyk....",
      "....kssk....",
      "....kttk....",
      "....kssk....",
      ".....kk....."
    ],
    dojo: [
      "............",
      "kkkkkkkkkkkk",
      "kbbbbkkbbbbk",
      "kkkkkbbkkkkk",
      "...kbkkbk...",
      "..kbbkkbbk..",
      "..kbk..kbk..",
      ".kbbk..kbbk.",
      ".kbk....kbk.",
      ".kkk....kkk.",
      ".krk....krk.",
      ".kkk....kkk."
    ],
    star: [
      ".....yy.....",
      ".....yy.....",
      "....yyyy....",
      "yyyyyyyyyyyy",
      ".yyykyykyyy.",
      "..yykyykyy..",
      "...yyyyyy...",
      "..yyyyyyyy..",
      "..yyyooyyy..",
      ".yyoo..ooyy.",
      ".yo......oy.",
      "............"
    ],
    heart: [
      "............",
      "..rrr..rrr..",
      ".rrrrrrrrrr.",
      ".rwwrrrrrrr.",
      ".rwrrrrrrrr.",
      ".rrrrrrrrrr.",
      "..rrrrrrrr..",
      "...rrrrrr...",
      "....rrrr....",
      ".....rr.....",
      "............",
      "............"
    ],
    key: [
      "............",
      "..oooo......",
      ".oo..oo.....",
      ".oo..ooooooo",
      ".oo..ooooooo",
      ".oo..oo.oo.o",
      "..oooo..oo.o",
      "............",
      "............"
    ],
    bolt: [
      "......bbb...",
      ".....bbb....",
      "....bbb.....",
      "...bbb......",
      "..bbbbbbb...",
      "....bbbb....",
      "....bbb.....",
      "...bbb......",
      "...bb.......",
      "..bb........",
      "..b.........",
      "............"
    ],
    // El corredor lleva kimono blanco y cinturón azul.
    hero: [
      "..nnnnnn..",
      ".nnnnnnnn.",
      ".nppppppn.",
      ".npkppkpp.",
      "..pppppp..",
      "..wwwwww..",
      ".wwwppwww.",
      ".wwwwwwww.",
      ".pbbbbbbp.",
      "..wwwbww..",
      "..wwwwww..",
      "..ww..ww..",
      "..ww..ww..",
      "..pp..pp.."
    ],
    crate: [
      "kkkkkkkkkk",
      "kooooooook",
      "kokooookok",
      "kookookook",
      "koookkoook",
      "koookkoook",
      "kookookook",
      "kokooookok",
      "kooooooook",
      "kkkkkkkkkk"
    ]
  };
  const SYMBOLS = { star: "estrella", heart: "corazón", key: "llave", bolt: "rayo", gift: "regalo", crate: "caja" };

  function sprite(name, cls) {
    const rows = SPRITES[name];
    let out = "";
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        let end = x + 1;
        while (end < row.length && row[end] === row[x]) end++;
        if (row[x] !== ".") out += `<rect x="${x}" y="${y}" width="${end - x}" height="1" fill="${COLORS[row[x]]}"/>`;
        x = end;
      }
    });
    return svg(rows[0].length, rows.length, cls || "", out);
  }

  // Tipografía de píxeles 5x7: cada número es una fila de 5 bits.
  const FONT = {
    A: "0E11111F111111", B: "1E11111E11111E", C: "0E11101010110E", D: "1E11111111111E", E: "1F10101E10101F",
    F: "1F10101E101010", G: "0E11101711110F", H: "1111111F111111", I: "0E04040404040E", J: "0702020202120C",
    K: "11121418141211", L: "1010101010101F", M: "111B1515111111", N: "11191513111111", O: "0E11111111110E",
    P: "1E11111E101010", Q: "0E11111115120D", R: "1E11111E141211", S: "0F10100E01011E", T: "1F040404040404",
    U: "1111111111110E", V: "11111111110A04", W: "11111115151B11", X: "11110A040A1111", Y: "11110A04040404",
    Z: "1F01020408101F", " ": "00000000000000", ".": "00000000000C0C", ",": "000000000C0408",
    "!": "04040404040004", "¡": "04000404040404"
  };

  function pixelText(text, cls) {
    let out = "";
    const upper = text.toUpperCase();
    [...upper].forEach((ch, i) => {
      const base = ch.normalize("NFD");
      const hex = FONT[base[0]] || FONT[ch] || FONT[" "];
      if (base.length > 1) out += `<rect x="${i * 6 + 2}" y="1" width="2" height="1"/><rect x="${i * 6 + 3}" y="0" width="1" height="1"/>`;
      for (let y = 0; y < 7; y++) {
        const bits = parseInt(hex.substr(y * 2, 2), 16);
        for (let x = 0; x < 5; x++) {
          if (bits & (16 >> x)) out += `<rect x="${i * 6 + x}" y="${y + 3}" width="1.02" height="1.02"/>`;
        }
      }
    });
    return svg(upper.length * 6 - 1, 10, "pixel " + (cls || ""), out);
  }

  // Título dibujado con píxeles y con texto real para lectores de pantalla.
  function title(level, spoken, lines, cls) {
    const longest = Math.max(...lines.map((l) => l.length));
    return h(level, { class: "title " + (cls || ""), tabindex: "-1" },
      h("span", { class: "sr" }, spoken),
      lines.map((l, i) => {
        const el = pixelText(l, i === 0 ? "first" : "");
        el.style.width = (l.length * 6 - 1) / (longest * 6 - 1) * 100 + "%"; // mismo tamaño de píxel en todas
        return el;
      }));
  }

  function hangman(fails, animate) {
    const r = (x, y, w, hh, cls) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}"${cls ? ` class="${cls}"` : ""}/>`;
    const parts = [
      r(9, 4, 7, 5) + r(10, 6, 1, 1, "face") + r(14, 6, 1, 1, "face") + r(11, 8, 3, 1, "face"),
      r(11, 9, 3, 6),
      r(9, 10, 2, 1) + r(8, 10, 1, 4),
      r(14, 10, 2, 1) + r(16, 10, 1, 4),
      r(11, 15, 1, 4) + r(10, 18, 1, 1),
      r(13, 15, 1, 4) + r(14, 18, 1, 1)
    ];
    const frame = r(0, 21, 9, 1) + r(2, 0, 1, 21) + r(2, 0, 11, 1) + r(3, 3, 1, 1) + r(4, 2, 1, 1) + r(5, 1, 1, 1) + r(12, 1, 1, 3);
    const drawn = parts.slice(0, fails)
      .map((p, i) => `<g class="part${animate && i === fails - 1 ? " last" : ""}">${p}</g>`).join("");
    const el = svg(18, 22, "hang", `<g class="frame">${frame}</g>${drawn}`);
    el.removeAttribute("aria-hidden");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", `Ahorcado: ${fails} de ${MAX_FAILS} partes dibujadas`);
    return el;
  }

  function drawScene() {
    const far = [6, 8, 8, 11, 13, 11, 9, 7, 7, 10, 12, 15, 12, 9, 8, 6, 8, 10, 9, 7];
    const near = [4, 4, 6, 7, 5, 4, 3, 3, 5, 6, 6, 4, 3, 5, 7, 8, 6, 4, 4, 5];
    const cols = (arr, cls) => arr.map((v, i) => `<rect class="${cls}" x="${i * 4}" y="${16 - v}" width="4.05" height="${v}"/>`).join("");
    const el = svg(80, 16, "", cols(far, "far") + cols(near, "near"));
    el.setAttribute("preserveAspectRatio", "none");
    $("scene").replaceChildren(el);
  }

  // Las 16 casillas. "tail" sustituye el último grupo por casillas para escribir.
  function codeBoxes(count, { big = false, fresh: isNew = false, tail = null } = {}) {
    const kids = [];
    for (let g = 0; g < 4; g++) {
      if (g) kids.push(h("span", { class: "dash", "aria-hidden": "true" }, "-"));
      if (g === 3 && tail) { kids.push(h("div", { class: "group" }, tail)); break; }
      kids.push(h("div", { class: "group", "aria-hidden": "true" }, [0, 1, 2, 3].map((i) => {
        const n = g * 4 + i;
        const open = n < count;
        return h("span", { class: `slot${open ? " open" : ""}${isNew && n === count - 1 ? " new" : ""}` }, open ? CODE[n] : "");
      })));
    }
    const label = count
      ? `Código: ${count} de 16 casillas destapadas: ${[...CODE.slice(0, count)].join(", ")}.`
      : "Código: 16 casillas tapadas.";
    return h("div", { class: `code${big ? " big" : ""}` }, h("span", { class: "sr" }, label), kids);
  }

  const button = (text, onclick, cls = "main") => h("button", { type: "button", class: cls, onclick }, text);
  const note = (kind, ...kids) => h("p", { class: "note " + kind }, ...kids);

  /* ---------- Pantallas ---------- */

  const screens = {
    start() {
      return h("div", { class: "start stack center" },
        title("h1", "Hola, Mark. Tu regalo está bloqueado", ["Hola, Mark.", "Tu regalo está", "bloqueado"]),
        sprite("gift", "gift"),
        codeBoxes(0, { big: true }),
        h("div", { class: "panel stack" },
          h("p", {}, "Cada pregunta que resuelvas destapa una casilla. Ten a mano tu carta y un boli para apuntarlas."),
          button("Empezar", () => go({ screen: "intro" }))));
    },

    intro() {
      const world = WORLDS[state.world];
      return h("section", { class: "panel stack center" },
        h("p", { class: "kicker" }, `Mundo ${state.world + 1} de ${WORLDS.length}`),
        title("h1", world.nombre, world.nombre.split(" "), "world-title"),
        h("p", {}, world.entrada),
        h("ol", { class: "map" }, WORLDS.map((w, i) => {
          const done = i < state.world;
          return h("li", { class: i === state.world ? "now" : "", "aria-current": i === state.world ? "step" : null },
            sprite(w.tema),
            h("span", { class: "name" }, w.nombre),
            h("span", {},
              h("span", { class: "sr" }, done ? "superado" : i === state.world ? "ahora" : "pendiente"),
              h("span", { class: "pips", "aria-hidden": "true" }, w.preguntas.map(() => h("i", { class: done ? "on" : "" })))));
        })),
        button("¡Vamos!", () => go({ screen: "question" })));
    },

    question() {
      const world = WORLDS[state.world];
      const question = world.preguntas[state.q];
      const wrong = feedback && feedback.kind === "bad";

      let answers;
      if (question.opciones) {
        answers = h("div", { class: "options", role: "group", "aria-labelledby": "q" }, question.opciones.map((o) => {
          const crossed = state.crossed.includes(o);
          return h("button", { type: "button", class: crossed ? "crossed" : "", disabled: crossed, onclick: () => submit(o) },
            o, crossed && h("span", { class: "sr" }, " (descartada)"));
        }));
      } else {
        const input = h("input", {
          type: "text", id: "answer", "aria-labelledby": "q", placeholder: "Escribe aquí", maxlength: "60",
          autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "send"
        });
        // Sin <form>: algunos visores bloquean el envío de formularios.
        const send = () => {
          if (normalize(input.value)) submit(input.value);
          else { say("Escribe una respuesta primero."); input.focus(); }
        };
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); send(); }
        });
        answers = h("div", { class: "write" }, input, button("Responder", send));
      }

      return h("section", { class: "panel stack" },
        h("div", { class: "qhead" },
          h("div", {},
            h("span", { class: "badge" }, world.nombre),
            h("p", { class: "meta" }, `Pregunta ${state.q + 1} de ${PER_WORLD}`),
            h("p", { class: "meta" }, `Fallos: ${state.fails} de ${MAX_FAILS}`)),
          hangman(state.fails, wrong && !state.shown)),
        h("h1", { class: "question", id: "q", tabindex: "-1" }, question.texto),
        state.shown && note("good", "La respuesta es: ", h("strong", {}, answerOf(question)), question.opciones ? ". Púlsala para destapar tu casilla." : ". Escríbela para destapar tu casilla."),
        feedback && note(feedback.kind, feedback.text),
        state.tries >= HINT_AT && !state.shown && note("hint", "Pista: ", question.pista),
        answers);
    },

    letter() {
      const n = revealed();
      const ch = CODE[n - 1];
      const isDigit = ch >= "0" && ch <= "9";
      return h("section", { class: "panel stack center" },
        title("h1", "¡Conseguido!", ["¡Conseguido!"], "world-title"),
        h("div", { class: "letter", "aria-hidden": "true" }, ch),
        h("p", {}, isDigit ? "Es el número " : "Es la letra ", h("strong", {}, ch), "."),
        h("p", {}, "Apúntalo en la ", h("strong", {}, `casilla ${n}`), " de tu carta."),
        button("¡Apuntado!", afterLetter));
    },

    gameover() {
      const from = state.world * PER_WORLD + 1;
      return h("section", { class: "panel stack center" },
        title("h1", "¡Otra vez!", ["¡Otra vez!"], "world-title"),
        h("div", {}, hangman(MAX_FAILS, true)),
        h("p", {}, `El ahorcado está completo. Toca repetir el mundo «${WORLDS[state.world].nombre}».`),
        h("p", {}, `Las casillas ${from} a ${from + PER_WORLD - 1} se tapan otra vez en la pantalla. Lo que ya apuntaste en tu carta sigue valiendo, y tu regalo está a salvo.`),
        button("Repetir mundo", () => go({ screen: "question", q: 0, fails: 0, tries: 0, crossed: [], shown: false })));
    },

    game() {
      const g = MINIGAMES[state.game];
      const rescue = state.reason === "rescue";
      const area = h("div", { class: "stack" });
      const status = h("p", { "aria-live": "polite" }, g.how);
      const other = button("Cambiar de juego", () => {
        losses = 0;
        go({ game: GAMES[(GAMES.indexOf(state.game) + 1) % GAMES.length] });
      }, "main plain");

      const win = () => {
        const next = rescue ? { screen: "question", shown: true } : { screen: "intro" };
        Object.assign(state, next);
        save(); // si recarga ahora, el minijuego ya cuenta como superado
        status.textContent = rescue ? "¡Superado! Te has ganado la respuesta." : "¡Superado! Se abre el siguiente mundo.";
        const cont = button(rescue ? "Ver la respuesta" : "Siguiente mundo", () => go({}));
        area.replaceChildren(cont);
        other.remove();
        cont.focus();
      };
      const lose = (message) => {
        losses++;
        status.textContent = message + " Ahora será un poco más fácil.";
        const again = button("Reintentar", play);
        area.replaceChildren(again);
        again.focus();
      };
      function play() {
        if (stopGame) stopGame();
        status.textContent = g.how;
        stopGame = g.play(area, status, win, lose);
      }

      if (g.auto) play();
      else area.append(button("¡Jugar!", play));

      return h("section", { class: "panel stack center" },
        h("p", { class: "kicker" }, "Minijuego"),
        title("h1", g.name, g.name.split(" "), "world-title game-title"),
        h("p", {}, rescue
          ? "Esa pregunta se resiste. Supera el minijuego y te digo la respuesta."
          : "¡Mundo superado! Gana este minijuego para abrir el siguiente."),
        status, area, other);
    },

    final() {
      const inputs = [0, 1, 2, 3].map((i) => h("input", {
        class: "slot type", type: "text", "aria-label": `Carácter ${13 + i} de 16`,
        autocomplete: "off", autocapitalize: "characters", autocorrect: "off", spellcheck: "false",
        // Estos 4 caracteres solo viven en estas casillas: no se guardan ni se envían.
        oninput(e) {
          const typed = [...e.target.value.toUpperCase().replace(/[\s-]/g, "")];
          e.target.value = "";
          const from = typed.length > 1 && typed.length < 4 ? typed.slice(-1) : typed.slice(0, 4 - i);
          from.forEach((c, k) => { inputs[i + k].value = c; });
          if (from.length) inputs[Math.min(i + from.length, 3)].focus();
          refresh();
        },
        onfocus(e) { e.target.select(); },
        onkeydown(e) {
          if (e.key === "Backspace" && !e.target.value && i > 0) {
            e.preventDefault();
            inputs[i - 1].value = "";
            inputs[i - 1].focus();
            refresh();
          }
        }
      }));
      const status = h("p", { "aria-live": "polite" });
      const copy = button("Copiar código completo", async () => {
        const groups = [CODE.slice(0, 4), CODE.slice(4, 8), CODE.slice(8, 12), inputs.map((x) => x.value).join("")];
        const ok = await copyText(groups.join("-"));
        status.textContent = ok ? "¡Copiado!" : "No se ha podido copiar. Usa el código de tu carta.";
      });
      function refresh() {
        const missing = inputs.filter((x) => !x.value).length;
        copy.disabled = missing > 0;
        copy.classList.toggle("plain", missing > 0);
        status.textContent = missing ? `Falta${missing === 1 ? "" : "n"} ${missing} para poder copiarlo.` : "¡Código completo!";
      }
      refresh();
      return h("div", { class: "finale stack center" },
        title("h1", "¡Lo lograste!", ["¡Lo lograste!"]),
        sprite("giftOpen", "gift"),
        h("div", { class: "boss" }, codeBoxes(12, { big: true, tail: inputs })),
        h("section", { class: "panel stack" },
          h("p", { class: "question" }, "Los 4 últimos caracteres los tiene el jefe final: Aaron"),
          h("p", {}, "Te los ha dejado escritos en tu carta. Cópialos en las casillas blancas."),
          copy, status),
        confetti());
    }
  };

  function confetti() {
    const colors = [COLORS.y, COLORS.r, COLORS.g, COLORS.b, COLORS.w];
    return h("div", { class: "confetti", "aria-hidden": "true" }, Array.from({ length: 36 }, (_, i) => {
      const bit = h("i");
      bit.style.left = Math.random() * 100 + "%";
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty("--delay", (Math.random() * 3).toFixed(2) + "s");
      bit.style.setProperty("--drift", Math.round(Math.random() * 80 - 40) + "px");
      return bit;
    }));
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const area = h("textarea", { class: "sr", readonly: true });
      area.value = text;
      document.body.append(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { /* no disponible */ }
      area.remove();
      return ok;
    }
  }

  /* ---------- Minijuegos ----------
   * play(zona, estado, ganar, perder) devuelve una función que lo detiene.
   */

  const MINIGAMES = {
    runner: {
      name: "Salta cajas",
      how: "Toca el dibujo (o pulsa espacio) para saltar las cajas.",
      play(area, status, win, lose) {
        const W = 250, H = 150, FLOOR = 122, PX = 30, S = 2.6;
        // Empieza rápido y acelera en cada caja; cada derrota lo suaviza.
        const goal = Math.max(4, 10 - losses * 2);
        const base = Math.max(90, 155 - losses * 18);
        const boost = Math.max(0, 4 - losses);
        let speed = base;
        const canvas = h("canvas", { width: W * 2, height: H * 2, tabindex: "0", role: "img", "aria-label": "Juego de saltar cajas. Pulsa espacio para saltar." });
        const ctx = canvas.getContext("2d");
        ctx.scale(2, 2);
        const theme = getComputedStyle(document.body);
        const near = theme.getPropertyValue("--near"), far = theme.getPropertyValue("--far");
        let y = 0, vy = 0, passed = 0, last = 0, raf = 0, dist = 0;
        const crates = [];
        let nextX = W + 60;
        for (let i = 0; i < goal; i++) {
          crates.push({ x: nextX, done: false });
          nextX += 170 + Math.random() * 90;
        }
        const jump = (e) => {
          if (e.type === "keydown" && ![" ", "ArrowUp", "Enter"].includes(e.key)) return;
          e.preventDefault();
          if (y === 0) vy = 330;
        };
        canvas.addEventListener("pointerdown", jump);
        canvas.addEventListener("keydown", jump);

        const paint = (name, x, top, size) => SPRITES[name].forEach((row, ry) => [...row].forEach((c, rx) => {
          if (c !== ".") { ctx.fillStyle = COLORS[c]; ctx.fillRect(Math.round((x + rx * size) * 2) / 2, Math.round((top + ry * size) * 2) / 2, size + .5, size + .5); }
        }));

        function frame(now) {
          const dt = Math.min(.034, last ? (now - last) / 1000 : 0);
          last = now;
          dist += speed * dt;
          vy -= 950 * dt;
          y = Math.max(0, y + vy * dt);
          if (y === 0 && vy < 0) vy = 0;

          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = far;
          for (let i = 0; i < 6; i++) ctx.fillRect(((i * 80 - dist * .3) % 480 + 480) % 480 - 80, FLOOR - 24 - (i % 3) * 14, 52, 70);
          ctx.fillStyle = near;
          ctx.fillRect(0, FLOOR, W, H - FLOOR);

          let hit = false;
          for (const c of crates) {
            c.x -= speed * dt;
            if (c.x < W && c.x > -30) paint("crate", c.x, FLOOR - 22, 2.2);
            if (c.x < PX + 20 && c.x + 22 > PX + 7 && y < 18) hit = true;
            if (!c.done && c.x + 22 < PX) { c.done = true; passed++; speed = base + passed * boost; }
          }
          paint("hero", PX, FLOOR - 14 * S - y + (y === 0 && Math.floor(dist / 12) % 2 ? 1 : 0), S);
          ctx.fillStyle = COLORS.p;
          ctx.font = "bold 14px monospace";
          ctx.fillText(`Cajas: ${passed} de ${goal}`, 10, 22);

          if (hit) { stop(); lose("¡Uy, te has chocado!"); return; }
          if (passed === goal) { stop(); win(); return; }
          raf = requestAnimationFrame(frame);
        }
        const stop = () => cancelAnimationFrame(raf);
        area.replaceChildren(canvas);
        canvas.focus({ preventScroll: true });
        canvas.scrollIntoView({ block: "nearest" });
        raf = requestAnimationFrame(frame);
        return stop;
      }
    },

    memory: {
      name: "Parejas",
      how: "Encuentra las 6 parejas. Sin prisa: aquí no se puede perder.",
      auto: true,
      play(area, status, win) {
        const deck = Object.keys(SYMBOLS).concat(Object.keys(SYMBOLS));
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        let open = [], found = 0, timer = 0;
        const paint = (card) => {
          const up = card.up || card.done;
          card.el.className = card.done ? "done" : up ? "up" : "";
          card.el.setAttribute("aria-label", `Carta ${card.n}: ${up ? SYMBOLS[card.symbol] : "tapada"}${card.done ? ", pareja encontrada" : ""}`);
          card.el.replaceChildren(...(up ? [sprite(card.symbol)] : []));
        };
        const close = () => {
          clearTimeout(timer);
          open.forEach((c) => { c.up = false; paint(c); });
          open = [];
        };
        const cards = deck.map((symbol, i) => {
          const card = { symbol, n: i + 1, up: false, done: false };
          card.el = h("button", {
            type: "button",
            onclick() {
              if (card.done || card.up) return;
              if (open.length === 2) close();
              card.up = true;
              open.push(card);
              if (open.length === 2) {
                if (open[0].symbol === open[1].symbol) {
                  open.forEach((c) => { c.done = true; });
                  open.forEach(paint);
                  open = [];
                  found++;
                  status.textContent = `¡Pareja! Llevas ${found} de ${deck.length / 2}.`;
                  if (found === deck.length / 2) timer = setTimeout(win, 700);
                  return;
                }
                status.textContent = `${SYMBOLS[open[0].symbol]} y ${SYMBOLS[open[1].symbol]}: no son pareja.`;
                timer = setTimeout(close, 1200);
              }
              paint(card);
            }
          });
          paint(card);
          return card;
        });
        area.replaceChildren(h("div", { class: "cells memory" }, cards.map((c) => c.el)));
        return () => clearTimeout(timer);
      }
    },

    stars: {
      name: "Caza estrellas",
      how: "Toca las estrellas antes de que se escapen y de que se acabe el tiempo.",
      play(area, status, win, lose) {
        const goal = Math.max(6, 12 - losses * 2);
        const stay = 1.1 + losses * .3; // segundos que aguanta cada estrella
        let left = 15 + losses * 4, shownFor = 0, caught = 0, target = -1, last = Date.now();
        const cells = Array.from({ length: 12 }, (_, i) => h("button", {
          type: "button",
          onclick() {
            if (i !== target) return;
            caught++;
            if (caught === goal) { stop(); win(); } else move();
          }
        }));
        const label = () => { status.textContent = `Estrellas: ${caught} de ${goal}. Tiempo: ${Math.ceil(left)} s`; };
        function move() {
          let next;
          do { next = Math.floor(Math.random() * cells.length); } while (next === target);
          target = next;
          shownFor = 0;
          cells.forEach((c, i) => {
            c.replaceChildren(...(i === target ? [sprite("star")] : []));
            c.setAttribute("aria-label", i === target ? "Estrella" : "Vacío");
          });
          label();
        }
        status.setAttribute("aria-live", "off"); // la cuenta atrás no debe leerse cada segundo
        area.replaceChildren(h("div", { class: "cells" }, cells));
        area.scrollIntoView({ block: "nearest" });
        move();
        const timer = setInterval(() => {
          const now = Date.now();
          const dt = Math.min(.5, (now - last) / 1000);
          left -= dt;
          shownFor += dt;
          last = now;
          if (left <= 0) { stop(); lose("¡Se acabó el tiempo!"); } else if (shownFor >= stay) move(); else label();
        }, 100);
        const stop = () => { clearInterval(timer); status.setAttribute("aria-live", "polite"); };
        return stop;
      }
    }
  };

  /* ---------- Pintado ---------- */

  function say(text) {
    $("live").textContent = "";
    setTimeout(() => { $("live").textContent = text; }, 50);
  }

  let lastScreen = null;

  function render() {
    if (stopGame) { stopGame(); stopGame = null; }
    const s = state.screen;
    const boxed = s !== "start" && s !== "final";
    document.body.dataset.theme = s === "start" || s === "final" ? s : WORLDS[state.world].tema;
    $("top").hidden = s === "start";
    // En "gameover" las casillas de este mundo ya se ven tapadas.
    const count = s === "gameover" ? state.world * PER_WORLD : revealed();
    $("strip").replaceChildren(...(boxed ? [codeBoxes(count, { fresh: s === "letter" })] : []));

    const sameQuestion = lastScreen === "question" && s === "question" && feedback;
    $("screen").replaceChildren(screens[s]());

    if (sameQuestion) {
      const input = $("answer");
      const target = input || $("screen").querySelector(".options button:not(:disabled)");
      target.focus({ preventScroll: true });
      const q = WORLDS[state.world].preguntas[state.q];
      say(feedback.text + (state.tries >= HINT_AT && !state.shown ? " Pista: " + q.pista : ""));
    } else {
      window.scrollTo(0, 0);
      if (lastScreen !== null) {
        const heading = $("screen").querySelector("h1");
        if (heading) heading.focus({ preventScroll: true });
      }
    }
    lastScreen = s;
  }

  /* ---------- Reinicio y arranque ---------- */

  $("reset").addEventListener("click", () => $("confirm").showModal());
  $("confirm-no").addEventListener("click", () => $("confirm").close());
  $("confirm-yes").addEventListener("click", () => {
    $("confirm").close();
    try { localStorage.removeItem(KEY); } catch (e) { /* nada que borrar */ }
    state = fresh();
    feedback = null;
    losses = 0;
    render();
  });

  drawScene();
  if (CODE) render();
  else $("screen").append(h("p", { class: "panel" }, "El valor «codigo» de config.js no es válido: tiene que contener exactamente 12 caracteres. Genera uno nuevo con el comando del README."));
})();
