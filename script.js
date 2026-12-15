/* =========================================================
   Allya Jane Regenio — storybook portfolio
   three.js floating cottage, painted portrait, sky, 3D bits
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  let storedTheme = "light";
  try { storedTheme = localStorage.getItem("allya-theme") || "light"; } catch (e) { /* storage blocked */ }
  document.documentElement.dataset.theme = storedTheme;
  const isNight = () => document.documentElement.dataset.theme === "dark";
  const themeListeners = [];

  /* shared scroll velocity (used for wind) */
  const wind = { v: 0, last: window.scrollY };
  const tickWind = () => {
    const y = window.scrollY;
    wind.v = lerp(wind.v, y - wind.last, .25);
    wind.last = y;
  };

  if (!window.gsap || !window.ScrollTrigger) {
    document.body.classList.add("no-gsap");
    document.addEventListener("DOMContentLoaded", () => {
      initSky();
      initTheme();
      initNav();
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- LENIS ---------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(1000, 16);
  }
  gsap.ticker.add(tickWind);

  /* ---------- LOADER ---------- */
  const loader = $(".loader");
  initSky();
  if (loader) {
    const count = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        loader.style.pointerEvents = "none";
        loader.remove();
      }
    });
    tl.to(count, {
      value: 100,
      duration: reduceMotion ? .2 : 1.3,
      ease: "power1.inOut",
      onUpdate: () => { $(".loader__count").textContent = String(Math.floor(count.value)).padStart(2, "0"); }
    })
      .to(".loader__bar span", { scaleX: 1, duration: 1.3, ease: "power1.inOut" }, 0)
      .add(initPage)
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: .9, ease: "power4.inOut" }, "+=.05");
  } else {
    initPage();
  }

  function initPage() {
    initHero();
    initPortrait();
    initTheme();
    initNav();
    initCursor();
    initAboutStack();
    initPhilosophy();
    initSkills();
    initStories();
    initArchive();
    initMusic();
    initFilm();
    initPlane();
    initIntro();
    ScrollTrigger.refresh();
    const refresh = () => ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    if (document.readyState === "complete") requestAnimationFrame(refresh);
    else window.addEventListener("load", refresh);
    jumpToHash();
  }

  /* open index.html#about etc. at the right chapter, after the layout settles */
  function jumpToHash() {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const go = () => (lenis ? lenis.scrollTo(target, { immediate: true, force: true }) : target.scrollIntoView());
    requestAnimationFrame(go);
    window.addEventListener("load", () => { ScrollTrigger.refresh(); go(); }, { once: true });
  }

  /* =========================================================
     SKY: painted clouds, plus stars and fireflies at night
     ========================================================= */
  function initSky() {
    const holder = $("[data-clouds]");
    if (holder && !holder.childElementCount) {
      let seed = 11;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const spots = [
        [-4, 9, 30, .15], [62, 5, 34, .25], [30, 28, 20, .35], [80, 38, 24, .2],
        [-6, 52, 22, .3], [44, 62, 28, .12], [74, 78, 18, .4]
      ];
      spots.forEach(([x, y, w, depth], n) => {
        const circles = [];
        const count = 7 + Math.floor(rnd() * 4);
        for (let i = 0; i < count; i++) {
          const u = i / (count - 1);
          const bump = Math.pow(Math.sin(u * Math.PI), .8);
          const r = 12 + bump * (18 + rnd() * 14);
          circles.push([10 + u * 180, 62 - bump * 22 - rnd() * 6, r]);
        }
        const c = circles.map(([cx, cy, r]) => `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"/>`).join("");
        const s = circles.map(([cx, cy, r]) => `<circle cx="${cx.toFixed(1)}" cy="${(cy + r * .38).toFixed(1)}" r="${(r * .92).toFixed(1)}"/>`).join("");
        const el = document.createElement("div");
        el.className = "cloud";
        el.dataset.depth = depth;
        el.style.cssText = `left:${x}%;top:${y}%;width:${w}vw;opacity:${(.75 + depth * .6).toFixed(2)}`;
        el.innerHTML = `<div class="cloud__drift" style="--dur:${90 + n * 17}s;--delay:-${n * 23}s;animation-direction:${n % 2 ? "alternate-reverse" : "alternate"}">
          <svg viewBox="-30 -20 260 110" aria-hidden="true">
            <g class="c-shade">${s}<rect x="0" y="62" width="200" height="22" rx="11"/></g>
            <g class="c-body">${c}<rect x="4" y="52" width="192" height="18" rx="9"/></g>
          </svg></div>`;
        holder.appendChild(el);
      });
      const clouds = $$(".cloud", holder);
      const parallax = () => {
        const y = window.scrollY;
        clouds.forEach(c => { c.style.transform = `translate3d(0, ${(-y * c.dataset.depth).toFixed(1)}px, 0)`; });
      };
      parallax();
      window.addEventListener("scroll", parallax, { passive: true });
    }

    const canvas = $("[data-night]");
    if (!canvas || canvas.dataset.ready) return;
    canvas.dataset.ready = "1";
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, stars = [], flies = [], raf = 0;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round(w * h / 5200) }, () => ({
        x: Math.random() * w, y: Math.random() * h * .75, r: Math.random() * 1.3 + .3, p: Math.random() * 6.28
      }));
      flies = Array.from({ length: coarse ? 14 : 26 }, () => ({
        x: Math.random() * w, y: h * (.45 + Math.random() * .55), a: Math.random() * 6.28, p: Math.random() * 6.28
      }));
    };
    const draw = t => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        ctx.globalAlpha = .45 + .45 * Math.sin(t * .0016 + s.p);
        ctx.fillStyle = "#fff6d8";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      }
      for (const f of flies) {
        if (!reduceMotion) {
          f.a += (Math.random() - .5) * .25;
          f.x += Math.cos(f.a) * .45; f.y += Math.sin(f.a) * .3;
          if (f.x < -10) f.x = w + 10; if (f.x > w + 10) f.x = -10;
          if (f.y < h * .35) f.a = Math.PI / 2; if (f.y > h + 10) f.a = -Math.PI / 2;
        }
        const glow = .5 + .5 * Math.sin(t * .003 + f.p);
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 14);
        g.addColorStop(0, `rgba(250, 236, 140, ${.9 * glow})`);
        g.addColorStop(.25, `rgba(240, 220, 110, ${.35 * glow})`);
        g.addColorStop(1, "rgba(240, 220, 110, 0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(f.x, f.y, 14, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const loop = t => {
      draw(t);
      raf = isNight() && !reduceMotion && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (isNight() && !raf) raf = requestAnimationFrame(loop); };
    resize();
    window.addEventListener("resize", () => { resize(); kick(); if (reduceMotion && isNight()) draw(0); });
    themeListeners.push(() => { kick(); if (reduceMotion && isNight()) draw(0); });
    document.addEventListener("visibilitychange", kick);
    kick();
    if (reduceMotion && isNight()) draw(0);
  }

  /* =========================================================
     THREE.JS HERO — a floating island with a red-roof cottage
     ========================================================= */
  function initHero() {
    const canvas = $("#hero-canvas");
    const stage = $("[data-stage]");
    if (!canvas || !stage || !window.THREE) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch (e) { return; }
    const isMobile = window.innerWidth < 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    camera.position.set(0, 2.6, 15);
    camera.lookAt(0, .4, 0);

    /* cel shading: three hard tones */
    const ramp = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat);
    ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
    ramp.needsUpdate = true;
    const softRamp = new THREE.DataTexture(new Uint8Array([200, 236, 255]), 3, 1, THREE.RedFormat);
    softRamp.minFilter = softRamp.magFilter = THREE.NearestFilter;
    softRamp.needsUpdate = true;
    const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });
    const inkMat = new THREE.MeshBasicMaterial({ color: 0x2a2633, side: THREE.BackSide });
    const outline = (mesh, s = 1.04) => {
      const o = new THREE.Mesh(mesh.geometry, inkMat);
      o.scale.setScalar(s);
      mesh.add(o);
      return mesh;
    };

    const hemi = new THREE.HemisphereLight(0xdff1ff, 0x6c8f4c, 1.15);
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.9);
    sun.position.set(-5, 8, 6);
    const lamp = new THREE.PointLight(0xffc56b, 0, 6, 1.5);
    lamp.position.set(.5, 1.2, 1.4);
    scene.add(hemi, sun, lamp);

    const world = new THREE.Group();
    const island = new THREE.Group();
    world.add(island);
    scene.add(world);

    /* --- island body --- */
    const top = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.05, .45, 48), toon(0x7cb35c));
    island.add(top);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 2.7, .55, 48), toon(0x8b6a47));
    rim.position.y = -.5;
    island.add(rim);
    const underGeo = new THREE.ConeGeometry(2.7, 3.4, 10, 3).toNonIndexed();
    const under = new THREE.Mesh(underGeo, toon(0x7b6c5d));
    under.rotation.x = Math.PI;
    under.position.y = -2.47;
    // roughen the rock
    const up = under.geometry.attributes.position;
    for (let i = 0; i < up.count; i++) {
      const hsh = Math.sin(up.getX(i) * 12.9898 + up.getY(i) * 3.1 + up.getZ(i) * 78.233) * 43758.5453;
      const k = 1 + (hsh - Math.floor(hsh)) * .16;
      up.setX(i, up.getX(i) * k); up.setZ(i, up.getZ(i) * k);
    }
    under.geometry.computeVertexNormals();
    island.add(under);
    [[1.7, -1.4, .9, .55], [-1.4, -1.8, -.7, .45], [.2, -2.9, 1.2, .35]].forEach(([x, y, z, s]) => {
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), toon(0x8a7b6b));
      r.position.set(x, y, z);
      island.add(r);
    });
    // hanging roots
    const rootMat = toon(0x5f4a35);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + .3;
      const len = .5 + (i % 3) * .35;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(.025, .01, len, 5), rootMat);
      root.position.set(Math.cos(a) * 2.75, -.78 - len / 2, Math.sin(a) * 2.75);
      root.rotation.z = Math.cos(a) * .2;
      island.add(root);
    }

    /* --- stepping-stone path --- */
    const stoneMat = toon(0xd9d1c0);
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(.16 + (i % 2) * .04, .18, .06, 10), stoneMat);
      s.position.set(.55 + Math.sin(i * 1.3) * .2, .24, 1.05 + i * .34);
      island.add(s);
    }

    /* --- the cottage --- */
    const house = new THREE.Group();
    house.position.set(.45, .22, -.25);
    island.add(house);
    const wallMat = toon(0xf3e6c8);
    const woodMat = toon(0x7d5532);
    const roofMat = toon(0xc24f38);
    const winMat = new THREE.MeshToonMaterial({ color: 0xffe3a1, gradientMap: ramp, emissive: 0xffc46b, emissiveIntensity: .35 });

    const walls = outline(new THREE.Mesh(new THREE.BoxGeometry(2, 1.25, 1.45), wallMat), 1.025);
    walls.position.y = .62;
    house.add(walls);
    // timber frame on the front
    [[-0.98, .62, .2, 1.25], [.98, .62, .2, 1.25], [0, 1.22, 2, .08], [0, .05, 2, .08]].forEach(([x, y, w, hgt]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w === .2 ? .08 : w, hgt, .05), woodMat);
      b.position.set(x, y, .74);
      house.add(b);
    });
    // roof: two sloped slabs meeting at the ridge, so the cream gable shows underneath
    const slopeA = Math.atan2(1.05, 1.25);
    const slopeLen = Math.hypot(1.25, 1.05) + .22;
    [-1, 1].forEach(side => {
      const slab = outline(new THREE.Mesh(new THREE.BoxGeometry(slopeLen, .12, 1.85), roofMat), 1.02);
      slab.position.set(side * .58, 1.25 + .52, 0);
      slab.rotation.z = -side * slopeA;
      house.add(slab);
    });
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.9, 8), toon(0x9c3b2a));
    ridge.rotation.x = Math.PI / 2;
    ridge.position.set(0, 2.33, 0);
    house.add(ridge);
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-1, 0); gableShape.lineTo(0, .84); gableShape.lineTo(1, 0); gableShape.lineTo(-1, 0);
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(gableShape), wallMat);
    gable.position.set(0, 1.25, .726);
    const gableBack = gable.clone();
    gableBack.rotation.y = Math.PI;
    gableBack.position.z = -.726;
    house.add(gableBack);
    house.add(gable);
    const attic = new THREE.Mesh(new THREE.CircleGeometry(.16, 24), winMat);
    attic.position.set(0, 1.55, .77);
    house.add(attic);
    const atticRing = new THREE.Mesh(new THREE.RingGeometry(.16, .21, 24), woodMat);
    atticRing.position.set(0, 1.55, .775);
    house.add(atticRing);
    // chimney
    const chimney = outline(new THREE.Mesh(new THREE.BoxGeometry(.3, .85, .3), toon(0x9d8f80)), 1.05);
    chimney.position.set(.62, 1.85, -.35);
    house.add(chimney);
    // door and windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(.38, .66, .06), woodMat);
    door.position.set(.1, .38, .75);
    house.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 8), toon(0xf3c653));
    knob.position.set(.22, .38, .79);
    house.add(knob);
    const windows = [];
    [[-.55, .72, .75, 0], [.66, .75, .75, 0], [1.01, .7, -.2, Math.PI / 2], [-1.01, .7, -.2, -Math.PI / 2]].forEach(([x, y, z, ry]) => {
      const g = new THREE.Group();
      g.position.set(x, y, z); g.rotation.y = ry;
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(.36, .36), winMat);
      const frameH = new THREE.Mesh(new THREE.BoxGeometry(.42, .04, .03), woodMat);
      const frameV = new THREE.Mesh(new THREE.BoxGeometry(.04, .42, .03), woodMat);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(.48, .06, .14), woodMat);
      sill.position.y = -.23;
      g.add(pane, frameH, frameV, sill);
      // flower box
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), toon(i % 2 ? 0xffffff : 0xe8566b));
        f.position.set(-.15 + i * .1, -.17, .06);
        g.add(f);
      }
      house.add(g);
      windows.push(pane);
    });
    // little round tower with a pointed roof and a turning weathervane
    const tower = new THREE.Group();
    tower.position.set(-1.25, .22, -.55);
    island.add(tower);
    const tBody = outline(new THREE.Mesh(new THREE.CylinderGeometry(.42, .46, 1.9, 24), wallMat), 1.03);
    tBody.position.y = .95;
    tower.add(tBody);
    const tRoof = outline(new THREE.Mesh(new THREE.ConeGeometry(.6, .95, 24), toon(0x3f7f8c)), 1.03);
    tRoof.position.y = 2.35;
    tower.add(tRoof);
    const tWin = new THREE.Mesh(new THREE.CircleGeometry(.13, 20), winMat);
    tWin.position.set(0, 1.35, .45);
    tower.add(tWin);
    windows.push(tWin);
    const vane = new THREE.Group();
    vane.position.y = 2.95;
    tower.add(vane);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .4, 6), woodMat);
    pole.position.y = -.12;
    vane.add(pole);
    const blades = new THREE.Group();
    blades.position.set(0, .06, .05);
    for (let i = 0; i < 4; i++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(.05, .32, .015), toon(0xfff6e0));
      bl.position.y = .16;
      const holder = new THREE.Group();
      holder.rotation.z = i * Math.PI / 2;
      holder.add(bl);
      blades.add(holder);
    }
    vane.add(blades);

    /* --- a round, cloud-like tree --- */
    const tree = new THREE.Group();
    tree.position.set(-1.75, .22, 1.05);
    island.add(tree);
    const trunk = outline(new THREE.Mesh(new THREE.CylinderGeometry(.11, .16, 1.15, 8), woodMat), 1.08);
    trunk.position.y = .55;
    tree.add(trunk);
    const crown = new THREE.Group();
    crown.position.y = 1.35;
    tree.add(crown);
    [[0, 0, 0, .7, 0x5d9c4f], [.45, -.15, .2, .5, 0x6fae59], [-.45, -.1, -.1, .52, 0x4f8a45], [.05, .45, -.1, .5, 0x79b862], [-.15, -.2, .45, .42, 0x6aa756]]
      .forEach(([x, y, z, r, c]) => {
        const b = outline(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), toon(c)), 1.035);
        b.position.set(x, y, z);
        crown.add(b);
      });
    // second small tree at the back
    const tree2 = tree.clone();
    tree2.position.set(2.15, .22, -1.15);
    tree2.scale.setScalar(.72);
    island.add(tree2);

    /* --- fence posts along the edge --- */
    for (let i = 0; i < 7; i++) {
      const a = .2 + i * .17;
      const p = new THREE.Mesh(new THREE.BoxGeometry(.07, .34, .07), woodMat);
      p.position.set(Math.cos(a) * 2.85, .38, Math.sin(a) * 2.85);
      island.add(p);
    }

    /* --- swaying grass and flowers (instanced) --- */
    const blocked = (x, z) =>
      (x > -.7 && x < 1.6 && z > -1.1 && z < .7) ||            // house
      (Math.hypot(x + 1.25, z + .55) < .6) ||                  // tower
      (x > .25 && x < .95 && z > .7);                           // path
    const grassGeo = new THREE.ConeGeometry(.035, .32, 4);
    grassGeo.translate(0, .16, 0);
    const grassCount = isMobile ? 220 : 380;
    const grass = new THREE.InstancedMesh(grassGeo, toon(0x5a9851), grassCount);
    const blades2 = [];
    const dummy = new THREE.Object3D();
    let n = 0, guard = 0;
    while (n < grassCount && guard++ < 6000) {
      const r = Math.sqrt(Math.random()) * 2.95, a = Math.random() * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (blocked(x, z)) continue;
      blades2.push({ x, z, s: .6 + Math.random() * .9, p: Math.random() * 6.28, ry: Math.random() * 6.28 });
      n++;
    }
    grass.count = blades2.length;
    island.add(grass);
    const flowerCount = isMobile ? 40 : 70;
    const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 8, 6), toon(0xffffff), flowerCount);
    const palette = [0xffffff, 0xf7d046, 0xf29bb6, 0xffffff, 0xb7d7ff].map(c => new THREE.Color(c));
    for (let i = 0, k = 0; i < flowerCount && k < 3000; k++) {
      const r = Math.sqrt(Math.random()) * 2.9, a = Math.random() * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (blocked(x, z)) continue;
      dummy.position.set(x, .3 + Math.random() * .06, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(.8 + Math.random() * .6);
      dummy.updateMatrix();
      flowers.setMatrixAt(i, dummy.matrix);
      flowers.setColorAt(i, palette[i % palette.length]);
      i++;
    }
    island.add(flowers);

    /* --- chimney smoke --- */
    const smokeMat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: softRamp, transparent: true, opacity: .9 });
    const puffs = Array.from({ length: 9 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.18, 1), smokeMat.clone());
      m.userData.o = i / 9;
      house.add(m);
      return m;
    });
    const chimneyTop = new THREE.Vector3(.62, 2.3, -.35);

    /* --- clouds drifting around the island --- */
    const cloudMat = toon(0xffffff, { gradientMap: softRamp, emissive: 0xdfe8f5, emissiveIntensity: .45 });
    const clouds = [[-5.2, 1.4, -2.5, 1], [5.4, 2.6, -3.5, .8], [4.4, -2.2, 1.2, .7], [-4.6, -1.6, 1.6, .65]].map(([x, y, z, s], ci) => {
      const g = new THREE.Group();
      [[0, 0, 0, .9], [.85, -.12, 0, .7], [-.85, -.15, .05, .65], [.35, .4, -.1, .6], [1.5, -.28, 0, .45], [-1.45, -.3, 0, .42]].forEach(([px, py, pz, r]) => {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), cloudMat);
        b.position.set(px, py, pz);
        b.scale.y = .78;
        g.add(b);
      });
      g.position.set(x, y, z);
      g.scale.setScalar(s);
      g.userData = { x, p: ci * 1.7 };
      world.add(g);
      return g;
    });

    /* --- birds --- */
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x2a2633, side: THREE.DoubleSide });
    const wingGeo = new THREE.BufferGeometry();
    wingGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, .32, 0, -.08, 0, 0, -.16], 3));
    const birds = Array.from({ length: 3 }, (_, i) => {
      const b = new THREE.Group();
      const l = new THREE.Mesh(wingGeo, birdMat), r = new THREE.Mesh(wingGeo, birdMat);
      r.scale.x = -1;
      b.add(l, r);
      b.userData = { l, r, p: i * 2.1, rad: 4.4 + i * .5, h: 2.6 + i * .35 };
      world.add(b);
      return b;
    });

    /* --- petals in the wind / fireflies at night --- */
    const petalCount = isMobile ? 60 : 110;
    const petalPos = new Float32Array(petalCount * 3);
    const petalSeed = [];
    for (let i = 0; i < petalCount; i++) {
      petalSeed.push({ x: (Math.random() - .5) * 14, y: (Math.random() - .3) * 7, z: (Math.random() - .5) * 6, s: .4 + Math.random() * .8, p: Math.random() * 6.28 });
    }
    const petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPos, 3));
    const petalMat = new THREE.PointsMaterial({ color: 0xffd7e2, size: .09, transparent: true, opacity: .95, depthWrite: false });
    const petals = new THREE.Points(petalGeo, petalMat);
    world.add(petals);

    /* --- theme --- */
    const applyTheme = () => {
      const night = isNight();
      hemi.intensity = night ? .45 : 1.15;
      hemi.color.set(night ? 0x8fa6d6 : 0xdff1ff);
      hemi.groundColor.set(night ? 0x1d3328 : 0x6c8f4c);
      sun.intensity = night ? .55 : 1.9;
      sun.color.set(night ? 0xb9c8f2 : 0xfff1d6);
      lamp.intensity = night ? 2.4 : 0;
      winMat.emissiveIntensity = night ? 1.6 : .35;
      cloudMat.color.set(night ? 0x8d9cc4 : 0xffffff);
      cloudMat.emissiveIntensity = night ? .05 : .45;
      petalMat.color.set(night ? 0xf8e38a : 0xffd7e2);
      petalMat.size = night ? .12 : .09;
      if (!running) render(performance.now());
    };
    themeListeners.push(applyTheme);

    /* --- layout: put the island in the stage column --- */
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    let baseScale = 1;
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.set(0, 2.6, 15);
      camera.lookAt(0, .4, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const cr = canvas.getBoundingClientRect();
      const sr = stage.getBoundingClientRect();
      const cx = (sr.left + sr.width / 2 - cr.left) / w * 2 - 1;
      const cy = -((sr.top + sr.height * .48 - cr.top) / h * 2 - 1);
      raycaster.setFromCamera({ x: cx, y: cy }, camera);
      raycaster.ray.intersectPlane(plane, hit);
      world.position.set(hit.x, hit.y, 0);
      const dist = camera.position.distanceTo(world.position);
      const visibleW = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist * camera.aspect;
      const wantUnits = sr.width / w * visibleW;
      const wantFromH = sr.height / h * visibleW / camera.aspect;
      baseScale = clamp(Math.min(wantUnits / 7.6, wantFromH / 8.4), .2, 1.2);
      world.scale.setScalar(baseScale);
      world.position.y += .55 * baseScale;   // the island's visual centre sits below its origin
    };

    /* --- animation --- */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener("pointermove", e => {
      pointer.tx = e.clientX / window.innerWidth - .5;
      pointer.ty = e.clientY / window.innerHeight - .5;
    }, { passive: true });

    let scrollP = 0;
    ScrollTrigger.create({
      trigger: ".hero", start: "top top", end: "bottom top",
      onUpdate: self => { scrollP = self.progress; if (!running) render(performance.now()); }
    });

    const render = now => {
      const t = now / 1000;
      pointer.x = lerp(pointer.x, pointer.tx, .05);
      pointer.y = lerp(pointer.y, pointer.ty, .05);

      island.rotation.y = -.5 + Math.sin(t * .18) * .35 + pointer.x * .5 + scrollP * 1.2;
      island.rotation.x = .08 + pointer.y * .12;
      island.position.y = Math.sin(t * .8) * .12 + scrollP * 1.8;

      crown.rotation.z = Math.sin(t * 1.3) * .04;
      crown.rotation.x = Math.sin(t * 1.1 + 1) * .03;
      blades.rotation.z = t * 2.2;
      vane.rotation.y = Math.sin(t * .4) * .6;

      for (let i = 0; i < blades2.length; i++) {
        const b = blades2[i];
        dummy.position.set(b.x, .2, b.z);
        dummy.rotation.set(Math.sin(t * 1.6 + b.p + b.x) * .28, b.ry, Math.cos(t * 1.3 + b.p) * .22);
        dummy.scale.set(1, b.s, 1);
        dummy.updateMatrix();
        grass.setMatrixAt(i, dummy.matrix);
      }
      grass.instanceMatrix.needsUpdate = true;

      puffs.forEach(p => {
        const k = (t * .16 + p.userData.o) % 1;
        p.position.set(chimneyTop.x + Math.sin(k * 6 + p.userData.o * 9) * .2 + k * .8, chimneyTop.y + k * 2.4, chimneyTop.z);
        p.scale.setScalar(.5 + k * 2.1);
        p.material.opacity = (1 - k) * .9;
      });

      clouds.forEach(c => {
        c.position.x = c.userData.x + Math.sin(t * .07 + c.userData.p) * 1.2;
        c.position.y += Math.sin(t * .5 + c.userData.p) * .0015;
      });

      birds.forEach(b => {
        const u = b.userData, a = t * .35 + u.p;
        b.position.set(Math.cos(a) * u.rad, u.h + Math.sin(a * 2) * .3, Math.sin(a) * u.rad * .55);
        b.rotation.y = -a;
        const flap = Math.sin(t * 9 + u.p) * .6;
        u.l.rotation.z = flap; u.r.rotation.z = -flap;
      });

      const night = isNight();
      for (let i = 0; i < petalCount; i++) {
        const s = petalSeed[i];
        let x, y, z;
        if (night) {
          x = s.x * .45 + Math.sin(t * .5 + s.p) * .5;
          y = -.4 + s.y * .25 + Math.sin(t * .8 + s.p * 2) * .3;
          z = s.z * .5 + Math.cos(t * .4 + s.p) * .4;
        } else {
          x = ((s.x + t * s.s * .7 + 7) % 14) - 7;
          y = s.y + Math.sin(t * s.s + s.p) * .35 - ((t * .12 * s.s) % 1) * .4;
          z = s.z + Math.cos(t * .6 + s.p) * .3;
        }
        petalPos[i * 3] = x; petalPos[i * 3 + 1] = y; petalPos[i * 3 + 2] = z;
      }
      petalGeo.attributes.position.needsUpdate = true;
      petalMat.opacity = night ? .55 + .4 * Math.sin(t * 3) : .95;

      camera.position.x = pointer.x * .8;
      camera.position.y = 2.6 - pointer.y * .6;
      camera.lookAt(world.position.x * .15, .4, 0);
      renderer.render(scene, camera);
    };

    let running = false, visible = true, raf = 0;
    const loop = now => {
      render(now);
      raf = running ? requestAnimationFrame(loop) : 0;
    };
    const update = () => {
      const should = visible && !document.hidden && !reduceMotion;
      if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
      if (!should) { running = false; cancelAnimationFrame(raf); raf = 0; }
    };
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); }).observe(canvas);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("resize", () => { resize(); if (!running) render(performance.now()); });

    resize();
    applyTheme();
    render(performance.now());
    update();
    // fonts and images change the layout after the first measure: measure again
    const relayout = () => { resize(); if (!running) render(performance.now()); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    window.addEventListener("load", relayout);
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(stage);
    window.__cottage = { render, scene, world };
  }

  /* =========================================================
     PORTRAIT — paint her storybook self with the pointer
     ========================================================= */
  function initPortrait() {
    const fig = $("[data-portrait]");
    if (!fig) return;
    const frame = $(".portrait-frame", fig);
    const canvas = $("[data-portrait-paint]", fig);
    const toggle = $("[data-portrait-toggle]", fig);
    const hint = $("[data-portrait-hint]", fig);
    const ctx = canvas.getContext("2d");
    const mask = document.createElement("canvas");
    const mctx = mask.getContext("2d");
    const art = new Image();
    art.src = "assets/allya-painted.jpg";

    let w = 0, h = 0, dpr = 1, raf = 0, lastStroke = 0, last = null;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = frame.clientWidth; h = frame.clientHeight;
      canvas.width = mask.width = Math.round(w * dpr);
      canvas.height = mask.height = Math.round(h * dpr);
    };
    // object-fit: cover; object-position: 50% 30%
    const drawArt = () => {
      if (!art.complete || !art.naturalWidth) return;
      const s = Math.max(canvas.width / art.naturalWidth, canvas.height / art.naturalHeight);
      const dw = art.naturalWidth * s, dh = art.naturalHeight * s;
      ctx.drawImage(art, (canvas.width - dw) * .5, (canvas.height - dh) * .3, dw, dh);
    };
    const splash = (x, y, size) => {
      // a watercolour bloom: a soft core with a few uneven drops around it
      const r = size * dpr;
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = i === 0 ? 0 : r * (.35 + Math.random() * .5);
        const rr = i === 0 ? r : r * (.35 + Math.random() * .35);
        const px = x * dpr + Math.cos(a) * d, py = y * dpr + Math.sin(a) * d;
        const g = mctx.createRadialGradient(px, py, 0, px, py, rr);
        g.addColorStop(0, "rgba(0,0,0,.9)");
        g.addColorStop(.62, "rgba(0,0,0,.55)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        mctx.fillStyle = g;
        mctx.beginPath(); mctx.arc(px, py, rr, 0, 6.283); mctx.fill();
      }
    };
    const frameDraw = now => {
      mctx.globalCompositeOperation = "destination-out";
      mctx.fillStyle = `rgba(0,0,0,${now - lastStroke > 900 ? .02 : .006})`;
      mctx.fillRect(0, 0, mask.width, mask.height);
      mctx.globalCompositeOperation = "source-over";
      ctx.globalCompositeOperation = "copy";
      ctx.drawImage(mask, 0, 0);
      ctx.globalCompositeOperation = "source-in";
      drawArt();
      ctx.globalCompositeOperation = "source-over";
      raf = now - lastStroke < 7000 ? requestAnimationFrame(frameDraw) : 0;
      if (!raf) { mctx.clearRect(0, 0, mask.width, mask.height); ctx.clearRect(0, 0, canvas.width, canvas.height); }
    };
    const onMove = e => {
      if (fig.classList.contains("is-painted")) return;
      const r = frame.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const size = Math.max(r.width, 200) * .13;
      if (last) {
        const dist = Math.hypot(x - last.x, y - last.y);
        const steps = Math.min(12, Math.ceil(dist / (size * .35)));
        for (let i = 1; i <= steps; i++) splash(lerp(last.x, x, i / steps), lerp(last.y, y, i / steps), size);
      } else {
        splash(x, y, size);
      }
      last = { x, y };
      lastStroke = performance.now();
      if (hint) hint.textContent = "Keep painting, or show the whole painting";
      if (!raf) raf = requestAnimationFrame(frameDraw);
    };
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerleave", () => { last = null; });
    toggle.addEventListener("click", () => {
      const on = !fig.classList.contains("is-painted");
      fig.classList.toggle("is-painted", on);
      toggle.setAttribute("aria-pressed", String(on));
      toggle.textContent = on ? "Show the photo" : "Show the painting";
      if (!reduceMotion) gsap.fromTo(frame, { rotateY: on ? -12 : 12 }, { rotateY: 0, duration: .9, ease: "elastic.out(1, .6)", transformPerspective: 900 });
    });
    if (coarse && hint) hint.textContent = "Drag across the photo to paint her storybook self";
    resize();
    window.addEventListener("resize", resize);
  }

  /* ---------- THEME ---------- */
  function initTheme() {
    const toggle = $(".theme-toggle");
    if (!toggle) return;
    const sync = () => {
      const night = isNight();
      toggle.setAttribute("aria-pressed", String(night));
      toggle.setAttribute("aria-label", night ? "Switch to day" : "Switch to night");
      const meta = $('meta[name="theme-color"]');
      if (meta) meta.content = night ? "#0b1630" : "#9fcdea";
    };
    toggle.addEventListener("click", () => {
      const next = isNight() ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("allya-theme", next); } catch (e) { /* ignore */ }
      sync();
      themeListeners.forEach(fn => fn());
    });
    sync();
  }

  /* ---------- NAV ---------- */
  function initNav() {
    const nav = $(".site-nav");
    const menu = $(".menu-toggle");
    if (!nav || !menu) return;
    const setOpen = open => {
      document.body.classList.toggle("menu-open", open);
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    menu.addEventListener("click", () => setOpen(!document.body.classList.contains("menu-open")));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });

    // any link to "#something" on this page scrolls smoothly (nav, brand, scroll mark)
    $$('a[href^="#"]').forEach(link => {
      link.addEventListener("click", e => {
        setOpen(false);
        const id = link.getAttribute("href").slice(1);
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { duration: 1.4 });
        else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        history.replaceState(null, "", id === "top" ? location.pathname : "#" + id);
        nav.classList.remove("is-hidden");
      });
    });
    $$(".nav-links a").forEach(a => a.addEventListener("click", () => setOpen(false)));

    // single page: underline the chapter you are reading
    const scrollNav = $("[data-scroll-nav]");
    if (scrollNav) {
      const links = $$('a[href^="#"]', scrollNav);
      const chapters = links.map(a => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
      const mark = () => {
        if (!chapters.length) return;
        const line = window.innerHeight * .4;
        let current = chapters[0];
        chapters.forEach(c => { if (c.getBoundingClientRect().top <= line) current = c; });
        links.forEach(a => {
          if (a.getAttribute("href") === "#" + current.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      };
      window.addEventListener("scroll", mark, { passive: true });
      mark();
    }

    let lastY = window.scrollY;
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) < 4) return;
      const hide = delta > 0 && y > 320 && !document.body.classList.contains("menu-open");
      nav.classList.toggle("is-hidden", hide);
      lastY = y;
    }, { passive: true });
  }

  /* ---------- CURSOR ---------- */
  function initCursor() {
    const cursor = $(".cursor");
    if (!cursor || coarse) return;
    const label = $(".cursor__label", cursor);
    const x = gsap.quickTo(cursor, "x", { duration: .18, ease: "power3" });
    const y = gsap.quickTo(cursor, "y", { duration: .18, ease: "power3" });
    window.addEventListener("pointermove", e => {
      cursor.classList.add("is-visible");
      x(e.clientX); y(e.clientY);
    }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
    $$("[data-cursor]").forEach(el => {
      el.addEventListener("mouseenter", () => { label.textContent = el.dataset.cursor; cursor.classList.add("has-label"); });
      el.addEventListener("mouseleave", () => cursor.classList.remove("has-label"));
    });
  }

  /* =========================================================
     ABOUT — polaroids on a clothesline, swinging in 3D
     ========================================================= */
  function initAboutStack() {
    const line = $("[data-clothesline]");
    if (!line) return;
    const cards = $$(".photo-card", line).map((el, i) => ({ el, a: (i % 2 ? 1 : -1) * 3, v: 0, tilt: 0, tv: 0, last: null }));
    let visible = false, raf = 0;

    cards.forEach(c => {
      c.el.addEventListener("pointermove", e => {
        if (c.last !== null) {
          const dx = e.clientX - c.last;
          c.v += clamp(dx, -30, 30) * .035;
          c.tv += clamp(dx, -30, 30) * .05;
        }
        c.last = e.clientX;
        kick();
      });
      c.el.addEventListener("pointerleave", () => { c.last = null; });
    });

    const step = () => {
      const breeze = reduceMotion ? 0 : clamp(wind.v, -40, 40) * .012;
      let energy = 0;
      const t = performance.now() / 1000;
      cards.forEach((c, i) => {
        const idle = reduceMotion ? 0 : Math.sin(t * 1.1 + i * 1.7) * .012;
        c.v += -c.a * .02 - c.v * .045 + breeze + idle;
        c.a += c.v;
        c.tv += -c.tilt * .03 - c.tv * .06 + breeze * 1.4;
        c.tilt += c.tv;
        c.el.style.transform = `rotateZ(${c.a.toFixed(2)}deg) rotateY(${(c.tilt * 2.2).toFixed(2)}deg) rotateX(${(Math.abs(c.a) * .4).toFixed(2)}deg)`;
        energy += Math.abs(c.v) + Math.abs(c.tv) + Math.abs(c.a) * .01;
      });
      raf = visible && (energy > .002 || !reduceMotion) ? requestAnimationFrame(step) : 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(step); };
    new IntersectionObserver(e => { visible = e[0].isIntersecting; kick(); }).observe(line);
  }

  /* ---------- PHILOSOPHY ---------- */
  function initPhilosophy() {
    const lines = $$(".philosophy__line");
    if (!lines.length || reduceMotion) return;
    lines.forEach((line, i) => {
      gsap.fromTo(line, { xPercent: i % 2 ? 12 : -12, opacity: .25 }, {
        xPercent: 0, opacity: 1, ease: "none",
        scrollTrigger: { trigger: line, start: "top 95%", end: "top 55%", scrub: .6 }
      });
    });
  }

  /* =========================================================
     SKILLS — a photo card that flips in 3D to each practice
     ========================================================= */
  function initSkills() {
    const rows = $$(".skill-row");
    if (!rows.length) return;
    const card = $("[data-skill-card]");
    const frontImg = $("[data-skill-preview-img]");
    const frontLbl = $("[data-skill-preview]");
    const backImg = $("[data-skill-preview-back]");
    const backLbl = $("[data-skill-preview-back-label]");
    let turns = 0, current = rows[0];
    rows[0].classList.add("is-active");

    const show = row => {
      if (row === current) return;
      rows.forEach(r => r.classList.toggle("is-active", r === row));
      current = row;
      if (!card) return;
      const name = $(".skill-name", row).textContent;
      const hiddenIsBack = turns % 2 === 0;
      (hiddenIsBack ? backImg : frontImg).src = row.dataset.img;
      (hiddenIsBack ? backLbl : frontLbl).textContent = name;
      turns++;
      gsap.to(card, { rotationY: turns * 180, duration: reduceMotion ? 0 : .9, ease: "back.out(1.3)", overwrite: "auto" });
    };
    rows.forEach(row => {
      row.addEventListener("mouseenter", () => show(row));
      row.addEventListener("focus", () => show(row));
      row.addEventListener("click", () => show(row));
    });

    if (card && !reduceMotion) {
      gsap.to(card, { y: -12, duration: 2.4, ease: "sine.inOut", repeat: -1, yoyo: true });
      const stage = $(".skill-stage");
      const tiltX = gsap.quickTo(card, "rotationX", { duration: .8, ease: "power2.out" });
      const tiltZ = gsap.quickTo(card, "rotationZ", { duration: .8, ease: "power2.out" });
      window.addEventListener("pointermove", e => {
        const r = stage.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        tiltX(clamp(-dy * 18, -12, 12));
        tiltZ(clamp(dx * 6, -4, 4));
      }, { passive: true });
    }
  }

  /* =========================================================
     STORIES — the book opens and a page turns as you scroll
     ========================================================= */
  function initStories() {
    const scene = $("[data-book]");
    if (!scene) return;
    const book = $("[data-book-body]", scene);
    const cover = $("[data-cover]", scene);
    const leaf = $("[data-leaf]", scene);
    const hint = $(".book-hint", scene);
    const coverLines = $$(".book__cover-back .story-line", scene);
    const frontLines = $$(".book__leaf-front .story-line", scene);
    const backLines = $$(".book__leaf-back .story-line", scene);
    const lastLines = $$(".book__page--right .story-line", scene);

    gsap.set(cover, { z: 2 });
    gsap.set(leaf, { z: 1 });
    gsap.set([...coverLines, ...frontLines, ...backLines, ...lastLines], { opacity: 0, y: 12 });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: .8 }
    });
    const leftPage = $(".book__page--left", scene);
    gsap.set(book, { xPercent: -25, rotationX: 16 });
    gsap.set(leftPage, { opacity: 0 });
    tl.to(book, { xPercent: 0, rotationX: 8, duration: 3 }, 0)
      .to(cover, { rotationY: -178, duration: 3, ease: "power1.inOut" }, 0)
      .to(leftPage, { opacity: 1, duration: .4 }, 1.4)
      .to(coverLines, { opacity: 1, y: 0, stagger: .35, duration: .6 }, 2)
      .to(frontLines, { opacity: 1, y: 0, stagger: .4, duration: .6 }, 2.3)
      .to(leaf, { rotationY: -178, duration: 3, ease: "power1.inOut" }, 4.6)
      .set(leaf, { z: 3 }, 6.1)
      .to(backLines, { opacity: 1, y: 0, duration: .6 }, 6.4)
      .to(lastLines, { opacity: 1, y: 0, duration: .6 }, 6.8)
      .to(hint, { opacity: 0, duration: .5 }, 7)
      .to({}, { duration: .8 });
  }

  /* =========================================================
     ARCHIVE — framed photos that tilt toward you and sway
     ========================================================= */
  function initArchive() {
    const grid = $("[data-archive]");
    if (!grid) return;
    const items = $$(".archive-item", grid).map((el, i) => ({ el, rx: 0, ry: 0, trx: 0, try: 0, sway: 0, sv: 0, i }));
    let visible = false, raf = 0;

    if (!coarse) {
      items.forEach(it => {
        it.el.addEventListener("pointermove", e => {
          const r = it.el.getBoundingClientRect();
          it.try = ((e.clientX - r.left) / r.width - .5) * 16;
          it.trx = -((e.clientY - r.top) / r.height - .5) * 12;
          kick();
        });
        it.el.addEventListener("pointerleave", () => { it.trx = 0; it.try = 0; kick(); });
      });
    }

    if (!reduceMotion) {
      items.forEach(it => {
        gsap.fromTo(it.el, { rotationX: 24, y: 60, opacity: 0 }, {
          rotationX: 0, y: 0, opacity: 1, ease: "power2.out", transformPerspective: 1200,
          scrollTrigger: { trigger: it.el, start: "top 98%", end: "top 62%", scrub: .7 }
        });
      });
    }

    const step = () => {
      let energy = 0;
      const breeze = reduceMotion ? 0 : clamp(wind.v, -50, 50) * .01;
      items.forEach(it => {
        it.rx = lerp(it.rx, it.trx, .1);
        it.ry = lerp(it.ry, it.try, .1);
        it.sv += -it.sway * .03 - it.sv * .08 + breeze * (it.i % 2 ? 1 : -1);
        it.sway += it.sv;
        const media = it.el.firstElementChild;
        media.style.transform = `rotateX(${it.rx.toFixed(2)}deg) rotateY(${(it.ry + it.sway * 1.5).toFixed(2)}deg) rotateZ(${(it.sway * .5).toFixed(2)}deg)`;
        energy += Math.abs(it.rx - it.trx) + Math.abs(it.ry - it.try) + Math.abs(it.sv) + Math.abs(it.sway) * .05;
      });
      raf = visible && energy > .01 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(step); };
    gsap.ticker.add(() => { if (Math.abs(wind.v) > .5) kick(); });
    new IntersectionObserver(e => { visible = e[0].isIntersecting; kick(); }).observe(grid);
  }

  /* ---------- MUSIC ---------- */
  function initMusic() {
    const play = $(".play-button");
    const waveform = $(".waveform");
    const tracks = $$(".track");
    const nowPlaying = $("[data-now-playing]");
    const turntable = $("[data-turntable]");
    if (!play || !waveform || !tracks.length) return;

    const audio = new Audio();
    audio.preload = "none";
    audio.volume = .8;

    let current = 0;
    let playing = false;

    const setActiveTrack = () => {
      tracks.forEach((t, i) => t.classList.toggle("is-active", i === current));
      const name = $("b", tracks[current]).textContent;
      if (nowPlaying) {
        nowPlaying.hidden = !playing;
        nowPlaying.textContent = playing ? `Now playing: ${name}` : "";
      }
    };
    const setPlaying = state => {
      playing = state;
      $("span", play).textContent = playing ? "Pause" : "Play";
      $("i", play).textContent = playing ? "Ⅱ" : "▶";
      play.setAttribute("aria-label", playing ? "Pause music" : "Play music");
      waveform.style.opacity = playing ? ".8" : ".25";
      if (turntable) turntable.classList.toggle("is-playing", playing);
      gsap.killTweensOf(waveform);
      if (playing && !reduceMotion) {
        gsap.fromTo(waveform, { scaleX: .2 }, { scaleX: 1, duration: 1.2, ease: "power2.inOut", repeat: -1, yoyo: true });
      } else {
        gsap.set(waveform, { scaleX: 1 });
      }
      setActiveTrack();
    };
    const loadTrack = (i, autoplay) => {
      current = i;
      audio.src = tracks[i].dataset.track;
      setActiveTrack();
      if (autoplay) audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    };

    play.addEventListener("click", () => {
      if (playing) {
        audio.pause();
        setPlaying(false);
      } else {
        if (!audio.src) loadTrack(current, false);
        audio.play().then(() => setPlaying(true)).catch(() => {});
      }
    });
    tracks.forEach((track, i) => {
      track.addEventListener("click", () => (i === current ? play.click() : loadTrack(i, true)));
    });
    audio.addEventListener("ended", () => loadTrack((current + 1) % tracks.length, true));
    setPlaying(false);
  }

  /* ---------- FILM: the screen tips up as it comes into view ---------- */
  function initFilm() {
    const frame = $(".film-frame");
    if (!frame || reduceMotion) return;
    gsap.fromTo(frame, { rotationX: 26, scale: .88, transformPerspective: 1600 }, {
      rotationX: 0, scale: 1, ease: "none",
      scrollTrigger: { trigger: "[data-screen]", start: "top 95%", end: "top 25%", scrub: .8 }
    });
    const video = $("#film-video");
    if (video) {
      video.addEventListener("play", () => gsap.to(frame, { scale: 1.02, duration: .6 }));
      video.addEventListener("pause", () => gsap.to(frame, { scale: 1, duration: .6 }));
    }
  }

  /* ---------- CONTACT: a paper plane loops around the words ---------- */
  function initPlane() {
    const orbit = $("[data-plane]");
    if (!orbit) return;
    const plane = $(".plane", orbit);
    const title = $(".contact__title");
    let raf = 0, visible = true;
    const place = t => {
      const R = Math.min(window.innerWidth * .42, 560);
      const a = t * .55;
      const x = Math.cos(a) * R;
      const z = Math.sin(a) * R * .55;
      const y = Math.sin(a * 2) * 50 - 20;
      const dx = -Math.sin(a), dz = Math.cos(a) * .55;
      const yaw = Math.atan2(-dz, dx) * 180 / Math.PI;
      const bank = Math.cos(a * 2) * 18 - 14;
      plane.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${yaw.toFixed(1)}deg) rotateX(${bank.toFixed(1)}deg)`;
      orbit.style.zIndex = z < 0 ? "1" : "3";
      if (title) title.style.zIndex = "2";
    };
    const loop = now => {
      place(now / 1000);
      raf = visible && !reduceMotion ? requestAnimationFrame(loop) : 0;
    };
    new IntersectionObserver(e => {
      visible = e[0].isIntersecting;
      if (visible && !raf && !reduceMotion) raf = requestAnimationFrame(loop);
    }).observe(orbit.parentElement);
    place(1.2);
  }

  /* ---------- the one orchestrated entrance per page ---------- */
  function initIntro() {
    if (reduceMotion) return;
    const heroTitle = $$(".hero__title span");
    if (heroTitle.length) {
      gsap.from(heroTitle, { yPercent: 100, duration: 1.1, stagger: .1, ease: "power4.out", delay: .25 });
      gsap.from(".hero-portrait", { y: 60, rotate: 10, opacity: 0, duration: 1.2, ease: "power3.out", delay: .45 });
      gsap.from(".hero__statement, .hero__meta", { opacity: 0, y: 16, duration: .9, delay: .7 });
      return;
    }
    const title = $(".page-hero .display-title, .contact__title");
    if (title) gsap.from(title, { y: 40, opacity: 0, duration: 1.1, ease: "power3.out", delay: .1 });
  }
})();
