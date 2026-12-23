/* The button, the penguin.yaml panel, the footer status and the animation loop. */
function startPenguin() {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const nav = $('nav');
  const canvas = $('penguin-canvas');
  const heroStage = $('hero-stage');
  const contactStage = $('contact-stage');
  const headline = document.querySelector('.hero h1');
  const panel = $('penguin-panel');
  const settings = $('penguin-settings');
  const message = $('penguin-message');
  const live = $('penguin-live');
  const status = $('penguin-status');
  const restoreButton = $('penguin-restore');
  const dock = $('penguin-dock');
  const toggle = $('penguin-toggle');
  const resetButton = $('penguin-reset');
  const pauseButton = $('penguin-pause');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let renderer = createRenderer(canvas);
  if (!renderer) {
    heroStage.hidden = contactStage.hidden = status.hidden = true;
    return;
  }

  const copy = JSON.parse(panel.dataset.copy);
  const ORIGINAL = {
    replicas: '1',
    stones: '1',
    eyes: '2',
    visible: 'true',
    gravity: 'true',
    upright: 'true',
  };
  const ALTERED = {
    replicas: '2',
    stones: '3',
    eyes: '3',
    visible: 'false',
    gravity: 'false',
    upright: 'false',
  };
  const KEYS = Object.keys(ORIGINAL);
  /* a 1440p window at 2x, about what integrated graphics can still draw at 30 fps */
  const MAX_PIXELS = 15e6;

  const isChanged = (state, key) => state[key] !== ORIGINAL[key];
  const flipped = (state, key) => (isChanged(state, key) ? ORIGINAL[key] : ALTERED[key]);

  /* `current` is on screen; `next` is what it wipes to */
  let current = { ...ORIGINAL };
  let next = null;
  let afterWipe = null;
  let wipe = 0;
  let wipeStart = 0;
  let seed = 1;

  let width = 0;
  let height = 0;
  let density = 2;
  let stacked = false; // one column, penguin under the words
  let place = 'hero';
  let fitLeft = 0;
  let fitRight = 1e4;
  let camera = null;
  let colors;

  let paused = reducedMotion.matches;
  let tabVisible = true;
  let onScreen = true;
  let frame = 0;
  let lastFrame = 0;
  let resolution = 1;
  let slowFrames = 0;
  let gaveUp = false;
  let time = 0;
  let veil = 0;
  let still = 0;
  let hold = 1;
  const look = { x: 0.2, y: 0, mx: 0.2, my: 0, tx: 0.2, ty: 0, px: 0, py: 0, at: -9e9 };
  const blink = { next: 3000, open: 1 };

  let open = false;
  let everChanged = false;

  const calm = () => reducedMotion.matches || paused;

  function readColors() {
    const style = getComputedStyle(root);
    const rgb = (name) => {
      const hex = style.getPropertyValue(name).trim();
      return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    };
    colors = {
      uBg: rgb('--bg'),
      uInk: rgb('--text'),
      uMoss: rgb('--moss'),
    };
  }

  function resize() {
    const stage = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    width = stage.width;
    height = stage.height;
    density = dpr < 1.5 ? Math.min(2, dpr * 2) : Math.min(dpr, 2.5);
    density = Math.min(density, Math.sqrt(MAX_PIXELS / Math.max(1, width * height))) * resolution;
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    stacked = window.innerWidth <= 1100;
    if (!stacked && place === 'hero') {
      const words = document.createRange();
      words.selectNodeContents(headline);
      fitLeft = words.getBoundingClientRect().right - stage.left + 14;
      fitRight = dock.getBoundingClientRect().left - stage.left - 12;
    }
  }

  const sceneOf = (state) => ({
    uStones: +state.stones,
    uFlip: state.upright === 'false' ? 1 : 0,
    uThird: state.eyes === '3' ? 1 : 0,
    uGap: stacked ? 0.95 : 1.42,
    uLift:
      state.gravity === 'false'
        ? (state.stones === '3' ? 0.17 : 0.42) + 0.03 * Math.sin(time * 0.8)
        : 0,
    uTwin: state.replicas - 1,
    uYaw: look.x,
    uPitch: look.y,
    uTilt: 0.022 * Math.sin(time * 0.55),
    uSlip: 0.03 * Math.sin(time * 0.55 - 0.7),
    uBlink: blink.open,
    uT: time,
  });
  const goneness = (state) => (state.visible === 'false' ? hold : 0);

  function cameraTarget(atContact) {
    const twins = current.replicas === '2' || (next && next.replicas === '2');
    const side = twins ? (stacked ? 0.46 : atContact ? 0.56 : 0) : 0;
    return atContact ? { zoom: 3.2, pan: [side, 2.01] } : { zoom: 3.85, pan: [side, 1.67] };
  }

  function paint(dt = 0) {
    if (!width) return;
    const atContact = place === 'contact';
    const light = colors.uBg[1] > colors.uInk[1] ? 1 : 0;
    /* .482 and .264: width of the penguin and half width of its wings, per unit of height */
    const boxHeight =
      atContact || stacked
        ? height
        : Math.min(height * 0.95, 850, Math.max(420, (fitRight - fitLeft) / 0.482));
    const boxWidth = boxHeight * 1.18;
    const x = stacked
      ? (width - boxWidth) / 2
      : atContact
        ? width - boxWidth + 10
        : Math.min(width * 0.685, width / 2 + 330, fitRight - boxHeight * 0.264) - boxWidth / 2;
    const y = atContact || stacked ? 0 : (height - boxHeight) / 2 + 22;

    const target = cameraTarget(atContact);
    if (!camera || camera.atContact !== atContact || calm()) {
      camera = { ...target, atContact };
    } else {
      const k = 1 - Math.exp(-dt * 5);
      camera.zoom += (target.zoom - camera.zoom) * k;
      camera.pan = camera.pan.map((v, i) => v + (target.pan[i] - v) * k);
    }

    const view = { uZoom: camera.zoom, uPan: camera.pan };
    const scale = resolution * (density > 1.4 ? 1.15 : 1);
    const w = Math.round(boxWidth * scale);
    const h = Math.round(boxHeight * scale);
    renderer.scene(0, w, h, { ...view, ...sceneOf(current) });
    if (next) renderer.scene(1, w, h, { ...view, ...sceneOf(next) });
    renderer.lines(
      {
        uBox: [boxWidth, boxHeight],
        uPos: [x, y],
        uDpr: density,
        uPitch: 6,
        uT: time,
        uSplit: 0,
        uWipe: wipe,
        uSeed: seed,
        uLight: light,
        uFade: stacked ? -width : width * 0.36,
        uCalm: 1,
        uAmp: atContact ? 120 : 96,
        uVeil: 0.78,
        uVeilA: 0.012,
        uVeilP: veil,
        uRoll: 0,
        uGone: goneness(current),
        uGoneB: goneness(next || current),
        uKeepEyes: 1,
        uEye: 1,
        uSeam: 0,
        ...colors,
      },
      !next,
    );
  }

  function startWipe(done) {
    seed++;
    afterWipe = done;
    if (calm() || !onScreen) {
      wipe = 1;
      afterWipe = null;
      done();
      paint();
    } else {
      wipe = 0.001;
      wipeStart = performance.now();
      kick();
    }
  }

  function finishWipe() {
    if (!afterWipe) return;
    const done = afterWipe;
    afterWipe = null;
    wipe = 1;
    done();
  }

  function changeTo(state, text) {
    finishWipe();
    next = state;
    hold = 1;
    still = 0;
    startWipe(() => {
      current = next;
      next = null;
      wipe = 0;
      render();
      paint();
    });
    message.textContent = text;
    render();
  }

  function pick(key) {
    finishWipe();
    const value = flipped(current, key);
    live.textContent = `${key} is now ${value}`;
    changeTo(
      { ...current, [key]: value },
      (isChanged(current, key) ? copy.undone : copy.changes)[key],
    );
  }

  function reset() {
    live.textContent = `Reset. ${copy.reset}`;
    changeTo({ ...ORIGINAL }, copy.reset);
  }

  /* on phones the penguin can be off screen while its controls are in reach */
  const inView =
    (action) =>
    (...args) => {
      const gap = heroStage.getBoundingClientRect().top - nav.offsetHeight;
      if (!stacked || gap > -24) return action(...args);
      window.scrollBy({ top: gap, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      setTimeout(() => action(...args), reducedMotion.matches ? 0 : 420);
    };

  const rows = {};
  for (const item of settings.children) {
    const key = item.dataset.key;
    const button = item.querySelector('button');
    rows[key] = { item, button, value: item.querySelector('.value') };
    button.addEventListener(
      'click',
      inView(() => pick(key)),
    );
  }

  function describe(state) {
    return [
      `${state.replicas === '2' ? 'Two penguins' : 'A penguin'} drawn in fine horizontal lines`,
      state.eyes === '3' && ', with three eyes',
      state.upright === 'false' && ', its head upside down',
      state.visible === 'false' && ', invisible except for the eyes, feet and stones',
      state.stones === '3' ? ', three stones' : ', one stone',
      state.gravity === 'false' ? ' floating above its head' : ' balanced on its head',
    ]
      .filter(Boolean)
      .join('');
  }

  function render() {
    const state = next || current;
    for (const key of KEYS) {
      const { item, button, value } = rows[key];
      item.className = isChanged(state, key) ? 'changed' : '';
      value.textContent = state[key];
      button.setAttribute('aria-label', `${key}, ${state[key]}. Change to ${flipped(state, key)}`);
    }
    root.dataset.gravity = state.gravity;
    canvas.setAttribute('aria-label', describe(state));

    const changes = KEYS.filter((key) => isChanged(state, key)).length;
    if (changes) everChanged = true;
    status.textContent = changes
      ? copy.status.changed[changes - 1]
      : everChanged
        ? copy.status.restored
        : copy.status.untouched;
    restoreButton.hidden = !changes;

    resetButton.hidden = !changes;
    toggle.textContent = open
      ? copy.button.open
      : changes
        ? copy.button.touched
        : copy.button.closed;
  }

  function setOpen(value) {
    open = value;
    toggle.setAttribute('aria-expanded', String(open));
    dock.classList.toggle('open', open);
    dock.classList.remove('nudge');
    if (open && !everChanged) message.textContent = copy.opened;
    render();
    if (open && stacked) {
      setTimeout(
        () =>
          dock.scrollIntoView({
            block: 'nearest',
            behavior: reducedMotion.matches ? 'instant' : 'smooth',
          }),
        reducedMotion.matches ? 0 : 260,
      );
    }
  }

  function renderPause() {
    pauseButton.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion');
    pauseButton
      .querySelector('path')
      .setAttribute('d', paused ? 'M3 1l9 6-9 6z' : 'M2 1h3.5v12H2zM8.5 1H12v12H8.5z');
  }

  toggle.addEventListener('click', () => setOpen(!open));
  resetButton.addEventListener('click', () => {
    reset();
    toggle.focus({ preventScroll: true });
  });
  restoreButton.addEventListener('click', () => {
    /* the button is about to hide: keep its space, and give focus somewhere to go */
    restoreButton.classList.add('hold');
    status.tabIndex = -1;
    status.focus({ preventScroll: true });
    reset();
  });
  pauseButton.addEventListener('click', () => {
    finishWipe();
    paused = !paused;
    renderPause();
    kick();
  });
  dock.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !open) return;
    setOpen(false);
    toggle.focus({ preventScroll: true });
  });

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      still = 0;
      const box = canvas.getBoundingClientRect();
      const centre = box.left + box.width * (stacked ? 0.5 : 0.665);
      const dx = ((event.clientX - centre) / window.innerWidth) * 1.3;
      const dy = ((event.clientY - box.top - box.height * 0.4) / window.innerHeight) * 0.45;
      look.px = Math.max(-0.75, Math.min(0.75, dx));
      look.py = Math.max(-0.16, Math.min(0.22, dy));
      look.at = performance.now();
    },
    { passive: true },
  );
  window.addEventListener('scroll', () => (still = 0), { passive: true });

  function animate(now, dt) {
    time += dt;
    veil += dt * 0.55;

    const following = now - look.at < 3500;
    look.tx = following ? look.px : stacked ? 0 : -0.12;
    look.ty = following ? look.py : 0;
    /* eased twice, so the head starts late and soft */
    const k0 = 1 - Math.exp(-dt * 7);
    const k = 1 - Math.exp(-dt * 4.5);
    look.mx += (look.tx - look.mx) * k0;
    look.my += (look.ty - look.my) * k0;
    look.x += (look.mx - look.x) * k;
    look.y += (look.my - look.y) * k;

    blink.next -= dt * 1000;
    if (blink.next < 0) {
      blink.open = blink.next > -130 ? 0.05 : 1;
      if (blink.next < -130) blink.next = 3500 + Math.random() * 5000;
    }

    still += dt;
    const target = still > 2 ? 0 : 1;
    hold +=
      Math.sign(target - hold) * Math.min(Math.abs(target - hold), dt * (target ? 1.6 : 0.42));
  }

  function tick(now) {
    frame = 0;
    if (!onScreen || !tabVisible) return;
    const wiping = !!afterWipe;
    if (!wiping && now - lastFrame < 30) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const gap = now - lastFrame;
    const dt = Math.min(0.08, gap / 1000);
    lastFrame = now;

    /* slow GPU: draw everything at a lower resolution, and hold still if that is not enough */
    if (gap > 45) {
      slowFrames += gap > 200 ? 4 : 1;
      if (slowFrames > 12) {
        slowFrames = 0;
        if (resolution > 0.56) {
          resolution -= 0.15;
          resize();
        } else if (gap > 80 && !paused && !gaveUp) {
          gaveUp = paused = true;
          renderPause();
        }
      }
    } else {
      slowFrames = Math.max(0, slowFrames - 1);
    }

    if (wiping) {
      wipe = Math.min(1, (now - wipeStart) / 620);
      if (wipe >= 1) finishWipe();
    }
    if (!paused) animate(now, dt);
    paint(dt);
    if (!paused || afterWipe) frame = requestAnimationFrame(tick);
  }

  function kick() {
    if (frame) return;
    lastFrame = performance.now() - 31;
    frame = requestAnimationFrame(tick);
  }

  const refit = () => {
    resize();
    paint();
  };

  dock.hidden = false;
  readColors();
  renderPause();
  render();
  resize();
  document.fonts.ready.then(refit);
  new ResizeObserver(refit).observe(heroStage);
  new MutationObserver(() => {
    readColors();
    paint();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* the stone rocks once when it comes into view, until someone has pressed it */
  new IntersectionObserver(
    ([entry]) => dock.classList.toggle('nudge', entry.isIntersecting && !open && !everChanged),
    { threshold: 1 },
  ).observe(toggle);

  /* the one canvas moves to whichever stage is on screen */
  const inViewport = new Map();
  const stageObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) inViewport.set(entry.target, entry.isIntersecting);
    if (!inViewport.get(contactStage)) restoreButton.classList.remove('hold');
    const visible = inViewport.get(heroStage)
      ? 'hero'
      : inViewport.get(contactStage)
        ? 'contact'
        : null;
    onScreen = !!visible;
    if (!visible) {
      finishWipe();
      return;
    }
    if (visible !== place) {
      place = visible;
      (visible === 'hero' ? heroStage : contactStage).append(canvas);
      resize();
    }
    paint();
    kick();
  });
  stageObserver.observe(heroStage);
  stageObserver.observe(contactStage);

  document.addEventListener('visibilitychange', () => {
    tabVisible = !document.hidden;
    if (tabVisible) kick();
  });
  reducedMotion.addEventListener('change', () => {
    paused = reducedMotion.matches;
    renderPause();
    kick();
  });

  /* phones drop the context of a background tab */
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => {
    renderer = createRenderer(canvas);
    paint();
  });

  paint();
  kick();
}
