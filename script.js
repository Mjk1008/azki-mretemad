/* Azki bb-150 v12 — sequential transitions, PNG cars, scene 3 mirrored */

let jellyTween       = null;
let headHeartLoop    = null;
let contentBeatTween = null;
let ctaBeatTween     = null;

/*
  Car travel math (height:165px, duration:2.8s, scaleX:-1 for both):
    L→R: exits viewport at 2.8*(690/840)=2.30s after slide start
    R→L: exits viewport at 2.8*(749/840)=2.50s after slide start

  Overlap timing (0.25s overlaps for seamless feel):
    Scene 1 fades t=5.50-5.78 → car starts t=5.53 (0.25s before fade ends)
    Green car exits t=5.53+2.30=7.83 → scene 2 starts t=7.58 (0.25s before exit)
    Scene 2 fades t=13.08-13.36 → car starts t=13.11 (0.25s before fade ends)
    Silver car exits t=13.11+2.50=15.61 → scene 3 starts t=15.36 (0.25s before exit)
*/

const HH1 = [
  { id: '#hh1', dx: -28, dy: -22, rot:  38 },
  { id: '#hh2', dx:  -5, dy: -34, rot: -22 },
  { id: '#hh3', dx:  28, dy: -22, rot:  52 },
  { id: '#hh4', dx:  34, dy:   8, rot: -44 },
  { id: '#hh5', dx: -34, dy:   8, rot:  26 },
];
const HH2 = [
  { id: '#hh21', dx: -28, dy: -22, rot:  38 },
  { id: '#hh22', dx:  -5, dy: -34, rot: -22 },
  { id: '#hh23', dx:  28, dy: -22, rot:  52 },
  { id: '#hh24', dx:  34, dy:   8, rot: -44 },
  { id: '#hh25', dx: -34, dy:   8, rot:  26 },
];
const HH3 = [
  { id: '#hh31', dx: -28, dy: -22, rot:  38 },
  { id: '#hh32', dx:  -5, dy: -34, rot: -22 },
  { id: '#hh33', dx:  28, dy: -22, rot:  52 },
  { id: '#hh34', dx:  34, dy:   8, rot: -44 },
  { id: '#hh35', dx: -34, dy:   8, rot:  26 },
];

document.addEventListener('DOMContentLoaded', () => {
  fire_tag(ALL_EVENT_TYPES.VISIT_SLIDE01);
  document.getElementById('cta').addEventListener('click',
    () => fire_tag(ALL_EVENT_TYPES.CLICK1));
  document.getElementById('logo').addEventListener('click',
    () => fire_tag(ALL_EVENT_TYPES.CLICK2));
  ['mascot','mascot2','mascot3'].forEach(id => {
    document.getElementById(id).addEventListener('click',
      () => fire_tag(ALL_EVENT_TYPES.CLICK3));
  });
  buildTimeline();
});

function startHeadHearts(dirs) {
  if (headHeartLoop) headHeartLoop.kill();
  headHeartLoop = gsap.timeline({ repeat: -1 });
  dirs.forEach(({ id, dx, dy, rot }, i) => {
    const t = i * 0.20;
    headHeartLoop
      .fromTo(id,
        { scale: 0, opacity: 0, x: 0, y: 0, rotation: 0 },
        { scale: 1.5, opacity: 1, x: dx * 0.28, y: dy * 0.28, rotation: rot * 0.35,
          duration: 0.13, ease: 'back.out(5)', immediateRender: false }, t)
      .to(id,
        { scale: 0.04, opacity: 0, x: dx, y: dy, rotation: rot,
          duration: 0.52, ease: 'power3.in' }, t + 0.13);
  });
  headHeartLoop.to({}, { duration: 0.80 });
}

function startContentBeat() {
  if (contentBeatTween) contentBeatTween.kill();
  if (ctaBeatTween)     ctaBeatTween.kill();
  contentBeatTween = gsap.to(['#copy1', '#copy2', '#logo'], {
    scaleY: 1.032, duration: 0.375, ease: 'sine.inOut', yoyo: true, repeat: -1
  });
  ctaBeatTween = gsap.to('#cta', {
    scaleY: 1.09, scaleX: 1.05, duration: 0.40, ease: 'sine.inOut', yoyo: true, repeat: -1
  });
  const sh = document.getElementById('ctaShine');
  sh.classList.remove('shine-loop');
  void sh.offsetWidth;
  sh.classList.add('shine-loop');
}

