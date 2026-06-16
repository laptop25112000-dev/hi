const scene = document.querySelector(".scene");
const intro = document.querySelector(".intro");
const openButton = document.querySelector(".open-button");
const soundButton = document.querySelector(".sound-button");
const soundIcon = document.querySelector(".sound-icon");
const black = document.querySelector(".blackout");
const world = document.querySelector(".world");
const starLayer = document.querySelector(".star-layer");
const fireflyLayer = document.querySelector(".firefly-layer");
const petalLayer = document.querySelector(".petal-layer");
const heartLayer = document.querySelector(".heart-layer");
const teddy = document.querySelector(".teddy");
const speechBubble = document.querySelector(".speech-bubble");
const bannerWrap = document.querySelector(".banner-wrap");
const bannerFabric = document.querySelector(".banner-fabric");
const bannerText = document.querySelector(".banner-text");
const smileLine = document.querySelector(".smile-line");
const bannerHighlight = document.querySelector(".banner-highlight");

let audioContext;
let masterGain;
let muted = false;
let idleStarted = false;

const starPoints = [
  [145, 112, 2.5], [236, 186, 2], [358, 120, 3], [480, 210, 2.2],
  [620, 130, 2.7], [742, 92, 2.2], [870, 206, 3.2], [1008, 92, 2.4],
  [1216, 262, 2.6], [1314, 128, 3.1], [1094, 330, 2.1], [697, 306, 2.3],
  [288, 294, 2.8], [545, 356, 2], [932, 376, 2.8], [123, 338, 2.3],
  [1360, 320, 2.2], [1118, 74, 2.4], [403, 72, 2.1], [790, 412, 2]
];

const fireflyPoints = [
  [224, 620], [318, 560], [410, 644], [538, 578], [682, 632],
  [826, 566], [972, 630], [1088, 544], [1198, 618], [1282, 582]
];

const petalPoints = [
  [108, -40], [182, -70], [265, -30], [356, -86], [448, -42], [540, -98],
  [634, -34], [716, -74], [812, -52], [904, -104], [998, -46], [1090, -80],
  [1185, -38], [1274, -92], [1360, -58], [72, -115], [305, -138], [592, -126],
  [884, -142], [1218, -130]
];

const heartPoints = [
  [454, 760], [548, 718], [650, 748], [772, 724], [884, 762], [982, 726], [1086, 754]
];

function svgElement(name) {
  return document.createElementNS("http://www.w3.org/2000/svg", name);
}

function buildSceneElements() {
  starPoints.forEach(([x, y, r], index) => {
    const star = svgElement("circle");
    star.setAttribute("cx", x);
    star.setAttribute("cy", y);
    star.setAttribute("r", r);
    star.setAttribute("fill", "#fff8d9");
    star.setAttribute("opacity", index % 3 === 0 ? "0.85" : "0.55");
    starLayer.appendChild(star);
  });

  fireflyPoints.forEach(([x, y]) => {
    const group = svgElement("g");
    group.classList.add("firefly");
    group.setAttribute("transform", `translate(${x} ${y})`);

    const halo = svgElement("circle");
    halo.classList.add("firefly-halo");
    halo.setAttribute("r", "14");

    const core = svgElement("circle");
    core.classList.add("firefly-core");
    core.setAttribute("r", "3.8");

    group.append(halo, core);
    fireflyLayer.appendChild(group);
  });

  petalPoints.forEach(([x, y], index) => {
    const petal = svgElement("path");
    petal.setAttribute("d", "M0 -10 C12 -7 15 6 0 17 C-15 6 -12 -7 0 -10 Z");
    petal.setAttribute("transform", `translate(${x} ${y}) rotate(${index * 23})`);
    petalLayer.appendChild(petal);
  });

  heartPoints.forEach(([x, y]) => {
    const heart = svgElement("path");
    heart.setAttribute("d", "M0 22 C-34 -10 -26 -38 -6 -38 C6 -38 12 -29 18 -21 C24 -29 30 -38 42 -38 C62 -38 70 -10 36 22 L18 39 Z");
    heart.setAttribute("transform", `translate(${x} ${y}) scale(.42)`);
    heartLayer.appendChild(heart);
  });
}

