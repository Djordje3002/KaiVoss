const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const root = document.documentElement,
  clamp = (v) => Math.max(0, Math.min(1, v));
function range(a, b, v) {
  return clamp((v - a) / (b - a));
}
function mix(a, b, r) {
  return a + (b - a) * r;
}
function smooth(a, b, v) {
  const k = range(a, b, v);
  return k * k * (3 - 2 * k);
}
const el = Object.fromEntries(
  [
    ".intro",
    ".projects",
    ".profile",
    ".finale",
    ".lead",
    ".role",
    ".hero-bottom",
    ".progress",
    ".boot",
    ".angle",
    "#stage",
    "#view",
    "#fallback",
    "#night",
    "#expand",
    ".device",
    ".pager",
    "#position",
    ".scan",
    "#nav",
    "#bio",
    "#case",
    ".toggle",
    "output",
  ].map((s) => [s.slice(1), $(s)]),
);
const [first, second] = all(".about-copy"),
  img = $("#fallback img"),
  device = $(".device>div");
let W,
  H,
  phone,
  graphics,
  posters = [],
  active = 0,
  showing = 0,
  altered = false,
  scan = false,
  over = false,
  paused = false;
let mx = 0,
  my = 0,
  px = 0,
  py = 0,
  lastTouch = -1e4,
  power = 0,
  mode = 0,
  hover = 0,
  startTime = 0;
const media = matchMedia("(prefers-reduced-motion:reduce)");
let reduce = media.matches;
const stops = [2.55, 3.55, 4.55];
const trail = $("#trace"),
  ctx = trail.getContext("2d"),
  path = [];
