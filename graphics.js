/* The covers are also the laptop wallpaper and exhibition panels. */
const projects = [
  {
    title: "Relay",
    tag: "Network observability",
    year: "2026",
    copy: "A trace viewer for operators on call. Relay aligns response times across regions so a team can spot the first slow hop. I wrote the stream processor in Go and the timeline in WebGL.",
    action: ["Simulate a spike", "Restore network"],
    color: "#1437ee",
  },
  {
    title: "Phase",
    tag: "Signal processing",
    year: "2025",
    copy: "A live spectrum display for a small radio station. Phase makes interference visible before it reaches the broadcast. I paired a Rust audio engine with a browser-based scope.",
    action: ["Double frequency", "Reset frequency"],
    color: "#ff5b22",
  },
  {
    title: "Kepler",
    tag: "Orbital telemetry",
    year: "2024",
    copy: "A visual scheduler for ground stations. Kepler predicts when a receiver can make contact with a satellite. I built the pass calculator in Python and mapped the tracks in Three.js.",
    action: ["Speed up orbit", "Reset orbit"],
    color: "#15241f",
  },
];
function surface(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function label(c, txt, x, y, size, font = "monospace", weight = 400) {
  c.font = weight + " " + size + "px " + font;
  c.fillText(txt, x, y);
}
function monitor(c, i, t, alt) {
  c.save();
  c.fillStyle = ["#0a1133", "#251010", "#051712"][i];
  c.fillRect(0, 0, 1440, 900);
  c.lineWidth = 1;
  c.strokeStyle = "#ffffff24";
  c.beginPath();
  for (let x = 60; x < 1440; x += 55) {
    c.moveTo(x, 150);
    c.lineTo(x, 750);
  }
  for (let y = 150; y <= 750; y += 50) {
    c.moveTo(60, y);
    c.lineTo(1380, y);
  }
  c.stroke();
  c.fillStyle = "white";
  label(
    c,
    projects[i].title.toUpperCase() +
      "  /  " +
      ["ROUND TRIP", "WAVEFORM", "ORBITAL PATH"][i],
    60,
    92,
    30,
  );
  label(c, "SIMULATION    /    0" + (i + 1), 1020, 92, 26);
  c.strokeStyle = ["#5fcaff", "#ff7947", "#64ffc9"][i];
  if (i < 2) {
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.lineWidth = 4 - k;
      c.globalAlpha = 1 - k * 0.27;
      for (let x = 60; x <= 1380; x += 2) {
        let a = x * 0.025 + t * 2 + k;
        let v = i
          ? Math.sin(a * (alt ? 2 : 1)) * Math.cos(a * 0.17) * 228
          : 48 * Math.sin(a) +
            30 * Math.cos(2.33 * a) +
            9 * Math.cos(9.7 * a) -
            (alt ? 320 : 70) * Math.exp(-(((x - 761 - k * 22) / 88) ** 2));
        c.lineTo(x, (i ? 450 : 555) + v);
      }
      c.stroke();
    }
  } else {
    c.translate(720, 450);
    c.rotate(-0.46);
    c.lineWidth = 3;
    for (let j = 0; j < 12; j++) {
      c.beginPath();
      c.ellipse(
        0,
        0,
        190,
        Math.abs(190 * Math.cos(j * 0.27 + t * 0.15)),
        0,
        0,
        7,
      );
      c.stroke();
    }
    for (let j = 1; j <= 3; j++) {
      c.beginPath();
      c.ellipse(0, 0, 220 + j * 108, 166 + j * 16, 0.22, 0, 7);
      c.stroke();
      let a = t * (alt ? 4 : 1) * 0.6 + j * 2;
      c.save();
      c.rotate(0.22);
      c.beginPath();
      c.arc(
        Math.cos(a) * (220 + j * 108),
        Math.sin(a) * (166 + j * 16),
        12,
        0,
        7,
      );
      c.fill();
      c.restore();
    }
  }
  c.restore();
  c.fillStyle = "white";
  label(
    c,
    [
      alt ? "LATENCY   364 ms" : "LATENCY   34 ms",
      alt ? "880 Hz" : "440 Hz",
      alt ? "PLAYBACK   4×" : "PLAYBACK   1×",
    ][i],
    60,
    837,
    35,
  );
  label(c, "KV  /  LAB", 1190, 837, 27);
}
function cover(i, image) {
  const el = surface(1440, 900),
    c = el.getContext("2d");
  c.fillStyle = projects[i].color;
  c.fillRect(0, 0, 1440, 900);
  if (i === 0 && image?.naturalWidth) c.drawImage(image, 0, 0, 1440, 900);
  if (i === 1) {
    c.translate(998, 464);
    c.rotate(-0.5);
    c.fillStyle = "#171414";
    for (let j = -110; j <= 110; j++) {
      let h =
        320 *
        (0.53 + 0.46 * Math.cos(j * 0.065)) *
        Math.sqrt(1 - (j / 116) ** 2);
      c.fillRect(j * 6, -h + 50 * Math.sin(j * 0.06), 4, h * 2);
    }
    c.resetTransform();
  }
  if (i === 2) {
    let g = c.createRadialGradient(1100, 190, 2, 1050, 520, 738);
    g.addColorStop(0, "#cbffe7");
    g.addColorStop(0.58, "#4d7769");
    g.addColorStop(1, "#0a201d");
    c.fillStyle = g;
    c.fillRect(0, 0, 1440, 900);
    c.translate(1000, 492);
    c.rotate(-0.53);
    let ball = c.createRadialGradient(-90, -272, 9, 32, -96, 400);
    ball.addColorStop(0, "white");
    ball.addColorStop(0.23, "#acdcbe");
    ball.addColorStop(0.58, "#1c3a34");
    ball.addColorStop(1, "#030e15");
    c.fillStyle = ball;
    c.beginPath();
    c.arc(0, 0, 308, 0, 7);
    c.fill();
    c.strokeStyle = "#dcfff5";
    c.lineWidth = 1.5;
    for (let a = 0; a < 90; a++) {
      c.beginPath();
      c.ellipse(0, 0, 347 + a * 2.6, 72 + a * 0.65, 0, -0.57, 3.68);
      c.stroke();
    }
    c.resetTransform();
  }
  c.fillStyle = i === 1 ? "#181211" : "white";
  c.letterSpacing = "-13px";
  label(c, projects[i].title, 58, 232, 194, "Manrope,Arial", 600);
  c.letterSpacing = "0px";
  label(c, "(0" + (i + 1) + ")     " + projects[i].year, 1200, 81, 25);
  label(c, projects[i].tag.toUpperCase(), 72, 789, 27);
  label(c, "KV  /  SYSTEMS", 72, 831, 23);
  return el;
}
function createGraphics(view, photo, posters) {
  const T = THREE,
    renderer = new T.WebGLRenderer({
      canvas: view,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  renderer.setClearColor(0, 0);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 6000);
  camera.position.z = 3000;
  const { sin, cos, PI, min, max, abs } = Math;
  let w, h, dpr, small;
  function resize(W, H, mobile) {
    w = W;
    h = H;
    small = mobile;
    dpr = min(devicePixelRatio, 1.7, Math.sqrt(3700000 / (w * h)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    Object.assign(camera, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    });
    camera.updateProjectionMatrix();
  }
  const group = (parent) => {
    const g = new T.Group();
    parent.add(g);
    return g;
  };
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(geo, mat);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  const lit = (color, metalness = 0.3, roughness = 0.5) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const flat = (color) => new T.MeshBasicMaterial({ color });
  function mapped(canvas) {
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = min(4, renderer.capabilities.getMaxAnisotropy());
    return new T.MeshBasicMaterial({ map });
  }
  const face = group(scene),
    desk = group(scene),
    pages = group(scene);
  // A depth relief sampled from highlights. Each point is independent in the vertex pass.
  const src = surface(462, 578),
    ctx = src.getContext("2d");
  ctx.drawImage(photo, 0, 0, 462, 578);
  const data = ctx.getImageData(0, 0, 462, 578).data,
    xyz = [],
    tint = [];
  for (let y = 0; y < 578; y++)
    for (let x = 0; x < 462; x++) {
      const j = 4 * (y * 462 + x),
        v = (data[j] * 0.29 + data[j + 1] * 0.51 + data[j + 2] * 0.2) / 255;
      if (v < 0.026) continue;
      const u = (x - 231) / 578,
        a = 0.5 - y / 578;
      xyz.push(
        u,
        a,
        0.08 * v + 0.13 * Math.exp(-15 * (u * u + (a - 0.1) ** 2)),
      );
      tint.push(v, data[j + 2] / 255, Math.random());
    }
  function geometry(verts) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    return g;
  }
  const geo = geometry(xyz);
  geo.setAttribute("tint", new T.Float32BufferAttribute(tint, 3));
  const uni = {
    time: { value: 0 },
    amount: { value: 0 },
    arrival: { value: 0 },
    size: { value: 1 },
    cursor: { value: new T.Vector2() },
    wake: { value: new T.Vector2() },
    origin: { value: new T.Vector2() },
    age: { value: 2 },
    focus: { value: 0 },
    press: { value: 0 },
    vanish: { value: 1 },
    mode: { value: 0 },
    turn: { value: new T.Vector2() },
    gridScale: { value: 1 }
  };
  // Screen-space distance to a moving segment. Sample the same pressure wave on
  // the grid and on the points, so both surfaces respond to a single gesture.
  const field = `
    uniform vec2 cursor, wake, origin;
    uniform float focus, press, age, time, amount, mode;
    float bell(float x) { return exp(-x*x); }
    float ripple(vec2 xy) {
      float d = length(xy-origin);
      return bell((d-age*.63)*24.) * (1.-smoothstep(.24,1.34,age));
    }
    vec2 closest(vec2 xy){
      vec2 v = cursor - wake;
      return wake + v*clamp(dot(xy-wake,v)/(.00001+dot(v,v)),0.,1.);
    }
  `;
  const cloud = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: uni,
      transparent: true,
      depthWrite: false,
      vertexShader: field + `
        attribute vec3 tint;
        varying vec3 col;
        uniform float size, arrival;
        uniform vec2 turn;
        void main(){
          vec3 p = position;
          float q = tint.z;
          float column = fract(sin(floor((p.x+.5)*104.)*32.471)*146.271);
          float forming = 1.-smoothstep(.21*column,.72+.27*column,arrival);
          float scatter = smoothstep(0.,1.,amount*(.62+q*.94));
          float band = bell((fract(time*.125)*1.5-.75-p.y)*38.);
          p.xy += turn * (p.z-.076) * vec2(.39,.28);
          p.x += .0025*cos(time*1.2+p.y*8.);
          vec2 ray = p.xy-cursor;
          float r = length(ray);
          float wave = ripple(p.xy);
          vec2 motion = cursor-wake;
          float speed = smoothstep(.002,.19,length(motion));
          float influence = bell(r*7.6)*focus;
          float ring = bell((r-.072)*36.)*focus;
          float drag = bell(length(p.xy-closest(p.xy))*12.)*speed*focus;
          float edge = max(ring,drag);
          float fiber = smoothstep(.2,.96,q);
          vec2 tangent = vec2(-ray.y,ray.x);
          // Shear the cheek into fine filaments, lifting a smaller set of
          // brighter points into the wake before they return to their samples.
          p.xy += influence*(tangent*(.47+.78*fiber+press) + ray*(.19+.48*fiber-press*.95));
          p.xy += motion*drag*(.12+.64*fiber) + .018*wave*(p.xy-origin)/(.018+length(p.xy-origin));
          p.xy += edge*fiber*.008*vec2(sin(134.*position.y+time*4.), cos(93.*position.x+time*3.));
          p.z += (edge+wave)*fiber*.17;
          p.xy += scatter*vec2((q-.5)*2.2+sin(83.*q+p.y*10.+time)*.16,(fract(120.*q)-.5)*1.2);
          p.y += forming*(.18+.65*column+q*.14);
          p.x += forming*(q-.5)*.13 + mode*.005*sin(120.*p.y+time);
          float L = pow(tint.x,.8);
          vec3 ice = vec3(.04,.62,1.);
          col = vec3(L*.87,L*1.03,.8*L+.34*tint.y);
          col *= .955 + .045*cos(3.14159*floor((position.x+.5)*289.));
          col += vec3(0.,.53,.69)*(max(0.,tint.y-tint.x)*.85+band*.29+scatter*.58);
          col = mix(col,vec3(.1,.9,1.)*(ceil(tint.x*5.)*.24+band),mode);
          vec3 spark = q>.87 ? vec3(1.,.61,.28) : mix(ice,vec3(.64,1.,1.),fiber);
          col += spark*(edge*(.23+fiber*.82)+wave*(.36+.6*fiber)+forming*.3);
          col += ice*influence*.13;
          col *= 1.-smoothstep(.22,.51,-position.y)*.78;
          gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize = max(1.,size*(1.045+q*.07-mode*.38+(edge+wave)*fiber*.85));
        }`,
      fragmentShader: `
        uniform float vanish;
        varying vec3 col;
        void main(){
          vec2 a = abs(gl_PointCoord-.5);
          float line = smoothstep(.37,.51,max(a.x,a.y));
          gl_FragColor = vec4(col*(1.-line*.34),vanish);
        }`,
    }),
  );
  cloud.frustumCulled = false;
  cloud.renderOrder = 2;
  face.add(cloud);
  const grid = [];
  for (let k = -22; k <= 22; k++)
    for (let j = -50; j < 50; j++) {
      for (let s = 0; s < 2; s++) grid.push(k / 11, (j + s) * 0.04, -0.25);
      for (let s = 0; s < 2; s++) grid.push((j + s) * 0.04, k / 11, -0.25);
    }
  const wires = new T.LineSegments(
    geometry(grid),
    new T.ShaderMaterial({
      uniforms: uni,
      transparent: true,
      depthWrite: false,
      vertexShader: field + `
        uniform float gridScale;
        varying float lum;
        void main(){
          vec3 p=position;
          float r=length(p.xy);
          p.xy*=1.-.63*exp(-r*r*5.);
          vec2 xy = p.xy*gridScale;
          vec2 d = xy-closest(xy);
          float wave = ripple(xy);
          float lens = exp(-dot(d,d)*14.)*focus;
          p.xy += (d*(.55-press*.89)+vec2(-d.y,d.x)*.22)*lens/gridScale;
          p.xy += .027*wave*(xy-origin)/(.015+length(xy-origin));
          p.x+=sin(p.y*8.+time*.55)*.012;
          p.xy*=1.+amount*amount*1.8;
          lum=(.27+mode*.37+.45*lens+.54*wave)*(1.-smoothstep(.25,1.1,r));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader: `uniform float vanish; varying float lum;void main(){gl_FragColor=vec4(.44,.77,.91,lum*vanish);}`,
    }),
  );
  wires.frustumCulled = false;
  face.add(wires);
  // The hinge runs along the rear of the deck. All dimensions are relative to the 4-unit chassis.
  scene.add(new T.HemisphereLight(0xffffff, 0x8093ad, 2.15));
  function sun(x, y, z, color, power) {
    let l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  sun(-2, 4, 1, 0xffffff, 3.1);
  sun(4, 0.8, -3, 0xb4e7ff, 4);
  sun(2, 1, 5, 0xffffff, 1.1);
  function plate(parent, width, height, thick, r, mat, x, y, z) {
    const path = new T.Shape(),
      a = width / 2 - r,
      b = height / 2 - r;
    path.moveTo(-a, -height / 2);
    path.lineTo(a, -height / 2);
    path.absarc(a, -b, r, -PI / 2, 0);
    path.absarc(a, b, r, 0, PI / 2);
    path.absarc(-a, b, r, PI / 2, PI);
    path.absarc(-a, -b, r, PI, PI * 1.5);
    const geo = new T.ExtrudeGeometry(path, {
      depth: thick,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.009,
      bevelThickness: 0.008,
      curveSegments: 6,
    });
    geo.translate(0, 0, -thick / 2);
    return mesh(parent, geo, mat, x, y, z);
  }
  const aluminum = lit(0x939aa2, 0.57, 0.32),
    coal = lit(0x13151b, 0.42),
    black = flat(0x07090c);
  const deck = group(desk);
  deck.rotation.x = -PI / 2;
  plate(deck, 4, 2.56, 0.116, 0.145, aluminum, 0, 0, -0.068);
  plate(deck, 3.58, 1.29, 0.008, 0.06, coal, 0, 0.45, 0.001);
  plate(deck, 1.55, 0.86, 0.004, 0.065, lit(0x666e79), 0, -0.72, 0.001);
  plate(deck, 1.527, 0.837, 0.004, 0.058, aluminum, 0, -0.72, 0.006);
  plate(deck, 0.7, 0.052, 0.005, 0.023, lit(0x555963), 0, -1.265, -0.008);
  const keys = surface(1500, 540),
    key = keys.getContext("2d");
  key.fillStyle = "#15171a";
  key.fillRect(0, 0, 1500, 540);
  const rows = [
    "esc 1 2 3 4 5 6 7 8 9 0 - + del",
    "tab Q W E R T Y U I O P [ ] |",
    'caps A S D F G H J K L : " enter',
    "shift Z X C V B N M , . / shift",
    "fn ctrl opt cmd _ cmd opt ← ↑ ↓ →",
  ];
  rows.forEach((line, j) => {
    let x = 12;
    const list = line.split(" "),
      weight = (l) => (l === "_" ? 5 : l.length > 1 ? 1.45 : 1);
    const unit = 1476 / list.reduce((a, l) => a + weight(l), 0);
    for (let l of list) {
      let width = unit * weight(l);
      key.fillStyle = "#08090b";
      key.beginPath();
      key.roundRect(x, 10 + j * 104, width - 6, 99, 12);
      key.fill();
      key.fillStyle = "#242629";
      key.strokeStyle = "#565659";
      key.beginPath();
      key.roundRect(x + 1, 9 + j * 104, width - 9, 91, 11);
      key.fill();
      key.stroke();
      key.fillStyle = "#dce1ea";
      key.textAlign = "center";
      label(
        key,
        l === "_" ? "" : l,
        x + width / 2 - 4,
        64 + j * 104,
        24,
        "Arial",
      );
      x += width;
    }
  });
  mesh(deck, new T.PlaneGeometry(3.55, 1.27), mapped(keys), 0, 0.45, 0.018);
  // A continuous axle joins the lid to the rear lip of the deck.
  const axle = new T.CylinderGeometry(0.053, 0.053, 3.48, 24);
  axle.rotateZ(PI / 2);
  mesh(desk, axle, coal, 0, 0.036, -1.243);
  const hinge = group(desk);
  hinge.position.set(0, 0.074, -1.26);
  plate(hinge, 4, 2.55, 0.062, 0.137, aluminum, 0, 1.275, 0);
  plate(hinge, 3.964, 2.515, 0.009, 0.12, black, 0, 1.275, 0.036);
  const lid = surface(1024, 650),
    paint = lid.getContext("2d");
  let gradient = paint.createLinearGradient(10, 0, 710, 760);
  ["#464e59", "#9099a2", "#b4b8bf", "#8d949b", "#57606a"].forEach((v, i) =>
    gradient.addColorStop(i / 4, v),
  );
  paint.fillStyle = gradient;
  paint.beginPath();
  paint.roundRect(0, 0, 1024, 650, 32);
  paint.fill();
  paint.fillStyle = "#202529";
  paint.save();
  paint.translate(579, 360);
  paint.scale(-1.85, -1.85);
  paint.fill(
    new Path2D(
      "M0 2h11v14L25 2h14L21 20l12 13-6 7h-2L11 25v15H0zm33 14L44 4l6 19 9-21h13L55 40H44z",
    ),
  );
  paint.restore();
  const outer = mapped(lid);
  outer.alphaTest = 0.4;
  mesh(
    hinge,
    new T.PlaneGeometry(4, 2.55),
    outer,
    0,
    1.275,
    -0.041,
  ).rotation.y = PI;
  const screen = mapped(posters[0]);
  const display = mesh(hinge, new T.PlaneGeometry(3.84, 2.4), screen, 0, 1.285, 0.051);
  const center = new T.Vector3();
  mesh(hinge, new T.CircleGeometry(0.013, 14), flat(0x354357), 0, 2.515, 0.05);
  const shadow = surface(256, 128),
    pen = shadow.getContext("2d");
  pen.scale(2, 1);
  const shade = pen.createRadialGradient(64, 64, 1, 64, 64, 64);
  shade.addColorStop(0, "#0008");
  shade.addColorStop(1, "#0000");
  pen.fillStyle = shade;
  pen.fillRect(0, 0, 128, 128);
  const sm = mapped(shadow);
  sm.transparent = true;
  const blob = mesh(scene, new T.PlaneGeometry(1, 1), sm, 0, 0, -500);
  const cards = posters.map((p, i) => {
    const m = i === 0 ? screen.clone() : mapped(p);
    m.side = T.DoubleSide;
    const o = mesh(pages, new T.PlaneGeometry(1, 1, 48, 34), m);
    o.frustumCulled = false;
    return o;
  });
  // One point cloud carries the three signals from a braided loop into
  // independent orbits. The last turn stretches the tracks into a tunnel.
  const orbitScene = new T.Scene();
  const track = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 32; j++) {
      for (let k = 0; k < 640; k++) track.push(k / 640, j / 31, i);
    }
  }
  const clock = {
    stage: {value:0}, spin: {value:0}, density: {value:1},
    tilt: {value: new T.Vector2()},
    inkA: {value:new T.Vector3(.07,.65,1.)},
    inkB: {value:new T.Vector3(1.,.28,.08)},
    inkC: {value:new T.Vector3(.36,1.,.89)}
  };
  const paths = new T.Points(geometry(track), new T.ShaderMaterial({
    uniforms:clock, transparent:true, depthWrite:false, depthTest:false,
    blending:T.AdditiveBlending,
    vertexShader:`
      uniform float stage,spin,density;
      uniform vec2 tilt;
      uniform vec3 inkA,inkB,inkC;
      varying vec3 emission;
      mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        float lane=position.z, fiber=position.y, u=position.x;
        float phase=lane*2.0943951;
        float a=u*6.2831853;
        float spread=smoothstep(.15,.54,stage);
        float tunnel=smoothstep(.56,.88,stage);
        float winding=a*3.+phase+spin*1.37+stage*10.+fiber*.88;
        float thread=fiber-.5;
        float radius=.81+.13*cos(winding)+thread*(.11+.11*sin(2.*a+spin));
        vec3 loop=vec3(radius*cos(a),radius*sin(a),.25*sin(winding));
        float ring=.77+.08*lane+.1*thread+.025*sin(4.*a+spin+fiber*3.);
        vec3 orbit=vec3(ring*cos(a),ring*sin(a),thread*.05);
        orbit.yz=rot(1.04+.32*sin(phase+spin))*orbit.yz;
        orbit.xy=rot(phase+spin*.27)*orbit.xy;
        vec3 p=mix(loop,orbit,spread);
        p.xz=rot(.33*sin(spin*.5+stage*7.)+tilt.x*.39)*p.xz;
        p.yz=rot(.2*cos(spin*.7)+tilt.y*.32)*p.yz;
        p.xy=rot(stage*5.3+spin*.17)*p.xy;
        float depth=(fiber+lane)*.333333;
        float rad=.14+pow(depth,1.67)*1.12;
        float helix=a+phase+depth*7.-spin*.36;
        vec3 tunnelPoint=vec3(rad*cos(helix),rad*sin(helix),.2*depth);
        tunnelPoint.xy+=vec2(sin(depth*4.+spin),cos(depth*4.+spin))*.09;
        p=mix(p,tunnelPoint,tunnel);
        p.xy*=3./(3.-p.z);
        p.xy*=1.+smoothstep(.79,1.,stage)*5.6;
        float d=fract(u-spin*.135-stage*1.6-phase/6.2831853+1.);
        float comet=exp(-d*11.);
        float bright=pow(max(0.,cos(a*2.+phase+spin*1.5+depth*2.)),24.);
        vec3 ink=lane<.5?inkA:(lane<1.5?inkB:inkC);
        float cut=1.-smoothstep(.865,1.,stage);
        emission=(ink+vec3(.32*comet))*(.21+comet*.64+.28*bright)*(.74+p.z*.35);
        emission*=mix(1.,.58+.34*sin(helix*3.+spin*2.+depth*8.),tunnel)*cut;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=max(1.,density*(2.1+comet*2.8+bright*1.1+tunnel*1.4));
      }`,
    fragmentShader:`
      varying vec3 emission;
      void main(){
        vec2 c=gl_PointCoord-.5;
        float light=1.-smoothstep(.005,.25,dot(c,c));
        gl_FragColor=vec4(emission,light);
      }`
  }));
  paths.frustumCulled=false;
  orbitScene.add(paths);
  function drawOrbit(v, t, x, y, reduced) {
    clock.stage.value = reduced ? .49 : v;
    clock.spin.value = t * .56;
    clock.tilt.value.set(x,y);
    clock.density.value = dpr * (small ? .72 : 1);
    paths.scale.setScalar(min(h*.37, w*(small?.38:.265)) * (reduced ? 1 : mix(.45,1,smooth(0,.15,v))));
    view.style.opacity=smooth(0,.13,v)*(1-smooth(.91,1,v));
    renderer.render(orbitScene,camera);
  }
  // Repeated rack geometry is batched into two draw calls. The vanishing point is the exit to the alley.
  let hall;
  function corridor() {
    const world = new T.Scene(),
      eye = new T.PerspectiveCamera(65, 1, 0.05, 95);
    world.fog = new T.FogExp2(0x4b91cf, 0.044);
    world.background = new T.Color(0x80c8ff);
    const blocks = [],
      lights = [];
    function cuboid(x, y, z, a, b, c, color, glow = false) {
      (glow ? lights : blocks).push([x, y, z, a, b, c, color]);
    }
    for (let row = 0; row < 25; row++) {
      const z = 4 - row * 3.2;
      for (let side of [-1, 1]) {
        let x = side * 3.4;
        cuboid(x, 0, z, 1.7, 6.9, 3.13, 0x101c2d);
        cuboid(side * 2.51, 0, z, 0.1, 6.85, 0.18, 0x465978);
        for (let unit = 0; unit < 16; unit++) {
          let y = unit * 0.39 - 2.9;
          cuboid(
            side * 2.5,
            y,
            z - 0.72,
            0.13,
            0.34,
            1.26,
            unit % 3 === 1 ? 0x192f44 : 0x0a1624,
          );
          cuboid(side * 2.5, y, z + 0.72, 0.13, 0.34, 1.26, 0x152438);
          cuboid(
            side * 2.425,
            y + 0.05,
            z + 0.35,
            0.02,
            0.034,
            0.29,
            unit % 5 === 0 ? 0xefa172 : 0x61d8ff,
            true,
          );
          cuboid(
            side * 2.425,
            y + 0.05,
            z - 0.28,
            0.02,
            0.028,
            Math.random() * 0.62 + 0.08,
            unit % 7 === 0 ? 0xffffff : 0x3272d9,
            true,
          );
        }
        cuboid(side * 2.375, 0.04, z - 1.5, 0.17, 6.86, 0.1, 0x344f70);
        cuboid(
          side * 2.285,
          0,
          z - 1.5,
          0.012,
          5.9,
          0.041,
          row % 3 ? 0x246384 : 0xbdeeff,
          true,
        );
        for (let line = 0; line < 5; line++)
          cuboid(
            side * (0.87 + line * 0.3),
            3.26,
            z,
            0.19,
            0.22,
            3.2,
            0x466887,
          );
        for (let s of [-1, 1]) {
          cuboid(side * 2.2, s * 3.32, z, 0.3, 0.4, 3.19, 0x273b57);
          cuboid(side * 1.78, s * 3.29, z, 0.05, 0.07, 3.05, 0x76c8ff, true);
        }
      }
      cuboid(0, -3.51, z, 5.25, 0.1, 3.16, 0x213d5a);
      cuboid(0, 3.55, z, 5.25, 0.1, 3.2, 0x172638);
      cuboid(0, 3.24, z, 1, 0.075, 2.5, 0xd8faff, true);
      cuboid(0, -3.445, z, 1.05, 0.02, 2.5, 0x335979);
    }
    for (let [items, material] of [
      [blocks, new T.MeshPhongMaterial({ shininess: 50, specular: 0x7389a2 })],
      [lights, new T.MeshBasicMaterial()],
    ]) {
      const parts = new T.InstancedMesh(
        new T.BoxGeometry(),
        material,
        items.length,
      );
      const obj = new T.Object3D();
      items.forEach(([x, y, z, a, b, c, col], i) => {
        obj.position.set(x, y, z);
        obj.scale.set(a, b, c);
        obj.updateMatrix();
        parts.setMatrixAt(i, obj.matrix);
        parts.setColorAt(i, new T.Color(col));
      });
      world.add(parts);
    }
    const light = new T.PointLight(0x91caff, 42, 16);
    world.add(light, new T.HemisphereLight(0x8abdfd, 0x202731, 1.05));
    const dust = [];
    for (let i = 0; i < 4800; i++)
      dust.push(
        Math.random() * 4.7 - 2.35,
        Math.random() * 6 - 3,
        Math.random() * -76,
      );
    world.add(
      new T.Points(
        geometry(dust),
        new T.PointsMaterial({
          color: 0xc2eaff,
          size: 1.2,
          sizeAttenuation: false,
          opacity: 0.7,
          transparent: true,
        }),
      ),
    );
    return (v, time, px, py) => {
      eye.aspect = w / h;
      eye.fov = (small ? 76 : 64) + 18 * sin(v * PI) ** 4;
      eye.updateProjectionMatrix();
      const z = 2 - 74 * v;
      eye.position.set(
        sin(v * PI * 3) * 0.55 + px * 0.29,
        cos(v * PI * 4) * 0.45 + py * 0.22,
        z,
      );
      eye.lookAt(px * 0.3, py * 0.45, z - 7);
      eye.rotateZ(0.09 * sin(time * 0.47) + v * PI * 2);
      light.position.set(0, 0.6, z - 2);
      renderer.render(world, eye);
    };
  }
  function render({
    p, px, py, power, scan, time, arrival, reduce, hover,
    wakeX = px, wakeY = py, press = 0, pulseX = 0, pulseY = 0, age = 2,
  }) {
    const t = reduce ? 0 : time,
      mx = reduce ? 0 : px,
      my = reduce ? 0 : py;
    const workW = min(w * (small ? 0.86 : 0.54), h * (small ? 0.64 : 0.92)),
      fade = smooth(0.19, 0.81, p);
    view.style.maskImage =
      small && p > 2.55 && p < 4.86
        ? "linear-gradient(transparent 24%, black 29%, black 71%, transparent 76%)"
        : "none";
    view.style.opacity = 1;
    view.style.clipPath = "none";
    if (p >= 4.86 && p < 4.86 + orbitLength) {
      drawOrbit(range(4.86,4.86 + orbitLength,p),t,mx,my,reduce);
      return;
    }
    if (p >= 4.86 + orbitLength) {
      p -= orbitLength;
      if (p >= 7.65) {
        view.style.opacity = 0;
        return;
      }
      if (!hall) hall = corridor();
      const v = reduce ? 0.31 : range(4.86, 7.73, p);
      hall(v, t, mx, my);
      const rad = reduce ? 1 : smooth(4.86, 5.14, p);
      if (rad < 1)
        view.style.clipPath = "circle(" + rad * 74 + "vmax at 50% 50%)";
      view.style.opacity = 1 - smooth(7.12, 7.65, p);
      return;
    }
    face.visible = p < 0.78;
    desk.visible = p > 0.37 && p < 2.55;
    blob.visible = desk.visible;
    pages.visible = p >= 2.55;
    if (face.visible) {
      const s = small ? min(h * 0.81, w * 1.35) : min(h * 0.94, w * 0.69);
      const oy = small ? h * 0.35 - s * 0.44 : -h * 0.047;
      face.position.set(0, oy, 0);
      face.scale.setScalar(s);
      wires.scale.setScalar(small ? 1.5 : 1.12);
      uni.time.value = t;
      uni.size.value = (s * dpr) / 578;
      uni.focus.value = reduce ? 0 : power;
      uni.turn.value.set(mx, my);
      uni.wake.value.set((wakeX * w * 0.5) / s, (wakeY * h * 0.5 - oy) / s);
      uni.origin.value.set((pulseX * w * 0.5) / s, (pulseY * h * 0.5 - oy) / s);
      uni.age.value = reduce ? 2 : age;
      uni.press.value = reduce ? 0 : press;
      uni.gridScale.value = wires.scale.x;
      uni.cursor.value.set((mx * w * 0.5) / s, (my * h * 0.5 - oy) / s);
      uni.amount.value = reduce ? 0 : smooth(0.01, 0.74, p);
      uni.arrival.value = reduce ? 1 : arrival;
      uni.mode.value = scan;
      uni.vanish.value = 1 - smooth(0.16, 0.68, p);
    }
    if (desk.visible) {
      const { open, zoom } = laptopPose(p, reduce);
      const fly = reduce ? 1 : smooth(0.37, 1.01, p);
      const framing = small
        ? min(w * mix(0.181, 0.176, open), h * 0.16)
        : min(workW * mix(0.272, 0.198, open), h * mix(0.204, 0.158, open));
      const scale = mix(framing, (workW * (1 + hover * 0.041)) / 3.84, zoom);
      desk.scale.setScalar(scale);

      // The lid stays fully open during the push in. Bring the camera
      // square to the display, then follow its actual centre to the origin.
      const square = smooth(0, 0.86, zoom);
      const tilt = mix(mix(0.77, 0.295, open), 0.14, square);
      const yaw = mix(-0.47, -0.06, open) + mx * 0.061;
      const roll = -0.21 * (1 - open) - 0.26 * (1 - fly) + my * 0.025;
      desk.rotation.set(tilt, yaw * (1 - square), roll * (1 - square));
      hinge.rotation.x = mix(PI * 0.5, -0.14, open);
      center.copy(display.position).applyEuler(hinge.rotation)
        .add(hinge.position).applyEuler(desk.rotation).multiplyScalar(scale);
      const frameY = -scale * mix(0.13, 1.17, open) + tFloat(t, reduce) * 4;
      desk.position.set(
        -center.x * square,
        -h * (1 - fly) + mix(frameY, -center.y, square),
        0,
      );
      screen.color.setScalar(reduce ? 1 : smooth(1.36, 1.86, p));
      blob.scale.set(6 * scale, 1.45 * scale, 1);
      blob.position.y = desk.position.y - scale * (1.55 * sin(tilt) + 0.25);
      sm.opacity = (1 - zoom) * fly * 0.68;

      // Pull the crop in around the actual plane as it approaches the viewer.
      // At the splice all four corners coincide with the first project.
      if (zoom > 0.32) {
        const margin = 1 - smooth(0.32, 0.99, zoom);
        const x = max(0, w / 2 - scale * (1.92 + margin * 0.78));
        const y = max(0, h / 2 - scale * (1.2 + margin * 1.8));
        view.style.clipPath = "inset(" + y + "px " + x + "px)";
      }
    }
    if (pages.visible) {
      const progress = smooth(2.67, 3.43, p) + smooth(3.69, 4.45, p);
      const start = smooth(2.55, 2.88, p),
        exit = smooth(4.63, 4.87, p);
      pages.scale.setScalar(1 + 0.93 * exit);
      for (let i = 0; i < 3; i++) {
        const card = cards[i],
          geo = card.geometry,
          uv = geo.attributes.uv,
          pos = geo.attributes.position;
        let rel = i - progress;
        if (rel > 1.5) rel -= 3;
        if (rel < -1.5) rel += 3;
        const dist = abs(rel);
        card.visible =
          dist < 1.48 && (i === 0 || start > 0) && (!small || dist < 0.91);
        if (!card.visible) continue;
        const bw = workW * (1 + hover * 0.041 * (1 - min(dist, 1))),
          bh = bw / 1.6;
        const bend = reduce
          ? 0
          : start * (0.035 + sin(progress * PI) ** 2 * 0.12);
        for (let k = 0; k < pos.count; k++) {
          let u = uv.getX(k) - 0.5,
            v = uv.getY(k) - 0.5;
          const y = v - rel * (small ? 0.91 : 1.33);
          const skew = reduce ? 0 : sin(rel * PI) * 0.26;
          const side = small ? min(dist, 1) : 0;
          const x =
            u *
            bw *
            (1 - bend * 4 * v * v - 0.16 * min(1, dist)) *
            (1 - 0.22 * side);
          const cy =
            bh *
            (y * (1 - bend * 0.72 * 4 * u * u) +
              skew * u +
              rel * (1 - start) * (small ? 0 : -0.55));
          pos.setXYZ(k, x, cy, 0);
        }
        pos.needsUpdate = true;
        card.material.color.setScalar(1 - min(dist, 1) * 0.54);
        card.material.transparent = small;
        card.material.opacity = small ? 1 - smooth(0.29, 0.71, dist) : 1;
        card.rotation.z = reduce
          ? 0
          : -0.072 * sin(progress * PI) + exit * 0.27;
      }
      view.style.opacity = 1 - exit;
    }
    renderer.render(scene, camera);
  }
  return { render, resize };
}
function tFloat(t, reduced) {
  return reduced ? 0 : Math.sin(t * 1.25);
}