function killLoops() {
  if (jellyTween)       { jellyTween.kill();       jellyTween       = null; }
  if (headHeartLoop)    { headHeartLoop.kill();     headHeartLoop    = null; }
  if (contentBeatTween) { contentBeatTween.kill();  contentBeatTween = null; }
  if (ctaBeatTween)     { ctaBeatTween.kill();      ctaBeatTween     = null; }
  document.getElementById('ctaShine').classList.remove('shine-loop');
  document.querySelectorAll('.heart').forEach(el => el.classList.remove('heartbeat-on'));
}

function resetState() {
  killLoops();
  document.body.classList.remove('mirror');
  gsap.set(['#mascotWrap','#mascotWrap2','#mascotWrap3'],
    { opacity: 0, x: -80, scaleX: 1, scaleY: 1, y: 0 });
  gsap.set('#rightPanel',  { opacity: 0, x: 0 });
  gsap.set('#flash',       { opacity: 0, scale: 0.6 });
  gsap.set('.heart',       { opacity: 0, scale: 0, rotation: 0 });
  gsap.set('.head-heart',  { opacity: 0, scale: 0, x: 0, y: 0, rotation: 0 });
  gsap.set('.head-heart2', { opacity: 0, scale: 0, x: 0, y: 0, rotation: 0 });
  gsap.set('.head-heart3', { opacity: 0, scale: 0, x: 0, y: 0, rotation: 0 });
  gsap.set(['#copy1','#copy2'], { opacity: 0, x: 0, scale: 1 });
  gsap.set('#cta',         { opacity: 0, y: 0, scale: 1 });
  gsap.set('#logo',        { opacity: 0, y: 0, scale: 1 });
  gsap.set('#carSlide',    { opacity: 0, x: 0, y: 0, scaleX: 1 });
}

/* src: which car PNG  |  goRight: true = L→R, false = R→L
   Both PNGs need scaleX:-1: green faces left (flip to face right for L→R),
   silver faces right (flip to face left for R→L). */
function slideCar(src, goRight) {
  const el = document.getElementById('carSlide');
  el.src = src;
  gsap.set('#carSlide', {
    x:      goRight ? -280 : 560,
    scaleX: -1,
    y: 0, opacity: 1
  });
  gsap.to('#carSlide', {
    x: goRight ? 560 : -280,
    duration: 2.8, ease: 'power1.inOut',
    onComplete: () => gsap.set('#carSlide', { opacity: 0, y: 0, scaleX: 1 })
  });
  /* subtle road vibration */
  gsap.to('#carSlide', {
    y: -4, duration: 0.45, ease: 'sine.inOut',
    yoyo: true, repeat: 2
  });
}

