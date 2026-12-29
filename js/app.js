/* CJ MEN STUDIO — app.js
   Frontend sin servidor. Las citas se guardan en localStorage (clave cj_bookings)
   y se leen en admin.html. Para producción, conectar a Supabase. */
const CONFIG = {
  brand: "CJ MEN STUDIO",
  whatsapp: "5215545021564", // ← Número con lada, solo dígitos. Ej: "5215512345678". Vacío = el usuario elige el contacto.
  mapEmbed: "", // ← URL "embed" de Google Maps cuando se tenga la dirección.
  maxDays: 7,
  deposit: 50,
  storeKey: "cj_bookings",
};

/* ---------- Datos (solo lo indicado por la barbería) ---------- */
const SERVICES = [
  {
    id: "barba",
    icon: "beard",
    name: "Arreglo de barba",
    desc: "Perfilado y arreglo para complementar tu estilo.",
    price: 50,
    from: true,
    min: 30,
  },
  {
    id: "cejas",
    icon: "brow",
    name: "Perfilado de cejas",
    desc: "Un detalle sutil que hace la diferencia en tu imagen.",
    price: 30,
    min: 10,
  },
  {
    id: "facial",
    icon: "spark",
    name: "Faciales",
    desc: "Exfoliación, retiro de puntos negros y sellado de poros.",
    price: 100,
    min: 30,
  },
];
const EXTRAS = [
  "Grecas",
  "Pigmento",
  "Lavado de cabello",
  "Semi ondulado",
  "Mechas",
  "Ghost root",
  "Efectos de color",
];

const PACKS = [
  {
    id: "p1",
    n: 1,
    name: "Algo Clean",
    price: 150,
    min: 60,
    imagen: "greca.webp",
    cat: ["corte"],
    items: ["Corte de cabello", "Perfilado de ceja", "Bebida a escoger"],
  },
  {
    id: "p2",
    n: 2,
    name: "Algo Bien Clean",
    price: 250,
    min: 90,
    featured: true,
    imagen: "fade.webp",
    cat: ["barba"],
    items: [
      "Corte de cabello",
      "Arreglo de barba",
      "Perfilado de ceja",
      "Bebida a escoger",
    ],
  },
  {
    id: "p3",
    n: 3,
    name: "Algo Clean de Clean",
    price: 350,
    min: 120,
    imagen: "Pigmentación.webp",
    cat: ["barba", "todo"],
    items: [
      "Corte de cabello",
      "Arreglo de barba",
      "Perfilado de ceja",
      "Facial",
      "Bebida a escoger",
    ],
  },
  {
    id: "p4",
    n: 4,
    name: "Algo Bien Clean de Clean",
    price: 400,
    min: null,
    imagen: "clasico.webp",
    cat: ["barba", "todo"],
    items: [
      "Corte de cabello",
      "Arreglo de barba",
      "Perfilado de ceja",
      "Facial",
      "Retiro de vello nasal",
      "Bebida a escoger",
    ],
  },
  {
    id: "p5",
    n: 5,
    name: "Solo Clean de Clean",
    price: 300,
    min: null,
    imagen: "ceja.webp",
    cat: ["todo"],
    items: [
      "Corte de cabello",
      "Rasurado",
      "Perfilado de ceja",
      "Facial",
      "Bebida a escoger",
    ],
  },
];

// 0=Domingo … 6=Sábado · [apertura, cierre] en horas · null = descanso
const HOURS = {
  0: [6, 14],
  1: [6, 17],
  2: null,
  3: [12, 17],
  4: [12, 17],
  5: [6, 17],
  6: [6, 17],
};
const DAYS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
const DAYS_S = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtH = (h) => `${pad(h)}:00`;
const fmtDur = (m) =>
  m == null
    ? "Por confirmar"
    : m < 60
      ? `${m} min`
      : `${Math.floor(m / 60)} h${m % 60 ? " " + (m % 60) + " min" : ""}`;