function typeBannerText() {
  const text = "HI MAITREYEE";
  bannerText.textContent = "";

  [...text].forEach((letter, index) => {
    window.setTimeout(() => {
      bannerText.textContent += letter;
      playBell(520 + index * 18, 0.025);
    }, index * 120);
  });
}

function startSoundscape() {
  soundButton.hidden = false;

  if (audioContext) {
    audioContext.resume();
    return;
  }

  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.12;
  masterGain.connect(audioContext.destination);

  const windBufferSize = audioContext.sampleRate * 2;
  const noiseBuffer = audioContext.createBuffer(1, windBufferSize, audioContext.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < windBufferSize; i += 1) {
    const pseudo = Math.sin(i * 12.9898) * 43758.5453;
    data[i] = (pseudo - Math.floor(pseudo) - 0.5) * 0.36;
  }

  const wind = audioContext.createBufferSource();
  const windFilter = audioContext.createBiquadFilter();
  const windGain = audioContext.createGain();
  wind.buffer = noiseBuffer;
  wind.loop = true;
  windFilter.type = "lowpass";
  windFilter.frequency.value = 520;
  windGain.gain.value = 0.16;
  wind.connect(windFilter).connect(windGain).connect(masterGain);
  wind.start();

  schedulePiano();
  scheduleBirds();
}

function playBell(freq = 740, volume = 0.04) {
  if (!audioContext || muted) return;

  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
  osc.connect(gain).connect(masterGain);
  osc.start(now);
  osc.stop(now + 1.2);
}

function playPiano(freq, time) {
  if (!audioContext) return;

  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, time);
  filter.type = "lowpass";
  filter.frequency.value = 1400;
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(0.035, time + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 2.5);
  osc.connect(filter).connect(gain).connect(masterGain);
  osc.start(time);
  osc.stop(time + 2.6);
}

function schedulePiano() {
  const notes = [261.63, 329.63, 392, 523.25, 440, 392, 329.63];
  notes.forEach((note, index) => playPiano(note, audioContext.currentTime + 1.2 + index * 2.7));
}

function scheduleBirds() {
  [5.6, 9.8, 16.4].forEach((offset) => {
    window.setTimeout(() => {
      playBell(1160, 0.018);
      window.setTimeout(() => playBell(1380, 0.014), 120);
    }, offset * 1000);
  });
}

function toggleSound() {
  if (!masterGain) return;
  muted = !muted;
  masterGain.gain.value = muted ? 0 : 0.12;
  soundButton.classList.toggle("is-muted", muted);
  soundIcon.textContent = muted ? "×" : "♪";
}

function missingGsapNotice() {
  const notice = document.createElement("div");
  notice.className = "gsap-missing";
  notice.textContent = "GSAP could not load. Connect to the internet and reopen this file for the full animation.";
  scene.appendChild(notice);
}