function buildTimeline() {
  resetState();
  const tl = gsap.timeline({
    onComplete: () => { fire_tag(ALL_EVENT_TYPES.LOOP); buildTimeline(); }
  });

  // ════ SCENE 1 — yellow mini  (0 – 5.50s) ════
  tl.fromTo('#rightPanel',
    { opacity: 0, x: 60 },
    { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, 0.00);
  tl.fromTo('#mascotWrap',
    { opacity: 0, x: -80 },
    { opacity: 1, x: 15, duration: 0.45, ease: 'back.out(1.3)', immediateRender: false }, 0.10);
  tl.fromTo('#flash',
    { opacity: 0, scale: 0.6 },
    { opacity: 1, scale: 1.1, duration: 0.14, ease: 'power2.out', immediateRender: false }, 0.10);
  tl.to('#flash', { opacity: 0, scale: 1.6, duration: 0.28, ease: 'power2.in' }, 0.24);
  tl.fromTo('#heart-left',
    { opacity: 0, scale: 0, rotation: -25 },
    { opacity: 1, scale: 1, rotation: 0, duration: 0.32, ease: 'back.out(2.4)', immediateRender: false }, 0.20);
  tl.fromTo('#heart-right',
    { opacity: 0, scale: 0, rotation: 25 },
    { opacity: 1, scale: 1, rotation: 0, duration: 0.32, ease: 'back.out(2.4)', immediateRender: false }, 0.28);
  tl.fromTo('#copy1',
    { opacity: 0, scale: 1.25, transformOrigin: 'right center' },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out', immediateRender: false }, 0.30);
  tl.fromTo('#copy2',
    { opacity: 0, scale: 1.25, transformOrigin: 'right center' },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out', immediateRender: false }, 0.38);
  tl.fromTo('#logo',
    { opacity: 0, scale: 0.88 },
    { opacity: 1, scale: 1, duration: 0.18, ease: 'power3.out', immediateRender: false }, 0.42);
  tl.fromTo('#cta',
    { opacity: 0, scale: 0.80 },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(1.8)', immediateRender: false }, 0.44);
  tl.call(() => {
    jellyTween = gsap.to('#mascotWrap', {
      scaleY: 1.028, scaleX: 0.980, y: -3,
      duration: 0.375, ease: 'sine.inOut', yoyo: true, repeat: -1
    });
    startHeadHearts(HH1);
    document.querySelectorAll('.heart').forEach(el => el.classList.add('heartbeat-on'));
    startContentBeat();
  }, null, 0.55);

  // ════ TRANSITION 1→2  (green car PNG, L→R) ════
  tl.call(() => killLoops(), null, 5.50);
  tl.to(['#mascotWrap','#rightPanel','#copy1','#copy2','#cta','#logo'],
    { opacity: 0, duration: 0.28, ease: 'power1.in' }, 5.50);
  tl.to(['#heart-left','#heart-right'], { opacity: 0, duration: 0.15 }, 5.50);
  tl.call(() => slideCar('car-green.png', true), null, 5.53);

  // ════ SCENE 2 — green Jeep  (t=7.58, 0.25s before green car clears) ════
  tl.call(() => {
    fire_tag(ALL_EVENT_TYPES.VISIT_SLIDE02);
    gsap.set('.head-heart2', { opacity: 0, scale: 0, x: 0, y: 0, rotation: 0 });
  }, null, 7.58);
  tl.fromTo('#rightPanel',
    { opacity: 0, x: 60 },
    { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, 7.58);
  tl.fromTo('#mascotWrap2',
    { opacity: 0, x: -80 },
    { opacity: 1, x: 5, duration: 0.45, ease: 'back.out(1.3)', immediateRender: false }, 7.68);
  tl.fromTo('#copy1',
    { opacity: 0, scale: 1.25, transformOrigin: 'right center' },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out', immediateRender: false }, 7.88);
  tl.fromTo('#copy2',
    { opacity: 0, scale: 1.25, transformOrigin: 'right center' },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out', immediateRender: false }, 7.96);
  tl.fromTo('#logo',
    { opacity: 0, scale: 0.88 },
    { opacity: 1, scale: 1, duration: 0.18, ease: 'power3.out', immediateRender: false }, 8.00);
  tl.fromTo('#cta',
    { opacity: 0, scale: 0.80 },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(1.8)', immediateRender: false }, 8.02);
  tl.call(() => {
    jellyTween = gsap.to('#mascotWrap2', {
      scaleY: 1.028, scaleX: 0.980, y: -3,
      duration: 0.375, ease: 'sine.inOut', yoyo: true, repeat: -1
    });
    startHeadHearts(HH2);
    startContentBeat();
  }, null, 8.13);

  // ════ TRANSITION 2→3  (silver car PNG, R→L) ════
  tl.call(() => killLoops(), null, 13.08);
  tl.to(['#mascotWrap2','#rightPanel','#copy1','#copy2','#cta','#logo'],
    { opacity: 0, duration: 0.28, ease: 'power1.in' }, 13.08);
  tl.call(() => slideCar('car-toosi.png', false), null, 13.11);

  // ════ SCENE 3 — toosi convertible MIRRORED  (t=15.36, 0.25s before silver car clears) ════
  tl.call(() => {
    fire_tag(ALL_EVENT_TYPES.VISIT_SLIDE03);
    document.body.classList.add('mirror');
    gsap.set('.head-heart3', { opacity: 0, scale: 0, x: 0, y: 0, rotation: 0 });
  }, null, 15.36);
  tl.fromTo('#rightPanel',
    { opacity: 0, x: -60 },
    { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, 15.36);
  tl.fromTo('#mascotWrap3',
    { opacity: 0, x: 80 },
    { opacity: 1, x: 0, duration: 0.45, ease: 'back.out(1.3)', immediateRender: false }, 15.46);
  tl.fromTo('#copy1',
    { opacity: 0, scale: 1.25, transformOrigin: 'right center' },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out', immediateRender: false }, 15.66);
  tl.fromTo('#copy2',
    { opacity: 0, scale: 1.25, transformOrigin: 'right center' },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out', immediateRender: false }, 15.74);
  tl.fromTo('#logo',
    { opacity: 0, scale: 0.88 },
    { opacity: 1, scale: 1, duration: 0.18, ease: 'power3.out', immediateRender: false }, 15.78);
  tl.fromTo('#cta',
    { opacity: 0, scale: 0.80 },
    { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(1.8)', immediateRender: false }, 15.80);
  tl.call(() => {
    jellyTween = gsap.to('#mascotWrap3', {
      scaleY: 1.028, scaleX: 0.980, y: -3,
      duration: 0.375, ease: 'sine.inOut', yoyo: true, repeat: -1
    });
    startHeadHearts(HH3);
    startContentBeat();
  }, null, 15.91);

  // Hold then loop
  tl.to({}, { duration: 2.50 }, 20.86);
}