const money = (n) => `$${n} MXN`;
const ic = (n) => `<svg class="i"><use href="#i-${n}"/></svg>`;
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(CONFIG.storeKey)) || [];
  } catch {
    return [];
  }
};
const save = (a) => {
  try {
    localStorage.setItem(CONFIG.storeKey, JSON.stringify(a));
  } catch {}
};
const dateLong = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `${DAYS[dt.getDay()]} ${d} de ${MONTHS[m - 1]}`;
};
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("show"), 3200);
}
document.documentElement.classList.add("js");
$("#year").textContent = new Date().getFullYear();

/* ---------- Header, progreso, scroll-spy ---------- */
const header = $("#header"),
  progress = $("#progress"),
  toTop = $("#toTop");
function onScroll() {
  const y = scrollY,
    h = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle("scrolled", y > 40);
  progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  toTop.classList.toggle("show", y > 700);
  $$("[data-parallax]").forEach((el) => {
    if (y < innerHeight * 1.2)
      el.style.transform = `translateY(${y * el.dataset.parallax}px)`;
  });
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
const burger = $("#burger"),
  nav = $("#nav");
const closeNav = () => {
  nav.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
};
burger.onclick = () => {
  const o = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", o);
};
$$("a", nav).forEach((a) => a.addEventListener("click", closeNav));
const spy = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting)
        $$("a", nav).forEach((a) =>
          a.classList.toggle(
            "active",
            a.getAttribute("href") === "#" + e.target.id,
          ),
        );
    }),
  { rootMargin: "-45% 0px -50% 0px" },
);
$$("main section[id]").forEach((s) => spy.observe(s));

/* ---------- Reveal + contadores ---------- */

/* ===== REVEAL - YA LO TENÍAS ===== */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
      const c = $("[data-count]", e.target);
      if (c) countUp(c);
    }),
  { threshold: 0.12 },
);

function countUp(el) {
  const end = +el.dataset.count,
    pre = el.dataset.prefix || "",
    t0 = performance.now();
  (function f(t) {
    const p = Math.min((t - t0) / 1100, 1);
    el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(f);
  })(t0);
}

document.addEventListener("DOMContentLoaded", () => {
  /* AUTOMÁTICO DE VERDAD: todo lo que esté en un section */
  let contador = 0;
  document.querySelectorAll("section").forEach((sec) => {
    sec.querySelectorAll(":scope > *").forEach((el) => {
      const retraso = contador * 0.15 + "s";
      contador++;

       // El primer section es el hero, ese entra al cargar
      if (sec === document.querySelector("section")) {
        el.classList.remove("reveal");
        el.classList.add("anim-hero");
        el.style.setProperty("--d", retraso);
      } else {
        // Los demás entran con scroll
        if (!el.classList.contains("reveal")) {
          el.classList.add("reveal");
          el.style.setProperty("--d", retraso);
        }
      }
    });
  });

  $$(".reveal").forEach((el) => io.observe(el));
});

function countUp(el) {
  const end = +el.dataset.count,
    pre = el.dataset.prefix || "",
    t0 = performance.now();
  (function f(t) {
    const p = Math.min((t - t0) / 1100, 1);
    el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(f);
  })(t0);
}

