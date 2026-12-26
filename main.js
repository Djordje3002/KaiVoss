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
// The laptop gets a longer track. Keep the other chapters at their original beats.
const orbitLength = 2.25;
const finaleBeat = 7.65 + orbitLength;
const laptopLength = 2.52;
const extra = laptopLength - 1.6;
const storyAt = (y) => y - extra * range(0.95, 0.95 + laptopLength, y);
const scrollAt = (beat) => beat + extra * range(0.95, 2.55, beat);
function laptopPose(beat, reduced) {
  if (reduced) return { open: 1, zoom: 1 };
  return { open: smooth(1, 1.97, beat), zoom: smooth(2.025, 2.55, beat) };
}
// Short ramps leave most of the automatic shot at constant speed.
function travel(t, ramp = 0.14) {
  if (t > 0.5) return 1 - travel(1 - t, ramp);
  return (t < ramp ? (t * t) / (2 * ramp) : t - ramp / 2) / (1 - ramp);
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
  ].map((s) => [s === "output" ? s : s.slice(1), $(s)]),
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
  root.style.setProperty("--orbit", orbitLength * H + "px");
  root.style.setProperty("--laptop", laptopLength * H + "px");
  graphics?.resize(W, H, phone);
  trail.width = W;
  trail.height = H;
  path.length = 0;
}
resize();
let p = storyAt(scrollY / H),
  follow = p,
  ride = null;