function animateAmbient(gsap) {
  gsap.to(".cloud-a", { x: 96, duration: 34, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".cloud-b", { x: -110, duration: 39, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".cloud-c", { x: 76, duration: 31, repeat: -1, yoyo: true, ease: "sine.inOut" });

  gsap.to(".grass-blade", {
    rotation: 5,
    duration: 1.9,
    repeat: -1,
    yoyo: true,
    stagger: 0.14,
    ease: "sine.inOut"
  });

  gsap.to(".firefly", {
    x: (index) => [18, -14, 24, -20, 16, -22, 18, -18, 22, -16][index],
    y: (index) => [-22, -14, 18, -20, 14, -16, 20, -22, 16, -18][index],
    opacity: 0.45,
    duration: 2.4,
    repeat: -1,
    yoyo: true,
    stagger: 0.18,
    ease: "sine.inOut"
  });

  gsap.to(".star-layer circle", {
    scale: 1.45,
    opacity: 1,
    duration: 1.8,
    repeat: -1,
    yoyo: true,
    stagger: 0.08,
    ease: "sine.inOut"
  });

  gsap.to(".petal-layer path", {
    x: (index) => [-90, 130, -70, 115, -130, 84, -96, 118, -75, 124, -108, 80, -70, 120, -98, 76, -122, 95, -82, 116][index],
    y: 1010,
    rotation: (index) => 260 + index * 31,
    duration: (index) => 10 + (index % 6) * 1.15,
    repeat: -1,
    stagger: 0.28,
    ease: "none"
  });
}

function startIdle(gsap) {
  if (idleStarted) return;
  idleStarted = true;

  gsap.to(teddy, { y: -7, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".head-group", { y: -4, duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".eye", { scaleY: 0.08, duration: 0.08, repeat: -1, repeatDelay: 3.4, yoyo: true, ease: "none" });
  gsap.to(".ear", { rotation: 2.8, duration: 1.8, repeat: -1, yoyo: true, stagger: 0.18, ease: "sine.inOut" });
  gsap.to(".tail", { rotation: 11, duration: 0.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".arm-right", { rotation: -32, duration: 1.25, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(bannerWrap, { y: -8, duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".heart-layer path", {
    y: -190,
    opacity: 0,
    duration: 5.8,
    repeat: -1,
    stagger: 0.55,
    ease: "power1.out"
  });
}

function startFilm() {
  const gsap = window.gsap;
  if (!gsap) {
    missingGsapNotice();
    return;
  }

  scene.classList.add("is-open");
  intro.classList.add("is-hidden");
  startSoundscape();

  gsap.set([world, ".moon-group", ".mist", ".star-layer", ".firefly-layer"], { opacity: 0 });
  gsap.set(teddy, { xPercent: -50, x: "-118vw", y: 0, rotation: 0 });
  gsap.set([".leg-left", ".leg-right", ".arm-left", ".arm-right", ".head-group", ".eye", ".tail"], {
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    transformOrigin: "center center"
  });
  gsap.set(".blush", { opacity: 0 });
  gsap.set(".notice-sparkle", { opacity: 0, scale: 0.3 });
  gsap.set(".portal", { opacity: 0, scaleX: 0.18, transformOrigin: "center center" });
  gsap.set(speechBubble, { opacity: 0, y: 20, scale: 0.82, xPercent: -50 });
  gsap.set(bannerWrap, { opacity: 0, y: 36, xPercent: -50 });
  gsap.set(bannerFabric, { scaleX: 0.04 });
  gsap.set([".rod-left", ".rod-right"], { opacity: 0, y: 20 });
  gsap.set(smileLine, { opacity: 0, y: 14, xPercent: -50 });
  gsap.set(".heart-layer", { opacity: 0 });
  gsap.set(".heart-layer path", { opacity: 0 });
  bannerText.textContent = "";

  animateAmbient(gsap);

  const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

  tl
    // Scene 1: black opens into the living night.
    .to(black, { opacity: 0, duration: 1.4, ease: "power2.out" }, 0)
    .to(world, { opacity: 1, duration: 1.2 }, 0.25)
    .to(".firefly-layer", { opacity: 1, duration: 1.2 }, 0.45)
    .to(".moon-group", { opacity: 1, duration: 1.5 }, 0.9)
    .to(".star-layer", { opacity: 1, duration: 1.2 }, 1.1)
    .to(".mist", { opacity: 1, duration: 1.4 }, 1.7)
    .to(world, { scale: 1.055, duration: 3.8, ease: "power1.inOut" }, 0.2)
    .to(".portal", { opacity: 1, scaleX: 1, duration: 0.75, ease: "expo.out" }, 3.25)

    // Scene 2: the teddy walks in with a real walk cycle.
    .to(teddy, { x: 0, duration: 4.0, ease: "power2.out" }, 4.0)
    .to(".leg-left", { rotation: 16, duration: 0.26, repeat: 13, yoyo: true, ease: "sine.inOut" }, 4.0)
    .to(".leg-right", { rotation: -16, duration: 0.26, repeat: 13, yoyo: true, ease: "sine.inOut" }, 4.0)
    .to(".arm-left", { rotation: -13, duration: 0.28, repeat: 12, yoyo: true, ease: "sine.inOut" }, 4.04)
    .to(".arm-right", { rotation: 13, duration: 0.28, repeat: 12, yoyo: true, ease: "sine.inOut" }, 4.04)
    .to(teddy, { y: -8, duration: 0.26, repeat: 13, yoyo: true, ease: "sine.inOut" }, 4.0)
    .to(".head-group", { y: -5, duration: 0.26, repeat: 13, yoyo: true, ease: "sine.inOut" }, 4.0)
    .to(".grass-step-left", { scaleY: 0.72, duration: 0.12, repeat: 5, yoyo: true }, 4.5)
    .to(".grass-step-right", { scaleY: 0.72, duration: 0.12, repeat: 5, yoyo: true }, 4.75)
    .to(".portal", { opacity: 0, scaleX: 0.2, duration: 0.55 }, 7.35)

    // Scene 3: teddy looks around.
    .to(".head-group", { rotation: -10, x: -4, duration: 0.45 }, 8.05)
    .to(".head-group", { rotation: 10, x: 4, duration: 0.45 }, 8.75)
    .to(".head-group", { rotation: 0, y: -12, duration: 0.45, ease: "back.out(1.4)" }, 9.45)
    .to(".mouth", { strokeWidth: 7, duration: 0.25, yoyo: true, repeat: 1 }, 9.9)
    .to(".head-group", { y: 0, duration: 0.45 }, 10.35)

    // Scene 4: notices the viewer and waves.
    .to(".eye", { scaleX: 1.22, scaleY: 1.22, duration: 0.28, ease: "back.out(2)" }, 10.9)
    .to(".notice-sparkle", { opacity: 1, scale: 1, duration: 0.34, ease: "back.out(2)" }, 11.0)
    .to(".head-group", { rotation: -7, duration: 0.36, ease: "back.out(1.6)" }, 11.25)
    .to(".blush", { opacity: 1, duration: 0.38 }, 11.35)
    .to(".arm-right", { rotation: -58, duration: 0.42, ease: "back.out(1.6)" }, 11.8)
    .to(".arm-right", { rotation: 20, duration: 0.52, repeat: 5, yoyo: true, ease: "sine.inOut" }, 12.2)

    // Scene 5: speech bubble.
    .to(speechBubble, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.7)" }, 14.0)
    .call(() => playBell(880, 0.04), null, 14.05)
    .to(speechBubble, { opacity: 0, y: -16, scale: 0.92, duration: 0.5 }, 15.55)

    // Scene 6: searches behind back, pulls out fabric banner.
    .to(".arm-left", { rotation: 62, duration: 0.38, ease: "back.out(1.4)" }, 15.95)
    .to(".arm-right", { rotation: -22, duration: 0.38 }, 16.05)
    .to(".head-group", { rotation: 6, duration: 0.28, repeat: 3, yoyo: true, ease: "sine.inOut" }, 16.28)
    .to(bannerWrap, { opacity: 1, y: 0, duration: 0.48, ease: "back.out(1.4)" }, 17.25)
    .to([".rod-left", ".rod-right"], { opacity: 1, y: 0, duration: 0.35, stagger: 0.06 }, 17.3)
    .to(bannerFabric, { scaleX: 1, duration: 1.25, ease: "elastic.out(1, .72)" }, 17.58)
    .to(bannerHighlight, { x: "135%", duration: 1.0, ease: "power2.inOut" }, 18.05)

    // Scene 7 and 8: letters write themselves, then proud point.
    .call(typeBannerText, null, 18.8)
    .to(".heart-layer", { opacity: 1, duration: 0.3 }, 19.0)
    .to(".heart-layer path", { opacity: 0.85, y: -120, duration: 2.6, stagger: 0.16, ease: "power2.out" }, 19.0)
    .to(".star-layer circle", { scale: 1.9, duration: 0.26, repeat: 5, yoyo: true, stagger: 0.02 }, 19.15)
    .to(smileLine, { opacity: 1, y: 0, duration: 0.8 }, 20.25)
    .to(".arm-right", { rotation: -74, duration: 0.48, ease: "back.out(1.7)" }, 20.55)
    .to(".head-group", { rotation: -4, duration: 0.36 }, 20.65)
    .call(() => startIdle(gsap), null, 21.35);
}

buildSceneElements();
openButton.addEventListener("click", startFilm, { once: true });
soundButton.addEventListener("click", toggleSound);