/* ---------- Destellos del hero ---------- */
(() => {
  const box = $(".sparkles");
  if (!box) return;
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("i");
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${8 + Math.random() * 16}px;--t:${3 + Math.random() * 4}s;--dl:${Math.random() * 5}s`;
    box.appendChild(s);
  }
})();

/* ---------- Efecto spotlight en tarjetas + botones magnéticos ---------- */
document.addEventListener("pointermove", (e) => {
  const c = e.target.closest?.(".svc,.pack,.pick");
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", e.clientX - r.left + "px");
  c.style.setProperty("--my", e.clientY - r.top + "px");
});
if (matchMedia("(hover:hover)").matches)
  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.15}px,${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
    });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  });

/* ---------- Render: servicios, extras, paquetes ---------- */

if ($("#extrasTags")) {
  $("#extrasTags").innerHTML = EXTRAS.map((t) => `<li>${t}</li>`).join("");
}
if ($("#packsd")) {
  $("#packsd").innerHTML = PACKS.map(
    (p, i) => `
    <article class="boleto reveal ${p.featured ? "boleto-destacado" : ""}" style="--d:${i * 0.08}s" data-cat="${p.cat.join(" ")}">
      <div class="boleto-foto">
        <img src="img/cortes/${p.imagen}" alt="${p.name}" loading="lazy">
        ${p.featured ? '<span class="boleto-badge">★ MÁS PEDIDO</span>' : ""}
      </div>

      <div class="boleto-info">
        <span class="boleto-num">0${p.n}</span>
        <h3>${p.name}</h3>
        <ul class="boleto-incluye">${p.items.map((t) => `<li>✓ ${t}</li>`).join("")}</ul>
        <div class="boleto-bottom">
          <div>
            <div class="boleto-precio">$${p.price} <small>MXN</small></div>
            <span class="boleto-ahorro">${p.featured ? "El favorito de todos" : "Sin anticipo · Bebida incluida"}</span>
            <span class="boleto-duracion">◷ ${p.min ? "≈ " + fmtDur(p.min) : "Duración por confirmar"}</span>
          </div>
          <a href="reservar.html" class="boleto-btn">Reservar →</a>
        </div>
      </div>
      <div class="boleto-perfo"></div>
    </article>`,
  ).join("");
  $$(".reveal", $("#packsd")).forEach((el) => io.observe(el));
}

/* ===== FILTRO AYÚDAME A ELEGIR ===== */
const filtroBtns = document.querySelectorAll("#filtroPacks .filtro-btn");
filtroBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    // 1. Quita el morado de todos y se lo pone al que picaste
    filtroBtns.forEach((b) => b.classList.remove("on"));
    btn.classList.add("on");

    const f = btn.dataset.filtro;
    const boletos = document.querySelectorAll("#packsd .boleto");

    boletos.forEach((b, i) => {
      const mostrar = f === "todos" || b.dataset.cat.split(" ").includes(f);

      if (mostrar) {
        b.style.display = "";
        // Animación de entrada cuando aparece
        b.style.animation = "none";
        void b.offsetWidth; // reinicia la animación
        b.style.animation = "";
        b.classList.add("in");
      } else {
        b.style.display = "none";
      }
    });
  });
});

/* ---------- Horarios y estado "abierto ahora" ---------- */
function openState(now = new Date()) {
  const h = HOURS[now.getDay()],
    x = now.getHours() + now.getMinutes() / 60;
  if (!h) return { open: false, txt: "Hoy descansamos" };
  if (x >= h[0] && x < h[1])
    return {
      open: true,
      txt: `Abierto hoy hasta las ${h[1] > 12 ? h[1] - 12 : h[1]} ${h[1] >= 12 ? "pm" : "am"}`,
    };
  if (x < h[0])
    return {
      open: false,
      txt: `Cerrado · abrimos a las ${h[0] > 12 ? h[0] - 12 : h[0]} ${h[0] >= 12 ? "pm" : "am"}`,
    };
  return { open: false, txt: "Cerrado por hoy" };
}
const hrTxt = (h) => `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "pm" : "am"}`;
(function renderHours() {
  if (!$("#hoursList")) return;
  const today = new Date().getDay(),
    order = [1, 2, 3, 4, 5, 6, 0];
  $("#hoursList").innerHTML = order
    .map(
      (d) =>
        `<li class="hora-row ${d === today ? "today" : ""} ${HOURS[d] ? "" : "rest"}" data-dia="${d}"><span>${DAYS[d]}</span><span>${HOURS[d] ? hrTxt(HOURS[d][0]) + " – " + hrTxt(HOURS[d][1]) : "Descanso"}</span><span class="hora-cta">${HOURS[d] ? "Reservar →" : "—"}</span></li>`,
    )
    .join("");
  const s = openState(),
    pill = $("#openPill");
  pill.textContent = s.txt;
  pill.classList.add(s.open ? "open" : "closed");
  $("#liveText").textContent = s.txt;
  $("#liveDot").classList.toggle("open", s.open);
})();

// Al picar un día, ir a Reservar con ese día guardado
document.querySelectorAll(".hora-row").forEach(row => {
  row.addEventListener("click", () => {
    const dia = +row.dataset.dia;
    if (HOURS[dia] === null) return; // Martes no hace nada
    localStorage.setItem("cj_dia_elegido", dia);
    location.href = "reservar.html";
  });
});

/* ---------- WhatsApp / mapa ---------- */
const waUrl = (txt) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(txt)}`;
const hello = "Hola, me gustaría información sobre una cita.";
["#fabWa", "#waBtn"].forEach((s) => {
  const btn = $(s);
  if (btn) btn.href = waUrl(hello);
});
if (CONFIG.mapEmbed)
  $(".map-ph").outerHTML =
    `<iframe class="map-frame" src="${CONFIG.mapEmbed}" loading="lazy" title="Ubicación"></iframe>`;

/* ---------- Reservación (asistente de 3 pasos) ---------- */
const st = { step: 1, seg: "packs", item: null, date: null, time: null };

const CORTES = [
  { nombre: "Fade", precio: 150, imagen: "fade.webp" },
  { nombre: "Mid Fade", precio: 150, imagen: "mid fade.webp" },
  { nombre: "Taper Fade", precio: 150, imagen: "taper fade.webp" },
  { nombre: "Mohawk Fade", precio: 200, imagen: "mohawk fade.webp" },
  { nombre: "Low Fade", precio: 150, imagen: "low fade.webp" },
  { nombre: "Drop High Fade", precio: 200, imagen: "drop hight fade.webp" },
  { nombre: "Clásico", precio: 100, imagen: "clasico.webp" },
  { nombre: "Freestyle", precio: 200, imagen: "freestyle.webp" },
  { nombre: "Buzz Cup", precio: 200, imagen: "buzz cup.webp" },
  { nombre: "Fade Comprimido", precio: 200, imagen: "fade comprimido.webp" },
  { nombre: "French", precio: 150, imagen: "french.webp" },
  { nombre: "French Crop", precio: 100, imagen: "french crop.webp" },
];

const allItems = () => [
  ...PACKS.map((p) => ({ ...p, kind: "pack" })),
  ...SERVICES.map((s) => ({ ...s, kind: "svc", items: null })),
  ...CORTES.map((c) => ({
    id: c.nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-"),
    name: c.nombre,
    price: c.precio,
    min: 60,
    desc: `Corte ${c.nombre}`,
    kind: "svc",
    items: null,
  })),
];

const byId = (id) => allItems().find((i) => i.id === id);
const durOf = (it) => it?.min ?? 60;
const priceTxt = (it) =>
  it ? (it.from ? "Desde " : "") + money(it.price) : "—";

if ($("#pickGrid")) {
  function renderPick() {
    const list =
      st.seg === "packs" ? PACKS : allItems().filter((it) => it.kind === "svc");
    $("#pickGrid").innerHTML = list
      .map((it) => {
        const sub = it.items ? it.items.slice(0, -1).join(" · ") : it.desc;
        return `<button type="button" class="pick ${st.item === it.id ? "sel" : ""}" data-id="${it.id}" role="radio" aria-checked="${st.item === it.id}">
      <span class="tick">${ic("check")}</span>
      <strong><span>${it.items ? `<span style="color:var(--muted);font-weight:600">0${it.n} · </span>` : ""}${it.name}</span><span class="pk-p">${it.from ? "desde " : ""}$${it.price}</span></strong>
      <small>${sub}</small><span class="pk-d">${ic("clock")}${it.min ? "≈ " + fmtDur(it.min) : "Duración por confirmar"}</span></button>`;
      })
      .join("");
  }

  $("#pickGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".pick");
    if (!b) return;
    st.item = b.dataset.id;
    st.time = null;
    renderPick();
    renderSummary();
    renderTimes();
  });
  $$(".seg button").forEach(
    (b) =>
      (b.onclick = () => {
        st.seg = b.dataset.seg;
        $$(".seg button").forEach((x) => x.classList.toggle("on", x === b));
        renderPick();
      }),
  );
  $$("[data-pick]").forEach((a) =>
    a.addEventListener("click", () => {
      const it = byId(a.dataset.pick);
      st.item = it.id;
      st.seg = it.kind === "pack" ? "packs" : "svcs";
      st.time = null;
      $$(".seg button").forEach((x) =>
        x.classList.toggle("on", x.dataset.seg === st.seg),
      );
      goStep(1);
      renderPick();
      renderSummary();
      toast(`Seleccionado: ${it.name}`);
    }),
  );

  function renderDates() {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    const out = [];
    for (let i = 0; i <= CONFIG.maxDays; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const h = HOURS[d.getDay()],
        off = !h || (i === 0 && new Date().getHours() >= h[1] - 1);
      out.push(`<button type="button" class="date ${st.date === iso(d) ? "sel" : ""}" data-d="${iso(d)}" ${off ? "disabled" : ""} role="radio" aria-checked="${st.date === iso(d)}">
      <small>${i === 0 ? "Hoy" : DAYS_S[d.getDay()]}</small><b>${d.getDate()}</b><em>${!h ? "Descanso" : MONTHS[d.getMonth()]}</em></button>`);
    }
    $("#dates").innerHTML = out.join("");
  }
  $("#dates").addEventListener("click", (e) => {
    const b = e.target.closest(".date");
    if (!b || b.disabled) return;
    st.date = b.dataset.d;
    st.time = null;
    renderDates();
    renderTimes();
    renderSummary();
  });

  async function takenHours(date) {
  const t = new Set();

  const { data, error } = await CJ_SUPABASE.rpc(
    "get_booked_slots",
    { p_date: date }
  );

  if (error) {
    console.error("Error al consultar horarios:", error);
    throw error;
  }

  (data || []).forEach((b) => {
    const s = Number(String(b.slot_time).slice(0, 2));
    const duration = Math.ceil(Number(b.slot_min || 60) / 60);

    for (let h = s; h < s + duration; h++) {
      t.add(h);
    }
  });

  return t;
}
  
async function renderTimes() {
  const box = $("#times"),
    hint = $("#timeHint");

  if (!st.date) {
    box.innerHTML = "";
    hint.textContent = "Elige primero un día.";
    return;
  }

  const selectedDate = st.date;
  const selectedTime = st.time;

  box.innerHTML = "";
  hint.textContent = "Consultando horarios disponibles...";

  let taken;

  try {
    taken = await takenHours(selectedDate);
  } catch (error) {
    console.error(error);
    hint.textContent = "No se pudieron consultar los horarios. Inténtalo de nuevo.";
    return;
  }

  // Evitar mostrar resultados de una fecha anterior
 if (st.date !== selectedDate) return;

if (st.time !== selectedTime) {
  renderTimes();
  return;
}

  const [y, m, d] = selectedDate.split("-").map(Number),
    dt = new Date(y, m - 1, d),
    hrs = HOURS[dt.getDay()];

  const it = byId(st.item),
    dur = Math.ceil(durOf(it) / 60),
    now = new Date(),
    isToday = iso(now) === selectedDate;

  let html = "",
    free = 0;

  for (let h = hrs[0]; h + dur <= hrs[1]; h++) {
    let dis = isToday && h <= now.getHours();

    for (let k = h; k < h + dur; k++) {
      if (taken.has(k)) dis = true;
    }

    if (!dis) free++;

    html += `<button type="button" class="time ${st.time === fmtH(h) ? "sel" : ""}" data-t="${fmtH(h)}" ${dis ? "disabled" : ""} role="radio" aria-checked="${st.time === fmtH(h)}">${fmtH(h)}</button>`;
  }

  box.innerHTML = html;

  hint.textContent = free
    ? `${free} horario${free > 1 ? "s" : ""} disponible${free > 1 ? "s" : ""}. Si no ves el que buscas, escríbenos por WhatsApp.`
    : "No quedan horarios este día. Prueba con otra fecha.";
}

// Actualizar disponibilidad cada 15 segundos
setInterval(() => {
  if (st.date) {
    renderTimes();
  }
}, 15000);

  $("#times").addEventListener("click", (e) => {
    const b = e.target.closest(".time");
    if (!b || b.disabled) return;
    st.time = b.dataset.t;
    renderTimes();
    renderSummary();
  });

  function renderSummary() {
    const it = byId(st.item);
    $("#sumSvc").textContent = it ? it.name : "—";
    $("#sumDate").textContent = st.date ? dateLong(st.date) : "—";
    $("#sumTime").textContent = st.time || "—";
    $("#sumDur").textContent = it
      ? it.min
        ? "≈ " + fmtDur(it.min)
        : "Por confirmar"
      : "—";
    $("#sumPrice").textContent = it
      ? (it.from ? "Desde " : "") + "$" + it.price
      : "—";
  }

  const nextBtn = $("#btnNext"),
    backBtn = $("#btnBack");
  function goStep(n) {
    st.step = n;
    $$(".pane").forEach((p) =>
      p.classList.toggle("show", +p.dataset.pane === n),
    );
    $$("#stepper li").forEach((li, i) => {
      li.classList.toggle("on", i + 1 === n);
      li.classList.toggle("done", i + 1 < n);
    });
    backBtn.hidden = n === 1;
    nextBtn.innerHTML =
      n === 3
        ? `Confirmar solicitud ${ic("check")}`
        : `Continuar ${ic("arrow")}`;
    if (n === 2) {
      renderDates();
      renderTimes();
    }
    const top = $(".book-main").getBoundingClientRect().top + scrollY - 100;
    if (Math.abs(scrollY - top) > 200) scrollTo({ top, behavior: "smooth" });
  }
  backBtn.onclick = () => goStep(st.step - 1);
  nextBtn.onclick = () => {
    if (st.step === 1) {
      if (!st.item) return toast("Elige un paquete o servicio para continuar");
      return goStep(2);
    }
    if (st.step === 2) {
      if (!st.date) return toast("Selecciona un día");
      if (!st.time) return toast("Selecciona una hora");
      return goStep(3);
    }
    submit();
  };

  function validate() {
    let ok = true;
    const name = $("#fName"),
      phone = $("#fPhone");
    const set = (inp, msg) => {
      const f = inp.closest(".field");
      f.classList.toggle("bad", !!msg);
      $(".err", f).textContent = msg || "";
      if (msg) ok = false;
    };
    set(name, name.value.trim().length < 3 ? "Escribe tu nombre completo" : "");
    set(
      phone,
      phone.value.replace(/\D/g, "").length < 10
        ? "Ingresa un teléfono de 10 dígitos"
        : "",
    );
    $("#rulesErr").textContent = $("#fRules").checked
      ? ""
      : "Acepta las reglas para continuar";
    if (!$("#fRules").checked) ok = false;
    return ok;
  }
  $$("#bookForm input").forEach((i) =>
    i.addEventListener("input", () => {
      if (i.closest(".field")?.classList.contains("bad")) validate();
    }),
  );

  function summaryText(b) {
    return `Hola, quiero agendar en ${CONFIG.brand}:\n• Servicio: ${b.service} (${b.price})\n• Fecha: ${dateLong(b.date)}\n• Hora: ${b.time}\n• Nombre: ${b.name}\n• Tel: ${b.phone}${b.notes ? "\n• Notas: " + b.notes : ""}\n\nEntiendo que el anticipo es de $${CONFIG.deposit} MXN.`;
  }
let last = null;

function summaryText(b) {
  return [
    `Hola, quiero confirmar mi cita en ${CONFIG.brand}.`,
    `Servicio: ${b.service}`,
    `Fecha: ${dateLong(b.date)}`,
    `Hora: ${b.time}`,
    `Nombre: ${b.name}`,
    `Precio: ${b.price}`,
    `Folio: ${b.id}`,
  ].join("\n");
}

async function submit() {
  if (!validate()) return toast("Revisa los campos marcados");

  const it = byId(st.item);

  last = {
    id: "CJ" + Date.now().toString(36).toUpperCase(),
    service: it.name,
    price: priceTxt(it),
    amount: it.price,
    min: durOf(it),
    date: st.date,
    time: st.time,
    name: $("#fName").value.trim(),
    phone: $("#fPhone").value.trim(),
    notes: $("#fNotes").value.trim(),
    status: "pendiente",
    created: new Date().toISOString(),
  };

  const { error } = await CJ_SUPABASE.rpc("create_booking", {
    p_id: last.id,
    p_service: last.service,
    p_price: last.price,
    p_amount: last.amount,
    p_min: last.min,
    p_date: last.date,
    p_time: last.time,
    p_name: last.name,
    p_phone: last.phone,
    p_notes: last.notes,
  });

  if (error) {
    console.error("Error al registrar la cita:", error);

    if (error.message.includes("HORARIO_OCUPADO")) {
      toast("Ese horario acaba de ocuparse. Selecciona otro.");
      st.time = null;
      renderTimes();
      renderSummary();
      return;
    }

    toast("No se pudo registrar la cita. Inténtalo nuevamente.");
    return;
  }

  $("#ticket").innerHTML = [
    ["Servicio", last.service],
    ["Fecha", dateLong(last.date)],
    ["Hora", last.time],
    ["A nombre de", last.name],
    ["Total aprox.", last.price],
    ["Anticipo", money(CONFIG.deposit)],
    ["Folio", last.id],
  ]
    .map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`)
    .join("");

  $("#mWa").href = waUrl(summaryText(last));
  openModal();
}
  const modal = $("#modal");
  function openModal() {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#mClose").focus();
    confetti();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    Object.assign(st, { step: 1, item: null, date: null, time: null });
    $("#bookForm").reset();
    goStep(1);
    renderPick();
    renderSummary();
  }
  $("#mClose").onclick = closeModal;
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!modal.hidden) closeModal();
      closeNav();
    }
  });
  $("#mCopy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(last));
      toast("Resumen copiado");
    } catch {
      toast("No se pudo copiar");
    }
  };
  $("#mIcs").onclick = () => {
    const [y, m, d] = last.date.split("-"),
      h = +last.time.slice(0, 2),
      e = h + Math.ceil(last.min / 60);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CJ MEN STUDIO//ES",
      "BEGIN:VEVENT",
      `UID:${last.id}@cjmenstudio`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
      `DTSTART:${y}${m}${d}T${pad(h)}0000`,
      `DTEND:${y}${m}${d}T${pad(e)}0000`,
      `SUMMARY:Cita en ${CONFIG.brand}`,
      `DESCRIPTION:${last.service}. Anticipo $${CONFIG.deposit} MXN. Tolerancia 10 min.`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })),
      download: "cita-cj-men-studio.ics",
    });
    a.click();
  };
  const params = new URLSearchParams(window.location.search);
  const servicioElegido = params.get("servicio");

  if (servicioElegido) {
    const it = byId(servicioElegido);

    if (it) {
      st.item = it.id;
      st.seg = "svcs";

      $$(".seg button").forEach((btn) => {
        btn.classList.toggle("on", btn.dataset.seg === "svcs");
      });

      renderPick();
      renderSummary();
    }
  }
}

/* Confeti ligero (plata y violeta) */
function confetti() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const c = Object.assign(document.createElement("canvas"), {
    width: innerWidth,
    height: innerHeight,
  });
  c.style.cssText = "position:fixed;inset:0;z-index:160;pointer-events:none";
  document.body.appendChild(c);
  const x = c.getContext("2d"),
    cols = ["#762BCE", "#C0C0C0", "#F5F5F5", "#a56cf0"];
  const ps = Array.from({ length: 90 }, () => ({
    x: innerWidth / 2,
    y: innerHeight / 2.4,
    vx: (Math.random() - 0.5) * 14,
    vy: Math.random() * -13 - 3,
    s: 4 + Math.random() * 6,
    c: cols[(Math.random() * 4) | 0],
    r: Math.random() * 6,
  }));
  let f = 0;
  (function tick() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach((p) => {
      p.vy += 0.35;
      p.x += p.vx;
      p.y += p.vy;
      p.r += 0.2;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.r);
      x.fillStyle = p.c;
      x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      x.restore();
    });
    if (++f < 120) requestAnimationFrame(tick);
    else c.remove();
  })();
}

const gridCortes = $("#gridCortes");

if (gridCortes) {
  gridCortes.innerHTML = CORTES.map(
    (corte) => `
    <article class="tarjeta-servicio reveal">
      <div class="tarjeta-imagen">
        <img src="img/cortes/${corte.imagen}" alt="Corte ${corte.nombre}">

        <span class="etiqueta-corte">
          ESTILO ${corte.nombre.toUpperCase()}
        </span>
      </div>

      <div class="tarjeta-info">
        <h3>${corte.nombre}</h3>

        <div class="tarjeta-datos">
          <span class="precio-corte">$${corte.precio} MXN</span>

          <span class="duracion-corte">
            <span class="reloj">◷</span>
            60 min
          </span>
        </div>

        <div class="tarjeta-botones">
          <button class="btn-detalles"
            data-nombre="${corte.nombre}"
            data-imagen="img/cortes/${corte.imagen}"
            data-descripcion="Corte ${corte.nombre}, diseñado para renovar tu estilo con un acabado profesional."
            data-precio="$${corte.precio} MXN"
            data-duracion="60 min">
            Detalles
          </button>

          <a class="btn-reservar" href="reservar.html?servicio=${corte.nombre
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/\s+/g, "-")}">
            Reservar
          </a>
        </div>
      </div>
    </article>
  `,
  ).join("");

  $$(".reveal", gridCortes).forEach((el) => io.observe(el));
}
/* LLENAR EXTRAS - ESTO ES LO QUE TE FALTA */
const EXTRAS_SERVICIOS = [
  {
    nombre: "Arreglo de barba",
    precio: 50,
    imagen: "Barba.webp",
    desc: "Perfilado y arreglo para complementar tu estilo.",
  },
  {
    nombre: "Perfilado de cejas",
    precio: 30,
    imagen: "ceja.webp",
    desc: "Un detalle sutil que hace la diferencia en tu imagen.",
  },
  {
    nombre: "Faciales",
    precio: 100,
    imagen: "facial.webp",
    desc: "Exfoliación, retiro de puntos negros y sellado de poros.",
  },
];

const gridExtras = document.getElementById("gridExtras");
if (gridExtras) {
  gridExtras.innerHTML = EXTRAS_SERVICIOS.map(
    (corte) => `
    <article class="tarjeta-servicio">
      <div class="tarjeta-imagen">
        <img src="img/cortes/${corte.imagen}" alt="${corte.nombre}" loading="lazy">
        <span class="etiqueta-corte">${corte.nombre.toUpperCase()}</span>
      </div>
      <div class="tarjeta-info">
        <h3>${corte.nombre}</h3>
        <p>${corte.desc}</p>
        <div class="tarjeta-datos">
          <span class="precio-corte">$${corte.precio} MXN</span>
          <span class="duracion-corte"><span class="reloj">◷</span> 30 min</span>
        </div>
        <div class="tarjeta-botones">
          <a class="btn-reservar" href="reservar.html?servicio=${corte.nombre.toLowerCase().replace(/\s+/g, "-")}">Reservar</a>
        </div>
      </div>
    </article>`,
  ).join("");
}

/* ---------- Modal de detalles ---------- */
const modalServicio = $("#modalServicio");

$$(".btn-detalles").forEach((btn) => {
  btn.addEventListener("click", () => {
    $("#modalNombre").textContent = btn.dataset.nombre;
    $("#modalImagen").src = btn.dataset.imagen;
    $("#modalImagen").alt = btn.dataset.nombre;
    $("#modalDescripcion").textContent = btn.dataset.descripcion;
    $("#modalPrecio").textContent = btn.dataset.precio;
    $("#modalDuracion").textContent = btn.dataset.duracion;

    modalServicio.classList.add("activo");
  });
});

$("#cerrarModal").addEventListener("click", () => {
  modalServicio.classList.remove("activo");
});
/* ① CONFIGURACIÓN: aquí cambias el look sin tocar el resto */
const config = {
  gap: 14, // distancia entre puntos (px)
  radius: 1.6, // tamaño de cada punto (px)
  baseColor: "#2b2b30", // color en reposo
  glowColor: "#762bce", // color cuando el mouse se acerca
  glowRadius: 240, // alcance del brillo alrededor del mouse (px)
  pulseSpeed: 1.1, // velocidad del latido (0 = quieto)
};

/* =================================
   REVEAL ON SCROLL
================================= */

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");

        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
  },
);
function activarAnimaciones() {
  document.querySelectorAll(".servicio-card:not(.visible)").forEach((card) => {
    observer.observe(card);
  });
}