const states = new WeakMap();
const scene = (node, on, enabled = on) => {
  const state = on ? (enabled ? 2 : 1) : 0;
  if (states.get(node) === state) return;
  states.set(node, state);
  node.classList.toggle("active", on);
  node.classList.toggle("interact", enabled);
  node.style.visibility = on ? "visible" : "hidden";
  node.inert = !enabled;
};
function cancelRide() {
  ride = null;
  follow = p;
}
for (const name of ["wheel", "touchstart", "pointerdown"]) {
  addEventListener(name, () => { if (ride) cancelRide(); }, { passive: true });
}
addEventListener("keydown", (e) => {
  const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Escape", "Tab"];
  if (ride && keys.includes(e.key)) cancelRide();
});
function jump(dest, replay = false) {
  const to = scrollAt(dest);
  const from = replay && p > 0.95 ? 0.95 : scrollAt(p);
  const distance = Math.abs(to - from);
  if (reduce || distance < 0.002) {
    cancelRide();
    window.scrollTo({ top: to * H, behavior: "instant" });
    return;
  }
  const tour = dest === 2.55 && from < scrollAt(2.1);
  const duration = tour
    ? Math.max(1250, distance * 1250)
    : Math.min(1850, 580 + distance * 360);
  ride = { from, to, tour, duration, started: performance.now() };
}
// Snap subpixel anchor rounding so the gallery always lands on the shared plane.
function readScroll() {
  const value = storyAt(scrollY / H);
  if (Math.abs(value - 2.55) < 0.75 / H) return 2.55;
  return Math.abs(value - finaleBeat) < 1 / H ? finaleBeat : value;
}
function advance(now, dt) {
  if (ride) {
    const { from, to, started, duration, tour } = ride;
    const u = clamp((now - started) / duration);
    const y = mix(from, to, tour ? travel(u) : smooth(0, 1, u));
    window.scrollTo({ top: y * H, behavior: "instant" });
    if (u >= 1) ride = null;
    follow = storyAt(y);
    return follow;
  }
  const target = readScroll();
  if (reduce || (Math.abs(p - target) < 0.00025 && Math.abs(follow - target) < 0.00025)) {
    follow = target;
    return target;
  }
  // Analytic two-stage filter to soften wheel steps at any refresh rate.
  // Drop stored momentum on a direction change so the lid follows reversals.
  follow = Math.max(Math.min(p, target), Math.min(Math.max(p, target), follow));
  const tau = p > 0.52 && p < 2.57 ? 88 : 55;
  const decay = Math.exp(-dt / tau);
  const next = target + (p - target + ((follow - target) * dt) / tau) * decay;
  follow = mix(target, follow, decay);

  // Keep the opening legible on a hard wheel step or trackpad flick. Pass
  // long jumps across the whole site straight through the ordinary filter.
  if (p > 0.72 && p < 2.78 && target > 0.1 && target < 3.45) {
    const speed = mix(1.65, 0.99, smooth(1.72, 2.05, p));
    const step = (speed * dt) / 1000;
    if (Math.abs(next - p) > step) {
      const limited = p + Math.sign(next - p) * step;
      follow = limited + Math.sign(next - p) * speed * (tau / 1000);
      return limited;
    }
  }
  return next;
}
function navigate(name) {
  const positions = {
    home: 0,
    laptop: 2.55,
    work: 2.55,
    orbit: 5.26,
    about: 5.37 + orbitLength,
    contact: finaleBeat,
  };
  if (name in positions) {
    jump(positions[name], name === "laptop");
    history.replaceState(null, "", "#" + (name === "laptop" ? "work" : name));
  }
}
function dialogOpen(d) {
  cancelRide();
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
let redraw = true;
function motion(v) {
  cancelRide();
  redraw = true;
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
  if (!reduce) pulse(0, phone ? 0.25 : 0.06);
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
  const address = $("#copy").textContent.trim();
  try {
    await navigator.clipboard.writeText(address);
    el.output.value = "Copied · Fictional address";
  } catch {
    el.output.value = `Demo address · ${address}`;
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
  else if (!paused && p > 2.48 && p < 4.83) next(dir);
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
let wakeX = 0, wakeY = 0, press = 0, held = false;
let pulseX = 0, pulseY = 0, pulseTime = -1e4;
const pulse = (x, y) => {
  pulseX = x;
  pulseY = y;
  pulseTime = performance.now();
};
function pointer(e) {
  if (paused || reduce || !e.isPrimary) return;
  const now = performance.now();
  mx = (e.clientX / W) * 2 - 1;
  my = 1 - (e.clientY / H) * 2;
  if (now - lastTouch > 1650 || (e.type === "pointerdown" && e.pointerType === "touch")) {
    px = wakeX = mx;
    py = wakeY = my;
    path.length = 0;
  }
  lastTouch = now;
}
addEventListener("pointermove", pointer, { passive: true });
addEventListener("pointerdown", (e) => {
  pointer(e);
  if (paused || reduce || !e.isPrimary || e.button !== 0 || p > 0.35 ||
      e.target.closest?.("button,a,dialog")) return;
  held = true;
  pulse(mx, my);
}, { passive: true });
for (const name of ["pointerup", "pointercancel", "blur"])
  addEventListener(name, () => { held = false; });

// Draw a tapered bundle around the recent pointer path. Keep the width
// proportional to velocity in pixels per second, independent of refresh rate.
let ink = false;
function ribbon(t) {
  if (ink) ctx.clearRect(0, 0, W, H);
  ink = false;
  if (reduce || paused || (p > 0.45 && p < 7.17 + orbitLength)) {
    path.length = 0;
    return;
  }
  const hot = p > 6;
  const lifetime = hot ? 510 : 680;
  const size = phone ? Math.min(H * 0.81, W * 1.35) : Math.min(H * 0.94, W * 0.69);
  const x = ((px + 1) * W) / 2, y = ((1 - py) * H) / 2;
  ctx.globalCompositeOperation = "lighter";
  if (t - lastTouch < 275 && (!path.length || t - path[0].t >= 7))
    path.unshift({ x, y, t });
  while (path.length && t - path.at(-1).t > lifetime) path.pop();

  // Short, offset arcs pick up the two colours in the cloud, including
  // where the pointer has pulled the points beyond the original silhouette.
  const orbit = power * (1 - smooth(0.14, 0.4, p)) *
    (1 - smooth(0.25, 0.48, Math.abs(x - W / 2) / size));
  if (orbit > 0.02) {
    ink = true;
    const vx = (px - wakeX) * W / 2, vy = (wakeY - py) * H / 2;
    const radius = size * (0.073 - press * 0.021);
    const stretch = Math.min(radius, Math.hypot(vx, vy) * 0.32);
    ctx.save();
    ctx.translate(x - vx * 0.16, y - vy * 0.16);
    ctx.rotate(Math.atan2(vy, vx));
    ctx.globalAlpha = orbit * (0.4 + 0.6 * Math.max(press, stretch / radius));
    for (let i = 0; i < 9; i++) {
      const phase = t * 0.002 + i * 2.4;
      const k = 0.83 + 0.04 * i;
      ctx.beginPath();
      ctx.ellipse(0, 0, (radius + stretch) * k, radius * k, 0, phase, phase + 1.9);
      ctx.strokeStyle = i % 4 ? "rgba(111,225,255,.56)" : "rgba(255,181,100,.55)";
      ctx.lineWidth = i === 5 ? 1.7 : 0.75;
      ctx.stroke();
    }
    ctx.restore();
  }
  const age = (t - pulseTime) / 1000;
  if (!hot && age >= 0 && age < 1.1) {
    ink = true;
    ctx.beginPath();
    ctx.arc((pulseX + 1) * W / 2, (1 - pulseY) * H / 2, size * age * 0.63, 0, 2 * Math.PI);
    ctx.strokeStyle = "rgba(95,229,255," + 0.45 * (1 - smooth(0, 1.1, age)) + ")";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  if (path.length < 3) return;
  let length = 0;
  for (let j = 0; j < path.length; j++) {
    const a = path[j], b = path[Math.max(0, j - 2)], c = path[Math.min(path.length - 1, j + 2)];
    const dx = b.x - c.x, dy = b.y - c.y;
    const d = Math.hypot(dx, dy);
    length += d;
    a.f = (t - a.t) / lifetime;
    const speed = d / Math.max(1, b.t - c.t);
    const width = Math.min(50, size * 0.065) * Math.sin(a.f * Math.PI) *
      smooth(0, 0.84, speed) / Math.max(d, 0.01);
    a.nx = -dy * width;
    a.ny = dx * width;
  }
  if (length < 4) return;
  ink = true;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = (1 - smooth(0, 0.9, path[0].f)) * smooth(4, 135, length);
  for (let strand = 0; strand < 19; strand++) {
    const k = strand / 18;
    ctx.beginPath();
    let lastX, lastY;
    for (const a of path) {
      const twist = Math.sin(k * 6.28 + a.f * 8.3 - t * 0.003) * (0.48 + k * 0.61);
      const x = a.x + a.nx * twist;
      const y = a.y + a.ny * twist;
      if (lastX === undefined) ctx.moveTo(x, y);
      else ctx.quadraticCurveTo(lastX, lastY, (lastX + x) / 2, (lastY + y) / 2);
      lastX = x;
      lastY = y;
    }
    ctx.strokeStyle = hot
      ? "rgba(255," + Math.round(35 + 90 * k) + ",12,.31)"
      : strand % 6 === 2 ? "rgba(255,165,81,.46)"
      : "rgba(48," + Math.round(110 + 135 * k) + ",255,.37)";
    ctx.lineWidth = strand % 6 === 0 ? 1.6 : 0.8;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function fallback() {
  if (graphics) return;
  img.style.opacity = 1 - smooth(0.09, 0.8, p);
  img.style.filter = scan ? "grayscale(1) contrast(1.8)" : "none";
  el.device.style.opacity = smooth(0.4, 0.93, p) * (1 - smooth(4.69, 4.98, p));
  if (!posters.length || p < 0.36 || p > 4.98) return;
  const { open, zoom } = laptopPose(p, reduce);
  const angle = 128 * (1 - open);
  el.device.style.transform =
    "translate(-50%,-50%) scale(" + mix(0.76, 1, zoom) + ") rotateX(" + angle * 0.48 + "deg)";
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
  lastDraw = -1,
  lastSim = 0;
const orbit = $(".orbits");
const orbitTitle = $(".orbit-title");
const orbitNote = $(".orbit-note");
const nextOrbit = $(".orbit-next");
const movements = [
  ["Relay", "Follow a packet around the loop."],
  ["Phase", "Watch three waves fall out of step."],
  ["Kepler", "Pass through the orbital planes."],
];
let movement = -1;
nextOrbit.onclick = () => jump([6.03,6.65,7.62][movement]);
function updateOrbit(beat) {
  const u = range(4.86, 4.86 + orbitLength, beat);
  const visible = u > 0 && u < 1;
  scene(orbit, visible, u > .055 && u < .945);
  if(!visible) return;
  orbit.style.opacity = smooth(0,.105,u)*(1-smooth(.89,1,u));
  const part = u < .335 ? 0 : u < .664 ? 1 : 2;
  if(movement !== part) {
    movement = part;
    orbitTitle.textContent = movements[part][0];
    orbitNote.textContent = movements[part][1];
    nextOrbit.textContent = part === 2 ? "Continue ↓" : "Next orbit ↓";
    $(".orbit-count").textContent = "0" + (part+1) + " / 03";
    if(!reduce) orbitTitle.animate([{opacity:0,translate:"0 12px"},{opacity:1,translate:"0 0"}],
        {duration:400,easing:"ease-out"});
  }
}
function updateScene(beat) {
  updateOrbit(beat);
  // Pause the original scene timeline while the orbits are in view.
  const p = beat - orbitLength * range(4.86,4.86+orbitLength,beat);
  const inOrbit = beat >= 4.86 && beat < 4.86 + orbitLength;
  const fade = smooth(0.19, 0.79, p),
    end = smooth(7.08, 7.65, p),
    paper = p > 0.48 && p < 4.82 && !inOrbit;
  root.classList.toggle("paper", paper);
  root.classList.toggle("in-flight", p > 4.96 && p < 7.46);
  root.style.setProperty(
    "--accent",
    paper ? "#1348ef" : p > 7.33 ? "#ff6945" : "#51e4fa",
  );
  const bg = Math.round(5 + fade * 228 * (1 - smooth(4.72,4.92,beat)));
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
  prog.style.transform = "scaleX(" + clamp(beat / finaleBeat) + ")";
  scene(el.intro, p < 0.61, p < 0.33);
  scene(boot, p > 0.62 && p < 2.3, false);
  scene(el.projects, p > 2.26 && p < 4.86 && !inOrbit, p > 2.46 && p < 4.79);
  scene(el.profile, p > 4.94 && p < 7.34, p > 5.07 && p < 7.29);
  scene(el.finale, p > 7.21, p > 7.36);
  if (p < 0.62) {
    el.intro.style.opacity = 1 - smooth(0, 0.45, p);
    el.intro.style.transform = reduce
      ? "none"
      : "scale(" + (1 + p * 0.38) + ") translateY(" + -p * 14 + "%)";
  }
  if (p > 0.59 && p < 2.45) {
    boot.style.opacity = smooth(0.61, 0.95, p) * (1 - smooth(2.05, 2.29, p));
    const angle = Math.round(98 * laptopPose(p, reduce).open) + "°";
    if (el.angle.textContent !== angle) el.angle.textContent = angle;
  }
  if (p > 2.12 && p < 4.97) {
    const n = Math.min(2, Math.max(0, Math.round(p - 2.55)));
    if (n !== active) projectIndex(n);
    el.projects.style.opacity =
      smooth(2.26, 2.54, p) * (1 - smooth(4.65, 4.84, p));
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
}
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
  const dt = Math.max(0, Math.min(48, now - last));
  last = now;
  if (
    !ride && !redraw &&
    lastDraw === p &&
    p === readScroll() &&
    now - startTime > 1700 &&
    Math.abs(mode - scan) < 0.001 &&
    Math.abs(hover - +(over && p >= 2.55 && !reduce)) < 0.001 &&
    now - lastTouch > 1800 &&
    (reduce || (p >= 2.55 && p < 4.86) || p >= finaleBeat)
  ) return;

  p = advance(now, dt);
  const tracking = held || now - lastTouch < 1250;
  const a = 1 - Math.exp(-dt / (tracking ? 54 : 235));
  const lag = 1 - Math.exp(-dt / 132);
  px = mix(px, tracking ? mx : 0, a);
  py = mix(py, tracking ? my : 0, a);
  wakeX = mix(wakeX, px, lag);
  wakeY = mix(wakeY, py, lag);
  const dx = px - wakeX, dy = py - wakeY;
  const span = Math.hypot(dx * W, dy * H);
  const limit = Math.min(W, H) * 0.53;
  if (span > limit) {
    wakeX = px - (dx * limit) / span;
    wakeY = py - (dy * limit) / span;
  }
  const ease = 1 - Math.exp(-dt / 110);
  press = mix(press, +held, ease);
  hover = mix(hover, +(over && p >= 2.55 && !reduce), ease);
  mode = mix(mode, +scan, ease);
  power = mix(power, +tracking, ease);
  if (lastDraw !== p || redraw || p > 7 + orbitLength) updateScene(p);
  const arrival = smooth(0, 1580, now - startTime);
  if (
    graphics &&
    ((!reduce && (p < 2.55 || (p >= 4.86 && p < finaleBeat))) ||
      redraw || lastDraw !== p ||
      Math.abs(mode - scan) > 0.001 ||
      Math.abs(hover - +(over && p >= 2.55 && !reduce)) > 0.001 ||
      now - startTime < 1610)
  ) {
    graphics.render({
      p,
      px,
      py,
      power,
      wakeX,
      wakeY,
      press,
      pulseX,
      pulseY,
      age: Math.max(0, (now - pulseTime) / 1000),
      scan: mode,
      time: now / 1000,
      arrival,
      reduce,
      hover,
    });
  }
  lastDraw = p;
  redraw = false;
  fallback();
  ribbon(now);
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
