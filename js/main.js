const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

const card = (
  p,
) => `<article class="card"><img src="images/${p.img}" alt="Screenshot of ${p.title}" loading="lazy"><div>
<h3>${p.title}</h3><p>${p.summary}</p><p class="card-links"><button class="link" data-project="${PROJECTS.indexOf(p)}">More details</button>${p.github ? `<a class="link" href="${p.github}" target="_blank" rel="noopener" aria-label="GitHub repository for ${p.title}">GitHub ↗</a>` : ""}</p>
<ul class="tags">${p.tech
  .split(", ")
  .map((t) => `<li>${t}</li>`)
  .join("")}</ul></div></article>`;
const grid = $("[data-projects]");
const render = (f = "all") => {
  grid.innerHTML = PROJECTS.filter(
    (p) =>
      (grid.dataset.projects !== "featured" || p.featured) &&
      (f === "all" || p.on.includes(f)),
  )
    .map(card)
    .join("");
};
if (grid) render();
const certs = $("[data-certs]");
if (certs)
  certs.innerHTML = CERTS.map(
    (c) =>
      `<li><h3>${c.name}</h3><small>${c.issuer}</small><button class="link" data-cert="${CERTS.indexOf(c)}">View details</button>${c.url ? `<a href="${c.url}" target="_blank" rel="noopener">Verify</a>` : ""}</li>`,
  ).join("");
for (const [key, n] of [
  ["projects", PROJECTS.length],
  ["certs", CERTS.length],
]) {
  const el = $(`[data-count="${key}"]`);
  if (el) el.textContent = n;
}

$$(".switch button").forEach((b) =>
  b.addEventListener("click", () => {
    b.parentElement
      .querySelectorAll("button")
      .forEach((o) => o.setAttribute("aria-pressed", o === b));
    b.dataset.filter
      ? render(b.dataset.filter)
      : ($(".device").dataset.device = b.dataset.target);
  }),
);

const themeButton = $("[data-theme-toggle]");
const setTheme = (t) => {
  root.dataset.theme = t;
  themeButton.textContent = t === "dark" ? "Light mode" : "Dark mode";
  try {
    localStorage.setItem("theme", t);
  } catch {}
};
setTheme(root.dataset.theme);
const flip = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");
themeButton.addEventListener("click", flip);

const drawer = $("#drawer"),
  menu = $(".menu");
const setMenu = (open) => {
  drawer.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
};
menu.addEventListener("click", () =>
  setMenu(!drawer.classList.contains("open")),
);
drawer.addEventListener(
  "click",
  (e) => e.target.closest("a, .pill") && setMenu(false),
);

// Quick jump (Ctrl/Cmd + K)
const dialog = $("dialog"),
  search = dialog.querySelector("input"),
  list = dialog.querySelector("ul");
const actions = [...$$("nav a")]
  .map((a) => [a.textContent, () => a.click()])
  .concat([["Switch light or dark mode", flip]]);
const show = () => {
  list.replaceChildren(
    ...actions
      .filter(([name]) =>
        name.toLowerCase().includes(search.value.toLowerCase()),
      )
      .map(([name, run]) => {
        const li = document.createElement("li"),
          b = document.createElement("button");
        b.textContent = name;
        b.onclick = () => {
          dialog.close();
          run();
        };
        li.append(b);
        return li;
      }),
  );
};
const openPalette = () => {
  if (dialog.open) return;
  search.value = "";
  show();
  dialog.showModal();
};
$("[data-palette]").addEventListener("click", openPalette);
search.addEventListener("input", show);
search.addEventListener(
  "keydown",
  (e) => e.key === "Enter" && list.querySelector("button")?.click(),
);
dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openPalette();
  }
  if (e.key === "Escape") setMenu(false);
});

const spy = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      const link = $(`nav a[href="#${e.target.id}"]`);
      if (link)
        e.isIntersecting
          ? link.setAttribute("aria-current", "true")
          : link.removeAttribute("aria-current");
    }),
  { rootMargin: "-40% 0px -55% 0px" },
);
$$("section[id]").forEach((s) => spy.observe(s));