function resize() {
  W = innerWidth;
  H = innerHeight;
  phone = W / H <= 1.1;
  root.style.setProperty("--unit", H + "px");
  graphics?.resize(W, H, phone);
  trail.width = W;
  trail.height = H;
  path.length = 0;
}
resize();
let p = scrollY / H;
const scene = (node, on, enabled = on) => {
  node.classList.toggle("active", on);
  node.classList.toggle("interact", enabled);
  node.style.visibility = on ? "visible" : "hidden";
  node.inert = !enabled;
};
function jump(dest, instant = false) {
  window.scrollTo({
    top: dest * H,
    behavior: reduce || instant ? "instant" : "smooth",
  });
}
function navigate(name) {
  const positions = {
    home: 0,
    laptop: 0.97,
    work: 2.55,
    about: 5.37,
    contact: 7.65,
  };
  if (name in positions) {
    jump(positions[name]);
    history.replaceState(null, "", "#" + name);
  }
}
function dialogOpen(d) {
  paused = true;
  root.style.overflow = "hidden";
  d.showModal();
}
function closeDialog(d) {
  d.close();
  paused = false;
  root.style.overflow = "";
  $(".menu").setAttribute("aria-expanded", "false");
}
all("dialog").forEach((d) => {
  d.querySelector(".close").onclick = () => closeDialog(d);
  d.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeDialog(d);
  });
});
all('a[href^="#"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      const dialog = a.closest("dialog");
      if (dialog) closeDialog(dialog);
      navigate(a.hash.slice(1));
    }),
);
$(".menu").onclick = (e) => {
  e.currentTarget.setAttribute("aria-expanded", "true");
  dialogOpen(el.nav);
};
$(".bio").onclick = () => dialogOpen(el.bio);
function motion(v) {
  reduce = v;
  root.classList.toggle("reduced", v);
  $(".motion").textContent = v ? "Enable motion" : "Reduce motion";
  path.length = 0;
  ctx.clearRect(0, 0, W, H);
}
motion(reduce);
media.addEventListener("change", (e) => motion(e.matches));
$(".motion").onclick = () => motion(!reduce);
el.scan.onclick = () => {
  scan = !scan;
  el.scan.setAttribute("aria-pressed", scan);
  $(".scan span").textContent = scan ? "Exit scan" : "Scan portrait";
};
const timeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Belgrade",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
function clock() {
  $("time").textContent = timeFmt.format(new Date());
}
clock();
setInterval(clock, 1000);
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText("kai@voss.example");
    el.output.value = "Copied · Fictional address";
  } catch {
    el.output.value = "Demo address · kai@voss.example";
  }
};
const lists = projects.map((project, i) => {
  const button = document.createElement("button");
  button.textContent = project.title;
  $("#project-list").append(button);
  button.onclick = () => {
    if (active === i && Math.abs(p - stops[i]) < 0.21) openCase(i);
    else jump(stops[i]);
  };
  return button;
});
function projectIndex(i) {
  active = i;
  lists.forEach((b, j) => {
    b.setAttribute("aria-current", i === j);
    b.setAttribute(
      "aria-label",
      (j === i ? "Open " : "Show ") + projects[j].title,
    );
  });
  el.expand.setAttribute(
    "aria-label",
    "Open " + projects[i].title + " project",
  );
  el.position.textContent = "0" + (i + 1) + " / 03";
}
projectIndex(0);
function next(dir) {
  jump(stops[(active + dir + 3) % 3]);
}
all(".pager button").forEach((b, i) => (b.onclick = () => next(i ? 1 : -1)));
el.expand.onpointerenter = () => (over = true);
el.expand.onpointerleave = () => (over = false);
el.expand.onclick = () => openCase(active);
let touch = null;
el.expand.addEventListener(
  "touchstart",
  (e) => {
    touch = e.touches[0];
  },
  { passive: true },
);
el.expand.addEventListener("touchend", (e) => {
  const a = e.changedTouches[0];
  if (
    touch &&
    Math.abs(a.clientX - touch.clientX) >
      Math.max(42, Math.abs(a.clientY - touch.clientY) * 1.5)
  ) {
    e.preventDefault();
    next(a.clientX < touch.clientX ? 1 : -1);
  }
  touch = null;
});
window.addEventListener("keydown", (e) => {
  if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
  const dir = e.key === "ArrowRight" ? 1 : -1;
  if (el.case.open) openCase((showing + dir + 3) % 3);
  else if (!paused && p > 2.33 && p < 4.83) next(dir);
});
let panelCanvases = all(".panel").map((node) => {
  const canvas = surface(1440, 900);
  node.append(canvas);
  return canvas;
});
let simStart = 0;
function openCase(i) {
  if (!posters.length) return;
  showing = i;
  altered = false;
  simStart = performance.now();
  const a = projects[i];
  $("#case .bar span").textContent = "Project  0" + (i + 1) + " / 03";
  $(".case-copy h2").textContent = a.title;
  $(".case-copy .index").textContent = a.tag + " / " + a.year;
  $(".case-copy p").textContent = a.copy;
  el.toggle.textContent = a.action[0];
  el.toggle.setAttribute("aria-pressed", false);
  const c = panelCanvases[0].getContext("2d");
  c.drawImage(posters[i], 0, 0);
  const r = panelCanvases[2].getContext("2d");
  r.drawImage(posters[i], 443, 168, 864, 540, 0, 0, 1440, 900);
  r.fillStyle = "#0005";
  r.fillRect(0, 0, 1440, 900);
  r.fillStyle = "white";
  label(r, "0" + (i + 1), 65, 765, 700, "Manrope", 600);
  for (let canvas of panelCanvases) {
    canvas.parentElement.style.backgroundImage =
      "url(" + posters[i].toDataURL("image/jpeg", 0.6) + ")";
    canvas.parentElement.style.backgroundSize = "cover";
  }
  if (!el.case.open) dialogOpen(el.case);
  else {
    el.case.scrollTop = 0;
    if (!reduce)
      for (let panel of panelCanvases)
        panel.animate(
          [
            { opacity: 0, transform: "scale(.9)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 530, easing: "ease-out" },
        );
  }
}
el.toggle.onclick = () => {
  altered = !altered;
  el.toggle.textContent = projects[showing].action[+altered];
  el.toggle.setAttribute("aria-pressed", altered);
};
$(".next-case").onclick = () => openCase((showing + 1) % 3);
function pointer(e) {
  mx = (e.clientX / W) * 2 - 1;
  my = 1 - (e.clientY / H) * 2;
  lastTouch = performance.now();
}
addEventListener("pointermove", pointer, { passive: true });
addEventListener("pointerdown", pointer, { passive: true });
// Draw a velocity-dependent ribbon from a short pointer history. No captured pointer, native scrolling stays intact.
function ribbon(t, dt) {
  ctx.clearRect(0, 0, W, H);
  if (reduce || paused || (p > 0.45 && p < 7.17)) {
    path.length = 0;
    return;
  }
  const hot = p > 6;
  if (t - lastTouch < 460)
    path.unshift({ x: ((px + 1) * W) / 2, y: ((1 - py) * H) / 2, t });
  while (path.length && t - path.at(-1).t > 490) path.pop();
  if (path.length < 3) return;
  ctx.globalCompositeOperation = "lighter";
  for (let strand = 0; strand < 23; strand++) {
    let k = strand / 22;
    ctx.beginPath();
    for (let j = 1; j < path.length; j++) {
      const a = path[j],
        b = path[j - 1],
        f = (t - a.t) / 490,
        dx = b.x - a.x,
        dy = b.y - a.y;
      const s =
        Math.sin(f * Math.PI) *
        Math.sin(k * 5.9 + f * 8 - t * 0.004) *
        Math.min(1.7, 27 / (Math.hypot(dx, dy) + 1)) *
        (hot ? 2 : 1);
      ctx.lineTo(a.x - dy * s, a.y + dx * s);
    }
    ctx.strokeStyle = hot
      ? "rgba(255," + Math.round(35 + 90 * k) + ",12,.34)"
      : "rgba(42," + Math.round(110 + 125 * k) + ",255,.25)";
    ctx.lineWidth = strand % 6 === 0 ? 1.55 : 0.7;
    ctx.stroke();
  }
}
function fallback() {
  if (graphics) return;
  img.style.opacity = 1 - smooth(0.09, 0.8, p);
  img.style.filter = scan ? "grayscale(1) contrast(1.8)" : "none";
  el.device.style.opacity = smooth(0.4, 0.93, p) * (1 - smooth(4.69, 4.98, p));
  if (!posters.length || p < 0.36 || p > 4.98) return;
  const angle = reduce ? 0 : 128 * (1 - smooth(0.99, 2.35, p));
  el.device.style.transform =
    "translate(-50%,-50%) rotateX(" + angle * 0.48 + "deg)";
  device.style.transform = "rotateX(" + -angle + "deg)";
  if (+device.dataset.i !== active || !device.dataset.i) {
    device.dataset.i = active;
    device.style.backgroundImage =
      "url(" + posters[active].toDataURL("image/jpeg", 0.88) + ")";
  }
}
const prog = el.progress,
  boot = el.boot,
  stage = el.stage;
let last = performance.now(),
  lastDraw = 0,
  lastSim = 0;
function tick(now) {
  requestAnimationFrame(tick);
  if (el.case.open && now - lastSim > 32) {
    lastSim = now;
    monitor(
      panelCanvases[1].getContext("2d"),
      showing,
      reduce ? 1 : (now - simStart) / 1000,
      altered,
    );
  }
  if (paused || document.hidden) return;
  // Skip DOM and GPU work when a static chapter has settled.
  if (
    lastDraw === p &&
    p === scrollY / H &&
    now - startTime > 1600 &&
    Math.abs(mode - scan) < 0.001 &&
    Math.abs(hover - over) < 0.001 &&
    now - lastTouch > 1800 &&
    (reduce || (p >= 2.55 && p < 4.86) || p >= 7.65)
  )
    return;
  const dt = Math.min(75, now - last);
  last = now;
  const a = 1 - Math.exp(-dt / 79),
    dest = scrollY / H;
  p = reduce || Math.abs(p - dest) < 0.00025 ? dest : mix(p, dest, a);
  px = mix(px, mx, a);
  py = mix(py, my, a);
  hover = mix(hover, +over, a);
  mode = mix(mode, +scan, a);
  power = mix(power, now - lastTouch < 1250 ? 1 : 0, a * 0.75);
  const fade = smooth(0.19, 0.79, p),
    end = smooth(7.08, 7.65, p),
    paper = p > 0.48 && p < 4.97;
  root.classList.toggle("paper", paper);
  root.classList.toggle("in-flight", p > 4.96 && p < 7.46);
  root.style.setProperty(
    "--accent",
    paper ? "#1348ef" : p > 7.33 ? "#ff6945" : "#51e4fa",
  );
  const bg = Math.round(5 + fade * 228);
  stage.style.backgroundColor =
    p > 5.1
      ? "#030910"
      : "rgb(" +
        bg +
        "," +
        (bg + 2 - 2 * fade) +
        "," +
        (bg + 5 - 11 * fade) +
        ")";
  prog.style.transform = "scaleX(" + clamp(p / 7.65) + ")";
  scene(el.intro, p < 0.61, p < 0.33);
  scene(boot, p > 0.62 && p < 2.4, false);
  scene(el.projects, p > 2.13 && p < 4.92, p > 2.32 && p < 4.79);
  scene(el.profile, p > 4.94 && p < 7.34, p > 5.07 && p < 7.29);
  scene(el.finale, p > 7.21, p > 7.36);
  if (p < 0.62) {
    el.intro.style.opacity = 1 - smooth(0, 0.45, p);
    el.intro.style.transform = reduce
      ? "none"
      : "scale(" + (1 + p * 0.38) + ") translateY(" + -p * 14 + "%)";
  }
  if (p > 0.59 && p < 2.45) {
    boot.style.opacity = smooth(0.61, 0.95, p) * (1 - smooth(2.05, 2.4, p));
    el.angle.textContent =
      Math.round(98 * (reduce ? 1 : smooth(1.02, 2.14, p))) + "°";
  }
  if (p > 2.12 && p < 4.97) {
    const n = Math.min(2, Math.max(0, Math.round(p - 2.55)));
    if (n !== active) projectIndex(n);
    el.projects.style.opacity =
      smooth(2.13, 2.52, p) * (1 - smooth(4.65, 4.88, p));
  }
  if (p > 4.94 && p < 7.34) {
    const split = smooth(5.94, 6.36, p);
    el.profile.style.opacity = smooth(4.94, 5.095, p) * (1 - smooth(6.97, 7.34, p));
    el.profile.style.background =
      "linear-gradient(" +
      (split < 0.5 ? 90 : 270) +
      "deg,#020710eb,transparent 87%)";
    first.style.opacity = 1 - smooth(0, 0.49, split);
    first.inert = split > 0.3;
    second.style.opacity = smooth(0.51, 1, split);
    first.style.translate = reduce
      ? "none"
      : -split * 18 + "% " + (5.41 - p) * 8 + "%";
    second.style.translate = reduce
      ? "none"
      : (1 - split) * 20 + "% " + (6.73 - p) * 8 + "%";
  }
  el.night.style.opacity = end;
  if (p > 7) {
    el.night.style.transform = reduce
      ? "none"
      : "scale(" +
        (1.08 + (1 - end) * 0.71) +
        ") translate(" +
        -px * 2.8 +
        "%," +
        py * 2.8 +
        "%)";
    el.finale.style.opacity = smooth(7.21, 7.59, p);
    el.finale.style.translate = reduce ? "none" : "0 " + (1 - end) * 20 + "%";
  }
  const arrival = smooth(0, 1310, now - startTime);
  if (
    graphics &&
    ((!reduce && (p < 2.55 || (p >= 4.86 && p < 7.65))) ||
      lastDraw !== p ||
      Math.abs(mode - scan) > 0.001 ||
      Math.abs(hover - over) > 0.001 ||
      now - startTime < 1450)
  ) {
    graphics.render({
      p,
      px,
      py,
      power,
      scan: mode,
      time: now / 1000,
      arrival,
      reduce,
      hover,
    });
    lastDraw = p;
  }
  fallback();
  ribbon(now, dt);
}
addEventListener("resize", () => {
  resize();
  lastDraw = -1;
});
function noGL() {
  root.classList.add("no3d");
  graphics = null;
  el.view.style.display = "none";
}
el.view.addEventListener("webglcontextlost", noGL);
async function launch() {
  const relay = new Image();
  relay.src = "relay.jpg";
  await Promise.allSettled([
    document.fonts.load("600 50px Manrope"),
    img.decode(),
    relay.decode(),
  ]);
  posters = projects.map((_, i) => cover(i, relay));
  try {
    graphics = createGraphics(el.view, img, posters);
    resize();
  } catch (e) {
    console.warn("Using the lightweight portfolio.", e);
    noGL();
  }
  startTime = performance.now();
  requestAnimationFrame(tick);
}
launch();