const marquee = $("[data-marquee]");
if (marquee)
  marquee.innerHTML =
    "Java,Kotlin,React,Node.js,PHP,C#,Firebase,MySQL,SQLite,Android Studio"
      .split(",")
      .map((s) => `<span>${s}</span>`)
      .join("")
      .repeat(2);

const typed = $("[data-type]");
if (typed && !still) {
  const words = ["Android apps", "web systems", "desktop software"];
  let w = 0,
    i = words[0].length,
    step = -1;
  const tick = () => {
    i += step;
    typed.textContent = words[w].slice(0, i);
    let wait = step > 0 ? 80 : 40;
    if (i === 0) {
      step = 1;
      w = (w + 1) % words.length;
    } else if (i === words[w].length) {
      step = -1;
      wait = 1600;
    }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 1600);
}

// Dot field that waves and reacts to the pointer
const field = $(".field");
if (field) {
  const c = field.getContext("2d");
  let x = -999,
    y = -999,
    visible = true;
  const draw = (t = 0) => {
    const w = field.clientWidth,
      h = field.clientHeight;
    if (field.width !== w || field.height !== h) {
      field.width = w;
      field.height = h;
    }
    c.clearRect(0, 0, w, h);
    c.fillStyle = getComputedStyle(root).getPropertyValue("--muted");
    for (let i = 12; i < w; i += 26)
      for (let j = 12; j < h; j += 26) {
        const near = Math.max(0, 1 - Math.hypot(i - x, j - y) / 130);
        c.globalAlpha =
          0.16 + near * 0.8 + 0.08 * Math.sin((i + j) / 90 - t / 700);
        c.beginPath();
        c.arc(i, j, 1.2 + near * 2.5, 0, 7);
        c.fill();
      }
  };
  const loop = (t) => {
    if (visible) draw(t);
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(
    field,
  );
  field.parentElement.addEventListener("pointermove", (e) => {
    const r = field.getBoundingClientRect();
    x = e.clientX - r.left;
    y = e.clientY - r.top;
  });
  field.parentElement.addEventListener("pointerleave", () => (x = y = -999));
  still ? draw() : requestAnimationFrame(loop);
}

// Full-screen details for projects and certificates
const modal = document.createElement("dialog");
modal.className = "modal";
document.body.append(modal);
const openModal = (title, body) => {
  modal.setAttribute("aria-label", title);
  modal.innerHTML = `<button class="close" autofocus>Close</button>${body}`;
  modal.showModal();
  modal.scrollTop = 0;
  if (!still)
    modal.animate(
      { opacity: [0, 1], transform: ["translateY(24px) scale(.97)", "none"] },
      { duration: 350, easing: "cubic-bezier(.22,1,.36,1)" },
    );
};
let closing = false;
const shut = () => {
  if (closing || !modal.open) return;
  if (still) return modal.close();
  closing = true;
  modal.classList.add("closing");
  modal
    .animate(
      { opacity: [1, 0], transform: ["none", "translateY(16px) scale(.98)"] },
      { duration: 200, easing: "ease-in", fill: "forwards" },
    )
    .finished.then((a) => {
      modal.close();
      a.cancel();
      modal.classList.remove("closing");
      closing = false;
    });
};
modal.addEventListener(
  "click",
  (e) => (e.target === modal || e.target.closest(".close")) && shut(),
);
modal.addEventListener("cancel", (e) => {
  e.preventDefault();
  shut();
}); // Esc key
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-project], [data-cert]");
  if (!b) return;
  if (b.dataset.project) {
    const p = PROJECTS[b.dataset.project];
    openModal(
      p.title,
      `<img src="images/${p.img}" alt="Screenshot of ${p.title}"><h2>${p.title}</h2><p>${p.full || p.summary}</p><ul class="tags">${p.tech
        .split(", ")
        .map((t) => `<li>${t}</li>`)
        .join("")}</ul>`,
    );
  } else {
    const c = CERTS[b.dataset.cert];
    openModal(
      c.name,
      `<img src="${c.img}" alt="${c.name} certificate"><h2>${c.name}</h2><p>${c.issuer}</p>`,
    );
    const img = modal.querySelector("img");
    img.onerror = () => img.replaceWith(`Image not found. Add it as ${c.img}`);
  }
});
