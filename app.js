/* Paw Quest · Unit 2 · Animal World — all behaviour.
   Plain JS, no frameworks, no network. Content lives in data.js (window.UNIT) and art.js (window.PART_ART). */
"use strict";
(() => {
  // ---------- tiny helpers ----------
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const shuffled = list => {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  const cap = text => text.charAt(0).toUpperCase() + text.slice(1);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const screen = $("#screen");

  // The manifest cannot be fetched from file:// (CORS), so only link it when served over http(s).
  if (location.protocol !== "file:") {
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = "manifest.webmanifest";
    document.head.append(link);
  }

  const U = window.UNIT;
  if (!U || !Array.isArray(U.bodyParts) || !Array.isArray(U.animals)) {
    screen.innerHTML = '<div class="panel center"><h1>Oops!</h1><p>The game content (data.js) could not be loaded. Please reload the page.</p></div>';
    return;
  }
  const slug = window.slug || (text => text.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
  const ART = window.PART_ART || {};
  const parts = U.bodyParts;
  const groups = U.groups;
  const partById = Object.fromEntries(parts.map(p => [p.id, p]));
  const groupById = Object.fromEntries(groups.map(g => [g.id, g]));
  const animals = U.animals.filter(a => groupById[a.group]).map(a => ({
    ...a, has: (a.has || []).filter(id => partById[id]), hasnt: (a.hasnt || []).filter(id => partById[id]),
  }));
  const animalById = Object.fromEntries(animals.map(a => [a.id, a]));
  const clipSet = new Set(U.clips || []);
  const canPlay = text => clipSet.has(text);

  // Sentence templates (identical to the ones data.js turns into clips).
  const hasLine = p => `It's got ${p.phrase}.`;
  const hasntLine = p => `It hasn't got ${p.phrase}.`;
  const askLine = p => `Has it got ${p.phrase}?`;
  const isItLine = a => `Is it ${a.article} ${a.name}?`;
  const spellLine = p => `How do you spell '${p.word}'?`;
  const named = a => `${a.article} ${a.name}`;

  // Every has / hasn't fact as { a, p, yes }.
  const facts = animals.flatMap(a => [
    ...a.has.map(id => ({ a, p: partById[id], yes: true })),
    ...a.hasnt.map(id => ({ a, p: partById[id], yes: false })),
  ]);
  const factKey = f => `${f.p.id}${f.yes ? "+" : "-"}`;

  const CHEERS = ["Roar-some!", "Paw-fect!", "Claw-some!", "Grrreat!", "Tiger-tastic!", "Wild work!", "Super star!", "Jungle genius!"];
  const OOPS = ["Nearly! Try again soon!", "Good try! Here's the answer:", "Oops! Look closely:", "Almost! Remember this one:"];
  const GREETINGS = ["Hi, explorer! Ready for a jungle adventure?", "Roar! Let's learn about animals!", "Pick a game. I'll cheer for you!", "Every 5 stars wins a new sticker!", "Has a tiger got whiskers? Yes, it has!"];

  // ---------- normalising typed answers ----------
  const tidy = value => String(value).replace(/[‘’ʼ`´]/g, "'").trim().toLowerCase().replace(/\s+/g, " ");
  const normalWord = value => tidy(value);
  const normalSentence = value => tidy(value)
    .replace(/\s+([.,!?])/g, "$1")
    .replace(/\.$/, "")
    .replace(/\bhas not\b/g, "hasn't")
    .replace(/^it has got\b/, "it's got")
    .trim();

  // ---------- riddles ----------
  const contradicts = (b, clue) => clue.yes ? b.hasnt.includes(clue.p.id) : b.has.includes(clue.p.id);
  function buildRiddle(a, tries = 40) {
    for (let t = 0; t < tries; t++) {
      const nYes = Math.min(a.has.length, 2 + (Math.random() < 0.5 ? 1 : 0));
      const nNo = Math.min(a.hasnt.length, Math.max(1, (Math.random() < 0.5 ? 3 : 4) - nYes));
      const clues = [
        ...shuffled(a.has).slice(0, nYes).map(id => ({ p: partById[id], yes: true })),
        ...shuffled(a.hasnt).slice(0, nNo).map(id => ({ p: partById[id], yes: false })),
      ];
      if (clues.length < 2) continue;
      // Every distractor must contradict at least one clue, so exactly one card is right.
      const ranked = shuffled(animals.filter(b => b !== a && b.emoji !== a.emoji))
        .map(b => ({ b, n: clues.filter(c => contradicts(b, c)).length }))
        .filter(x => x.n > 0)
        .sort((x, y) => x.n - y.n);
      if (ranked.length < 3) continue;
      const distractors = shuffled(ranked.slice(0, 6)).slice(0, 3).map(x => x.b);
      return { clues: clues.map(c => ({ ...c, text: c.yes ? hasLine(c.p) : hasntLine(c.p) })), options: shuffled([a, ...distractors]) };
    }
    return null;
  }
  const riddleAnimals = animals.filter(a => buildRiddle(a, 80));

  // ---------- art ----------
  const art = (p, cls = "art") => `<div class="${cls}" aria-hidden="true">${ART[p.id] || `<span class="art-emoji">${esc(p.emoji)}</span>`}</div>`;
  const sayButtons = (text, label = "Listen", slowToo = true) => canPlay(text)
    ? `<button type="button" class="say" data-say="${esc(text)}" aria-label="${esc(`${label}: ${text}`)}">🔊</button>${slowToo ? `<button type="button" class="say" data-say="${esc(text)}" data-slow="1" aria-label="${esc(`Slowly: ${text}`)}">🐢</button>` : ""}`
    : "";

  // ---------- game modes ----------
  // Each mode: items() -> mastery keys; make(key) -> question data; stage/answers -> HTML;
  // prompt(q) -> clips to play when the question appears; check(q, value) -> boolean;
  // feedback(q, ok, value) -> { html, say }; label(q) -> text for "practise again" lists.
  const MODES = {
    zoom: {
      title: "Zoom Detective", icon: "🔍", colour: "#4dabf7", blurb: "What's in the magnifying glass?",
      tip: "Look closely! Which body part is it?",
      items: () => parts.map(p => p.id),
      make: key => {
        const p = partById[key];
        return { p, options: shuffled([p, ...shuffled(parts.filter(o => o !== p)).slice(0, 3)]), ox: 30 + Math.round(Math.random() * 40), oy: 30 + Math.round(Math.random() * 40) };
      },
      stage: q => `<div class="lens-wrap"><div class="lens" style="--tint:${esc(q.p.tint)}"><div class="lens-art" style="transform-origin:${q.ox}% ${q.oy}%">${art(q.p)}</div></div></div>`,
      answers: q => `<div class="answers grid-2">${q.options.map(o => `<button type="button" class="answer" data-answer="${esc(o.id)}">${esc(o.word)}</button>`).join("")}</div>`,
      prompt: () => [],
      check: (q, value) => value === q.p.id,
      feedback: q => ({ html: `${art(q.p, "mini")}<b>${esc(q.p.word)}</b>${sayButtons(q.p.word)}`, say: [q.p.word] }),
      reveal: () => $(".lens")?.classList.add("reveal"),
      label: q => q.p.word,
    },
    spell: {
      title: "Spelling Bee", icon: "🐝", colour: "#fcc419", blurb: "How do you spell 'beak'?",
      tip: "Listen, then tap the letters or type the word.",
      items: () => parts.map(p => p.id),
      make: key => {
        const p = partById[key];
        let letters = shuffled(p.word.split(""));
        for (let i = 0; i < 5 && letters.join("") === p.word; i++) letters = shuffled(letters);
        return { p, letters };
      },
      stage: q => `<div class="spell-top">${art(q.p, "pic")}<div><p class="prompt small">How do you spell it?</p><div class="say-row">${sayButtons(q.p.word, "Hear the word")}</div></div></div>
        <form class="type-row" id="type-form" autocomplete="off"><label class="sr-only" for="typed">Your spelling</label>
          <input id="typed" class="typed" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" placeholder="Tap the letters…" maxlength="20">
          <button type="button" class="btn icon-btn" data-act="back" aria-label="Delete last letter">⌫</button></form>
        <div class="tiles">${q.letters.map((l, i) => `<button type="button" class="tile" data-tile="${i}">${esc(l)}</button>`).join("")}</div>`,
      answers: () => `<div class="answers grid-2">${round.exam ? "" : '<button type="button" class="btn hint" data-act="hint">💡 Hint</button>'}<button type="button" class="btn go${round.exam ? " wide" : ""}" data-act="check">✔ Check</button></div>`,
      prompt: q => [spellLine(q.p), q.p.word],
      check: (q, value) => normalWord(value) === q.p.word,
      feedback: q => ({ html: `<b class="spelled">${q.p.word.split("").map(esc).join(" ")}</b>${sayButtons(q.p.word)}`, say: [q.p.word] }),
      label: q => q.p.word,
    },
    has: {
      title: "Has it got…?", icon: "✅", colour: "#51cf66", blurb: "Yes, it has. / No, it hasn't.",
      tip: "Look at the animal. Answer the question!",
      items: () => [...new Set(facts.map(factKey))],
      make: key => {
        const f = pick(facts.filter(x => factKey(x) === key));
        return { a: f.a, p: f.p, yes: f.yes };
      },
      stage: q => `<div class="animal-big" aria-hidden="true">${esc(q.a.emoji)}</div>
        <p class="animal-name">${esc(named(q.a))}${sayButtons(q.a.name, "Hear the animal", false)}</p>
        <div class="ask">${art(q.p, "mini")}<h2 class="prompt">${esc(askLine(q.p))}</h2></div><div class="say-row">${sayButtons(askLine(q.p), "Hear the question")}</div>`,
      answers: () => `<div class="answers grid-2 tall"><button type="button" class="answer yes" data-answer="yes"><span aria-hidden="true">👍</span> Yes, it has.</button><button type="button" class="answer no" data-answer="no"><span aria-hidden="true">👎</span> No, it hasn't.</button></div>`,
      prompt: q => [askLine(q.p)],
      check: (q, value) => (value === "yes") === q.yes,
      feedback: q => {
        const short = q.yes ? "Yes, it has." : "No, it hasn't.";
        const line = q.yes ? hasLine(q.p) : hasntLine(q.p);
        return { html: `<b>${esc(short)}</b> <span>${esc(q.a.emoji)} ${esc(line)}</span>${sayButtons(line, "Listen", false)}`, say: [short, line] };
      },
      label: q => `${q.a.emoji} ${askLine(q.p)} (${q.a.name})`,
    },
    riddle: {
      title: "Animal Riddles", icon: "🧩", colour: "#cc5de8", blurb: "Who am I? Read the clues!",
      tip: "Read the clues. Who am I?",
      items: () => riddleAnimals.map(a => a.id),
      make: key => {
        const a = animalById[key];
        return { a, ...buildRiddle(a, 80) };
      },
      stage: q => `<h2 class="prompt">Who am I? <span aria-hidden="true">🤔</span></h2>
        <ol class="clues">${q.clues.map((c, i) => `<li style="--i:${i}"><button type="button" class="clue-line ${c.yes ? "yes" : "no"}" data-say="${esc(c.text)}" data-line="${i}"><span aria-hidden="true">${c.yes ? "✔" : "✘"}</span> ${esc(c.text)}</button></li>`).join("")}</ol>
        <button type="button" class="btn small" data-act="riddle">🔊 Hear the riddle</button>`,
      answers: q => `<div class="answers grid-2">${q.options.map(o => `<button type="button" class="answer card-answer" data-answer="${esc(o.id)}"><span class="emoji" aria-hidden="true">${esc(o.emoji)}</span><span>${esc(o.name)}</span></button>`).join("")}</div>`,
      prompt: q => q.clues.map(c => c.text),
      check: (q, value) => value === q.a.id,
      feedback: (q, ok, value) => {
        const chosen = animalById[value];
        const say = ok ? [isItLine(q.a), "Yes, it is."] : [isItLine(chosen), "No, it isn't.", isItLine(q.a), "Yes, it is."];
        return { html: ok ? `${esc(isItLine(q.a))} <b>Yes, it is!</b> <span class="emoji-inline">${esc(q.a.emoji)}</span>`
          : `${esc(isItLine(chosen))} <b>No, it isn't.</b> It's ${esc(named(q.a))}! <span class="emoji-inline">${esc(q.a.emoji)}</span>`, say };
      },
      label: q => `${q.a.emoji} ${q.a.name}`,
    },
    sentence: {
      title: "Sentence Builder", icon: "✍️", colour: "#ff922b", blurb: "It's got… / It hasn't got…",
      tip: "Build the sentence about the picture.",
      items: () => [...new Set(facts.map(factKey))],
      make: key => {
        const f = pick(facts.filter(x => factKey(x) === key));
        const words = f.p.phrase.split(" ");
        const tiles = shuffled(["It's got", "It hasn't got", ...words, ...(words.includes("a") ? [] : ["a"]), "."]);
        return { a: f.a, p: f.p, yes: f.yes, target: f.yes ? hasLine(f.p) : hasntLine(f.p), tiles, built: [] };
      },
      stage: q => `<div class="fact-card"><span class="animal-mid" aria-hidden="true">${esc(q.a.emoji)}</span>${art(q.p, "mini")}<span class="badge ${q.yes ? "yes" : "no"}" aria-hidden="true">${q.yes ? "✔" : "✘"}</span></div>
        <p class="prompt small">${esc(cap(named(q.a)))} · ${esc(q.p.word)} · ${q.yes ? "✔ yes" : "✘ no"}</p>
        ${q.pro ? `<form class="type-row" id="type-form" autocomplete="off"><label class="sr-only" for="typed">Your sentence</label><input id="typed" class="typed" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" placeholder="Type the sentence…" maxlength="60"></form>`
          : `<div class="built" aria-label="Your sentence" aria-live="polite"><span class="built-empty">Tap the words below</span></div>`}`,
      answers: q => q.pro ? `<div class="answers"><button type="button" class="btn go wide" data-act="check">✔ Check</button></div>`
        : `<div class="bank">${q.tiles.map((t, i) => `<button type="button" class="tile word" data-word="${i}">${esc(t)}</button>`).join("")}</div>
           <div class="answers grid-2"><button type="button" class="btn" data-act="clear">↺ Clear</button><button type="button" class="btn go" data-act="check">✔ Check</button></div>`,
      prompt: () => [],
      check: (q, value) => normalSentence(value) === normalSentence(q.target),
      feedback: q => ({ html: `<b>${esc(q.target)}</b>${sayButtons(q.target, "Listen", false)}`, say: [q.target] }),
      label: q => `${q.a.emoji} ${q.target} (${q.a.name})`,
    },
    sort: {
      title: "Group Sort", icon: "🏠", colour: "#20c997", blurb: "Mammal, reptile, bird…?",
      tip: "Which group does it live in?",
      items: () => animals.map(a => a.id),
      make: key => ({ a: animalById[key] }),
      stage: q => `<div class="animal-big" aria-hidden="true">${esc(q.a.emoji)}</div><p class="animal-name">${esc(named(q.a))}${sayButtons(q.a.name, "Hear the animal", false)}</p><h2 class="prompt">Which group?</h2>`,
      answers: () => `<div class="answers houses">${groups.map(g => `<button type="button" class="answer house" data-answer="${esc(g.id)}" style="--house:${esc(g.colour)}"><span class="emoji" aria-hidden="true">${esc(g.emoji)}</span><span>${esc(g.word)}</span></button>`).join("")}</div>`,
      prompt: q => [q.a.name],
      check: (q, value) => value === q.a.group,
      feedback: q => {
        const g = groupById[q.a.group];
        const fact = pick(g.facts);
        return { html: `${esc(q.a.emoji)} <b>${esc(cap(g.word))}!</b> <span>${esc(fact)}</span>${sayButtons(fact, "Listen", false)}`, say: [g.word, fact] };
      },
      label: q => `${q.a.emoji} ${q.a.name} → ${groupById[q.a.group].word}`,
    },
    tf: {
      title: "True or False?", icon: "👍", colour: "#ff6b6b", blurb: "Bats are birds. True or false?",
      tip: "Is it true or false?",
      items: () => (U.trueFalse || []).map(t => slug(t.text)),
      make: key => ({ t: U.trueFalse.find(t => slug(t.text) === key) }),
      stage: q => `<div class="statement"><p class="prompt">${esc(q.t.text)}</p></div><div class="say-row">${sayButtons(q.t.text, "Hear it")}</div>`,
      answers: () => `<div class="answers grid-2 huge"><button type="button" class="answer yes" data-answer="true"><span class="emoji" aria-hidden="true">👍</span>True</button><button type="button" class="answer no" data-answer="false"><span class="emoji" aria-hidden="true">👎</span>False</button></div>`,
      prompt: q => [q.t.text],
      check: (q, value) => (value === "true") === q.t.answer,
      feedback: q => ({ html: `<b>${q.t.answer ? "True!" : "False!"}</b> <span>${esc(q.t.why || "")}</span>`, say: [q.t.answer ? "True!" : "False!"] }),
      label: q => q.t.text,
    },
  };
  const MODE_IDS = Object.keys(MODES);

  // ---------- saved progress ----------
  const STORAGE_KEY = "paw-quest-unit-2-v1";
  const state = { stars: 0, bestStreak: 0, bestFast: 0, muted: false, mastered: Object.fromEntries(MODE_IDS.map(m => [m, new Set()])) };
  let streak = 0;
  function notice(id, message) {
    const element = document.getElementById(id);
    $("span", element).textContent = message;
    element.hidden = false;
  }
  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) return;
      const v = JSON.parse(saved);
      const count = n => Number.isInteger(n) && n >= 0;
      if (!v || typeof v !== "object" || v.v !== 1 || !count(v.stars) || !count(v.bestStreak) || !count(v.bestFast)
        || typeof v.muted !== "boolean" || !v.mastered || typeof v.mastered !== "object" || Array.isArray(v.mastered)) throw new Error("Invalid saved progress");
      const mastered = {};
      for (const m of MODE_IDS) {
        const list = v.mastered[m] ?? [];
        if (!Array.isArray(list) || list.some(k => typeof k !== "string")) throw new Error(`Invalid saved progress for ${m}`);
        const valid = new Set(MODES[m].items());
        mastered[m] = new Set(list.filter(k => valid.has(k))); // content may change: drop unknown items quietly
      }
      Object.assign(state, { stars: v.stars, bestStreak: v.bestStreak, bestFast: v.bestFast, muted: v.muted, mastered });
    } catch (error) {
      console.warn("Could not load Paw Quest progress:", error);
      notice("storage-notice", "Saved progress could not be loaded. You can still play; use “Reset progress” at the bottom of Base camp to start fresh.");
    }
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        v: 1, stars: state.stars, bestStreak: state.bestStreak, bestFast: state.bestFast, muted: state.muted,
        mastered: Object.fromEntries(MODE_IDS.map(m => [m, [...state.mastered[m]]])),
      }));
      $("#storage-notice").hidden = true;
    } catch (error) {
      console.warn("Could not save Paw Quest progress:", error);
      notice("storage-notice", "Your browser could not save progress. You can keep playing, but stars may be lost when you close this page.");
    }
  }
  const stickersUnlocked = () => Math.min(animals.length, Math.floor(state.stars / 5));
  const modeShare = m => {
    const total = MODES[m].items().length;
    return total ? state.mastered[m].size / total : 0;
  };
  const examReady = () => Math.round(100 * MODE_IDS.reduce((sum, m) => sum + modeShare(m), 0) / MODE_IDS.length);

  // ---------- pronunciation audio (recorded clips) ----------
  const voice = $("#voice");
  let speechSequence = 0;
  function playbackSession() {
    if ("audioSession" in navigator && navigator.audioSession) {
      try {
        // Request the media route rather than the Silent Mode-sensitive route.
        navigator.audioSession.type = "playback";
        $("#audio-session-notice").hidden = true;
      } catch (error) {
        console.warn("Could not select playback audio routing:", error);
        notice("audio-session-notice", "Your browser could not select media playback audio. Check media volume and Silent Mode if you cannot hear the voice.");
      }
    }
  }
  function cancelSpeech() {
    speechSequence++;
    voice.pause();
    voice.onended = null;
    $$(".speaking").forEach(el => el.classList.remove("speaking"));
  }
  // Plays one clip or a short playlist. Must be called directly inside a tap handler (iPhone).
  function speak(texts, { slow = false, onLine } = {}) {
    const list = [].concat(texts).filter(canPlay);
    cancelSpeech();
    if (!list.length) return;
    playbackSession();
    const sequence = speechSequence;
    let index = 0;
    const playNext = () => {
      if (sequence !== speechSequence) return;
      if (index >= list.length) { onLine?.(-1); return; }
      onLine?.(index);
      voice.src = `audio/${slug(list[index])}${slow ? "-slow" : ""}.m4a`;
      index++;
      voice.play().then(() => {
        if (sequence === speechSequence) $("#audio-notice").hidden = true;
      }).catch(error => {
        if (sequence !== speechSequence || error.name === "AbortError") return;
        console.warn("Could not play recording:", error);
        notice("audio-notice", "The voice could not play. Tap 🔊 again, and check media volume, Silent Mode and Bluetooth output.");
      });
    };
    voice.onended = () => { if (sequence === speechSequence) setTimeout(playNext, 260); };
    playNext();
  }

  // ---------- sound effects (WebAudio, mutable) ----------
  let audioContext = null;
  const SOUNDS = {
    ding: [[660, 0, 0.12], [990, 0.09, 0.25]],
    boop: [[260, 0, 0.16, "triangle"], [196, 0.13, 0.26, "triangle"]],
    fanfare: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.5]],
    tick: [[1200, 0, 0.05]],
  };
  function sfx(name) {
    if (state.muted) return;
    try {
      playbackSession();
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === "suspended") audioContext.resume();
      const now = audioContext.currentTime;
      for (const [frequency, at, length, type = "sine"] of SOUNDS[name]) {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = type;
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now + at);
        gain.gain.exponentialRampToValueAtTime(0.22, now + at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
        osc.connect(gain).connect(audioContext.destination);
        osc.start(now + at);
        osc.stop(now + at + length + 0.05);
      }
    } catch (error) {
      console.warn("Sound effect failed:", error);
    }
  }

  // ---------- confetti (tiny canvas burst) ----------
  let confettiRun = 0;
  function confetti() {
    if (reducedMotion.matches) return;
    const canvas = $("#confetti");
    const ctx = canvas.getContext("2d");
    const ratio = window.devicePixelRatio || 1;
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const colours = ["#ffd43b", "#ff8a1f", "#51cf66", "#4dabf7", "#ff6b9a", "#cc5de8"];
    const bits = Array.from({ length: 90 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 120, y: h * 0.35, vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 13 - 4,
      size: Math.random() * 7 + 5, colour: pick(colours), angle: Math.random() * 6, spin: (Math.random() - 0.5) * 0.4,
    }));
    const run = ++confettiRun;
    const start = performance.now();
    canvas.hidden = false;
    const frame = now => {
      if (run !== confettiRun) return;
      ctx.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.vy += 0.35; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.angle += b.spin;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle); ctx.fillStyle = b.colour;
        ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2); ctx.restore();
      }
      if (now - start < 1900) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, w, h); canvas.hidden = true; }
    };
    requestAnimationFrame(frame);
  }

  // ---------- top bar, announcer, navigation ----------
  function announce(text) {
    const el = $("#announcer");
    el.textContent = "";
    requestAnimationFrame(() => { el.textContent = text; });
  }
  function updateBar() {
    $("#star-count").textContent = state.stars;
    $("#stars").setAttribute("aria-label", `${state.stars} stars`);
    const chip = $("#streak");
    chip.hidden = streak < 2;
    chip.classList.toggle("hot", streak >= 3);
    chip.innerHTML = `<span aria-hidden="true">${streak >= 3 ? "🔥" : "⚡"}</span> <b>${streak}</b>`;
    chip.setAttribute("aria-label", `${streak} in a row`);
    const mute = $("#mute");
    mute.textContent = state.muted ? "🔇" : "🔈";
    mute.setAttribute("aria-pressed", String(state.muted));
    mute.setAttribute("aria-label", state.muted ? "Sound effects off" : "Sound effects on");
  }
  function bump(el) {
    if (!el || reducedMotion.matches) return;
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
  }

  let round = null;
  let timer = null;
  let current = "home";
  function stopAll() {
    cancelSpeech();
    clearInterval(timer);
    timer = null;
    round = null;
    hideSheet();
  }
  function show(name, html) {
    current = name;
    document.body.dataset.screen = name;
    $("#camp").hidden = name === "home";
    $("#brand").hidden = name !== "home";
    screen.innerHTML = html;
    window.scrollTo(0, 0);
    if (name !== "home") {
      try { if (!history.state?.pq) history.pushState({ pq: 1 }, ""); } catch { /* file:// in some browsers */ }
    }
  }
  function goHome() {
    stopAll();
    renderHome();
    $("#screen").focus({ preventScroll: true });
  }

  // ---------- home ("Base camp") ----------
  const TILE_ORDER = ["explore", "zoom", "spell", "has", "riddle", "sentence", "sort", "tf"];
  function renderHome() {
    const unlocked = stickersUnlocked();
    const ready = examReady();
    const nextIn = 5 - (state.stars % 5);
    const tile = id => {
      if (id === "explore") return `<button type="button" class="tile-mode" data-start="explore" style="--mode:#94d82d"><span class="tile-icon" aria-hidden="true">📖</span><span class="tile-title">Explore</span><span class="tile-blurb">Listen &amp; learn</span></button>`;
      const m = MODES[id];
      const share = Math.round(100 * modeShare(id));
      return `<button type="button" class="tile-mode" data-start="${id}" style="--mode:${m.colour}"><span class="tile-icon" aria-hidden="true">${m.icon}</span><span class="tile-title">${esc(m.title)}</span><span class="tile-blurb">${esc(m.blurb)}</span><span class="meter" aria-label="${share}% mastered"><i style="width:${share}%"></i></span></button>`;
    };
    show("home", `<section class="home">
      <div class="hero">
        <h1 class="logo">Paw Quest</h1>
        <p class="unit-chip">Unit 2 · Animal World</p>
        <div class="tiger-says"><span class="tiger float" aria-hidden="true">🐯</span><p class="bubble">${esc(pick(GREETINGS))}</p></div>
      </div>
      <div class="stats">
        <div class="stat"><span class="stat-big">⭐ ${state.stars}</span><span class="stat-label">stars</span></div>
        <button type="button" class="stat stat-btn" data-start="album"><span class="stat-big">🎴 ${unlocked}/${animals.length}</span><span class="stat-label">${unlocked < animals.length ? `${nextIn} ⭐ to next sticker` : "All stickers!"}</span></button>
        <div class="stat"><span class="stat-big">🎯 ${ready}%</span><span class="stat-label">exam ready</span><span class="meter" aria-hidden="true"><i style="width:${ready}%"></i></span></div>
      </div>
      <div class="tiles-grid">
        ${TILE_ORDER.map(tile).join("")}
        <button type="button" class="tile-mode wide exam" data-start="exam" style="--mode:#fab005"><span class="tile-icon" aria-hidden="true">🏆</span><span><span class="tile-title">Exam Challenge</span><span class="tile-blurb">12 mixed questions · no hints</span></span></button>
        <button type="button" class="tile-mode wide album-tile" data-start="album" style="--mode:#e64980"><span class="tile-icon" aria-hidden="true">🎴</span><span><span class="tile-title">Sticker Album</span><span class="tile-blurb">${unlocked} of ${animals.length} animals collected</span></span></button>
      </div>
      <footer class="foot">
        <p>The voice plays like music: turn up media volume. ${state.bestStreak ? `Best streak: 🔥 ${state.bestStreak}.` : ""} Progress stays on this device — no account, no tracking.</p>
        <button type="button" class="text-btn" id="reset">Reset progress</button>
      </footer>
    </section>`);
  }

  // ---------- explore ----------
  let exploreTab = "parts";
  function renderExplore() {
    const tabs = [["parts", "🦷", "Body parts"], ["groups", "🏠", "Groups"], ["song", "🎵", "Song"]];
    let body = "";
    if (exploreTab === "parts") {
      body = `<div class="cards">${parts.map(p => `<article class="card" style="--tint:${esc(p.tint)}">
        ${art(p, "card-art")}
        <div class="card-body"><h3>${esc(p.word)}</h3>
        <div class="say-row">${sayButtons(p.word)}</div>
        <p class="phrase">${canPlay(hasLine(p)) ? `<button type="button" class="line-btn" data-say="${esc(hasLine(p))}">${esc(hasLine(p))}</button>` : esc(hasLine(p))}</p>
        <p class="clue">${canPlay(p.clue) ? `<button type="button" class="line-btn" data-say="${esc(p.clue)}">${esc(p.clue)}</button>` : esc(p.clue)}</p></div>
      </article>`).join("")}</div>`;
    } else if (exploreTab === "groups") {
      body = `<div class="cards groups">${groups.map(g => `<article class="card group" style="--tint:${esc(g.colour)}">
        <div class="group-head"><span class="emoji" aria-hidden="true">${esc(g.emoji)}</span><h3>${esc(cap(g.word))}</h3>${sayButtons(g.word, "Listen", false)}</div>
        <ul class="facts">${g.facts.map(f => `<li>${canPlay(f) ? `<button type="button" class="line-btn" data-say="${esc(f)}">🔊 ${esc(f)}</button>` : esc(f)}</li>`).join("")}</ul>
        <div class="members">${animals.filter(a => a.group === g.id).map(a => `<button type="button" class="member" ${canPlay(a.name) ? `data-say="${esc(a.name)}"` : ""} aria-label="${esc(a.name)}"><span aria-hidden="true">${esc(a.emoji)}</span> ${esc(a.name)}</button>`).join("")}</div>
      </article>`).join("")}</div>`;
    } else {
      body = `<div class="song panel">
        <div class="song-head"><h3>🎵 Animal song</h3><button type="button" class="btn go small" data-act="song">▶ Play the song</button></div>
        <ol class="song-lines">${(U.song || []).map((line, i) => `<li><button type="button" class="line-btn big" data-say="${esc(line)}" data-line="${i}">${esc(line)}</button>${canPlay(line) ? `<button type="button" class="say" data-say="${esc(line)}" data-slow="1" aria-label="${esc(`Slowly: ${line}`)}">🐢</button>` : ""}</li>`).join("")}</ol>
      </div>
      ${U.twister ? `<div class="panel twister"><h3>👅 Tongue twister</h3><p class="prompt">${esc(U.twister)}</p><div class="say-row">${sayButtons(U.twister)}</div><p class="muted">Say it three times, faster and faster!</p></div>` : ""}`;
    }
    show("explore", `<section class="page">
      <h1 class="page-title">📖 Explore</h1>
      <div class="tabs" role="tablist">${tabs.map(([id, icon, label]) => `<button type="button" role="tab" class="tab" data-tab="${id}" aria-selected="${id === exploreTab}"><span aria-hidden="true">${icon}</span> ${label}</button>`).join("")}</div>
      ${body}
    </section>`);
  }

  // ---------- sticker album ----------
  function stickerCard(a, unlocked, extra = "") {
    const g = groupById[a.group];
    return unlocked
      ? `<button type="button" class="sticker${extra}" style="--house:${esc(g.colour)}" ${canPlay(a.name) ? `data-say="${esc(a.name)}"` : ""}><span class="sticker-emoji" aria-hidden="true">${esc(a.emoji)}</span><span class="sticker-name">${esc(a.name)}</span><span class="sticker-group">${esc(g.word)}</span></button>`
      : `<div class="sticker locked" aria-label="Locked sticker"><span class="sticker-emoji" aria-hidden="true">${esc(a.emoji)}</span><span class="sticker-name">?</span></div>`;
  }
  function renderAlbum() {
    const unlocked = stickersUnlocked();
    const into = state.stars % 5;
    show("album", `<section class="page">
      <h1 class="page-title">🎴 Sticker Album</h1>
      <div class="panel album-head">
        <p><b>${unlocked} of ${animals.length}</b> animal stickers collected.</p>
        ${unlocked < animals.length ? `<p class="muted">${5 - into} more ⭐ for the next sticker!</p><div class="meter big" aria-hidden="true"><i style="width:${into * 20}%"></i></div>` : "<p>🏆 You've got them all! Roar-some!</p>"}
      </div>
      <div class="album">${animals.map((a, i) => stickerCard(a, i < unlocked)).join("")}</div>
    </section>`);
  }

  // ---------- rounds ----------
  function pickItems(mode, n, avoid = new Set()) {
    const all = MODES[mode].items().filter(k => !avoid.has(k));
    if (!all.length) return [];
    const fresh = shuffled(all.filter(k => !state.mastered[mode].has(k)));
    const known = shuffled(all.filter(k => state.mastered[mode].has(k)));
    // Mostly new items, plus a couple of known ones for review.
    const review = Math.min(known.length, Math.max(n >= 6 ? 2 : 0, n - fresh.length));
    let chosen = [...fresh.slice(0, Math.max(0, n - review)), ...known.slice(0, review)];
    chosen = [...chosen, ...[...fresh, ...known].filter(k => !chosen.includes(k))].slice(0, n);
    while (chosen.length < n) chosen.push(pick(all));
    return shuffled(chosen);
  }
  const makeQuestion = (mode, key, extra = {}) => ({ mode, key, ...MODES[mode].make(key), ...extra });

  function startMode(mode) {
    if (mode === "explore") { stopAll(); renderExplore(); return; }
    if (mode === "album") { stopAll(); renderAlbum(); return; }
    if (mode === "zoom" || mode === "sentence") { stopAll(); renderChooser(mode); return; }
    startRound(mode);
  }
  function renderChooser(mode) {
    const m = MODES[mode];
    const options = mode === "zoom"
      ? [["normal", "🔍", "Detective round", "8 pictures, take your time"], ["fast", "⏱️", "Faster, faster!", "How many in 30 seconds?"]]
      : [["tiles", "🧩", "Word tiles", "Tap the words in order"], ["pro", "⌨️", "Pro writer", "Type the whole sentence"]];
    show("chooser", `<section class="page narrow">
      <h1 class="page-title">${m.icon} ${esc(m.title)}</h1>
      <div class="tiger-says"><span class="tiger" aria-hidden="true">🐯</span><p class="bubble">${mode === "zoom" ? "Grab your magnifying glass! Which game?" : "Let's write about animals! Choose your level."}</p></div>
      <div class="choices">${options.map(([id, icon, title, sub]) => `<button type="button" class="tile-mode choice" data-level="${id}" data-mode="${mode}" style="--mode:${m.colour}"><span class="tile-icon" aria-hidden="true">${icon}</span><span><span class="tile-title">${title}</span><span class="tile-blurb">${sub}</span></span></button>`).join("")}</div>
      ${mode === "zoom" && state.bestFast ? `<p class="muted center">Your best: ${state.bestFast} in 30 seconds 🏅</p>` : ""}
    </section>`);
  }

  function startRound(mode, opts = {}) {
    stopAll();
    let queue;
    if (mode === "exam") {
      const plan = shuffled([...MODE_IDS, ...shuffled(MODE_IDS).slice(0, 5)]);
      const used = Object.fromEntries(MODE_IDS.map(m => [m, new Set()]));
      queue = plan.map(m => {
        const key = pickItems(m, 1, used[m])[0] ?? pick(MODES[m].items());
        used[m].add(key);
        return makeQuestion(m, key);
      });
    } else if (opts.fast) {
      queue = [makeQuestion("zoom", pick(MODES.zoom.items()))];
    } else {
      queue = pickItems(mode, 8).map(k => makeQuestion(mode, k, { pro: !!opts.pro }));
    }
    round = { mode, opts, exam: mode === "exam", fast: !!opts.fast, queue, index: 0, base: queue.length, score: 0, stars: 0, missed: [], stickersBefore: stickersUnlocked(), answered: false, assisted: false };
    if (round.fast) {
      round.ends = Date.now() + 30000;
      timer = setInterval(tickTimer, 200);
    }
    renderQuestion(true);
  }

  function renderQuestion(sayPrompt) {
    hideSheet();
    const q = round.queue[round.index];
    const m = MODES[q.mode];
    round.answered = false;
    round.assisted = false;
    const title = round.exam ? `🏆 Exam · ${m.icon} ${m.title}` : `${m.icon} ${m.title}`;
    const progress = round.fast
      ? `<div class="track timer" aria-hidden="true"><i id="timer-bar" style="width:100%"></i></div><span class="count" id="timer-text">30s · ✔ ${round.score}</span>`
      : `<div class="track" role="progressbar" aria-label="Round progress" aria-valuemin="0" aria-valuemax="${round.queue.length}" aria-valuenow="${round.index}"><i style="width:${100 * round.index / round.queue.length}%"></i><span class="paw" style="left:${100 * round.index / round.queue.length}%" aria-hidden="true">🐾</span></div><span class="count">${Math.min(round.index + 1, round.queue.length)}/${round.queue.length}</span>`;
    show("game", `<section class="game mode-${q.mode}${q.retry ? " retry" : ""}" style="--mode:${m.colour}">
      <div class="round-head"><span class="round-title">${esc(title)}</span>${progress}</div>
      <div class="tip-row"><span class="tiger" aria-hidden="true">🐯</span><p class="bubble" id="tip">${q.retry ? "🔁 This one came back! You can do it!" : esc(m.tip)}</p></div>
      <div class="stage" tabindex="-1">${m.stage(q)}</div>
      <div class="controls">${m.answers(q)}</div>
    </section>`);
    $(".stage").focus({ preventScroll: true });
    if (sayPrompt && !round.fast) {
      const lines = m.prompt(q);
      if (q.mode === "riddle") playRiddle(q);
      else speak(lines);
    }
  }
  function playRiddle(q) {
    speak(q.clues.map(c => c.text), {
      onLine: i => $$(".clue-line").forEach((el, j) => el.classList.toggle("speaking", i === j)),
    });
  }
  function tickTimer() {
    if (!round?.fast) return;
    const left = Math.max(0, round.ends - Date.now());
    const bar = $("#timer-bar");
    if (bar) bar.style.width = `${left / 300}%`;
    const text = $("#timer-text");
    if (text) text.textContent = `${Math.ceil(left / 1000)}s · ✔ ${round.score}`;
    if (!left) {
      clearInterval(timer);
      timer = null;
      renderSummary();
    }
  }

  function currentValue(q) {
    if (q.mode === "sentence" && !q.pro) return q.built.map(i => q.tiles[i]).join(" ");
    return $("#typed")?.value || "";
  }
  function submitTyped() {
    const q = round?.queue[round.index];
    if (!q || round.answered) return;
    const value = currentValue(q);
    if (!value.trim()) {
      $("#tip").textContent = q.mode === "spell" ? "Tap the letters or type the word first!" : "Build your sentence first!";
      bump($(".tip-row"));
      return;
    }
    resolve(MODES[q.mode].check(q, value), value);
  }

  // Called when the player answers. Speech starts here, inside the tap handler.
  function resolve(ok, value, target) {
    if (!round || round.answered) return;
    const q = round.queue[round.index];
    const m = MODES[q.mode];
    round.answered = true;
    $(".game")?.classList.add("answered");
    $$(".controls button, .tile, #typed").forEach(el => { el.disabled = true; });
    if (target) target.classList.add(ok ? "right" : "wrong");
    $$("[data-answer]").forEach(el => { if (m.check(q, el.dataset.answer)) el.classList.add("right"); });
    m.reveal?.(q);
    const unlockedBefore = stickersUnlocked();
    const earned = ok && !round.assisted;
    if (ok) {
      streak++;
      state.bestStreak = Math.max(state.bestStreak, streak);
      if (!q.retry) round.score++;
      if (earned) {
        state.stars++;
        round.stars++;
        if (!q.retry) state.mastered[q.mode].add(q.key);
      }
      sfx("ding");
    } else {
      streak = 0;
      if (!round.exam && !round.fast && !q.retry) {
        // The missed item comes back once, a few questions later.
        const again = makeQuestion(q.mode, q.key, { retry: true, pro: q.pro });
        round.queue.splice(Math.min(round.index + 3, round.queue.length), 0, again);
      }
      if (!q.retry) round.missed.push(q);
      sfx("boop");
      const box = $(".stage");
      if (box && !reducedMotion.matches) { box.classList.remove("wobble"); void box.offsetWidth; box.classList.add("wobble"); }
    }
    save();
    updateBar();
    if (earned) bump($("#stars"));
    const newSticker = stickersUnlocked() > unlockedBefore ? animals[stickersUnlocked() - 1] : null;
    if (newSticker) { sfx("fanfare"); confetti(); }

    if (round.fast) {
      if (ok) speak([q.p.word]);
      setTimeout(() => {
        if (!round?.fast || round.queue[round.index] !== q) return;
        round.queue.push(makeQuestion("zoom", pick(MODES.zoom.items().filter(k => k !== q.key))));
        round.index++;
        renderQuestion(false);
        tickTimer();
      }, ok ? 550 : 1100);
      return;
    }
    const fb = m.feedback(q, ok, value);
    const headline = ok
      ? (round.assisted ? "That's it! Try it without a hint next time." : streak >= 3 && streak % 3 === 0 ? `${streak} in a row! 🔥` : pick(CHEERS))
      : (round.exam ? "Not quite! The answer is:" : pick(OOPS));
    const last = round.index >= round.queue.length - 1;
    showSheet(`<div class="sheet-inner ${ok ? "ok" : "oops"}">
      <div class="sheet-head"><span class="tiger${ok ? " pop" : ""}" aria-hidden="true">🐯</span><strong>${esc(headline)}</strong>${earned ? '<span class="plus-star">+1 ⭐</span>' : ""}</div>
      <div class="sheet-detail">${fb.html}</div>
      ${newSticker ? `<p class="sheet-sticker">🎉 New sticker: <span aria-hidden="true">${esc(newSticker.emoji)}</span> <b>${esc(newSticker.name)}</b>!</p>` : ""}
      ${!ok && !round.exam && !q.retry ? '<p class="sheet-note">🔁 This one comes back later.</p>' : ""}
      <button type="button" class="btn go wide next" id="next">${last ? "See my stars ➜" : "Next ➜"}</button>
    </div>`);
    announce(`${headline} ${$(".sheet-detail")?.textContent || ""}${newSticker ? ` New sticker: ${newSticker.name}!` : ""}`);
    speak(fb.say);
  }
  function next() {
    if (!round?.answered) return;
    cancelSpeech();
    round.index++;
    if (round.index >= round.queue.length) renderSummary();
    else renderQuestion(true);
  }

  function showSheet(html) {
    const sheet = $("#sheet");
    sheet.innerHTML = html;
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
    document.documentElement.style.setProperty("--sheet-h", `${sheet.offsetHeight}px`);
    $("#next")?.focus({ preventScroll: true });
  }
  function hideSheet() {
    const sheet = $("#sheet");
    sheet.hidden = true;
    sheet.innerHTML = "";
    document.body.classList.remove("sheet-open");
  }

  // ---------- summaries ----------
  function renderSummary() {
    const r = round;
    cancelSpeech();
    hideSheet();
    clearInterval(timer);
    timer = null;
    const newStickers = animals.slice(r.stickersBefore, stickersUnlocked());
    const stickerHtml = newStickers.length ? `<div class="new-stickers"><p><b>New sticker${newStickers.length > 1 ? "s" : ""}!</b></p><div class="album">${newStickers.map(a => stickerCard(a, true, " flip")).join("")}</div></div>` : "";
    let head, score, extra = "", actions;
    if (r.fast) {
      const best = r.score > state.bestFast;
      if (best) { state.bestFast = r.score; save(); }
      head = best ? "New record! Roar-some!" : r.score ? "Faster, faster! Great searching!" : "Let's try again!";
      score = `<div class="score-big">${r.score}</div><p class="muted">body parts in 30 seconds${best ? " · 🏅 new best!" : ` · best ${state.bestFast}`}</p>`;
      actions = `<button type="button" class="btn go" data-level="fast" data-mode="zoom">⏱️ Play again</button>`;
    } else if (r.exam) {
      const pct = r.score / r.base;
      const trophy = pct >= 0.9 ? "🏆" : pct >= 0.7 ? "🥈" : pct >= 0.5 ? "🥉" : "🎖️";
      head = pct >= 0.9 ? "Exam champion! You're ready!" : pct >= 0.7 ? "Super! Nearly there!" : "Good work! Let's practise a bit more.";
      score = `<div class="trophy${pct >= 0.9 ? " pop" : ""}" aria-hidden="true">${trophy}</div><div class="score-big">${r.score}<span>/${r.base}</span></div>`;
      extra = r.missed.length ? `<div class="missed panel"><h2>Practise these again</h2><ul>${r.missed.map(q => `<li><span>${MODES[q.mode].icon} ${esc(MODES[q.mode].label(q))}</span><button type="button" class="btn small" data-start="${q.mode}">Practise ➜</button></li>`).join("")}</ul></div>` : "";
      actions = `<button type="button" class="btn go" data-start="exam">🏆 New exam</button>`;
    } else {
      const m = MODES[r.mode];
      head = r.score === r.base ? "Perfect round! Paw-fect!" : r.score >= r.base * 0.6 ? "Great round, explorer!" : "Good effort! Every try makes you stronger!";
      score = `<div class="score-big">${r.score}<span>/${r.base}</span></div><p class="muted">right first time</p>`;
      extra = r.missed.length ? `<div class="missed panel"><h2>Let's look at these again</h2><ul>${r.missed.map(q => `<li><span>${esc(m.label(q))}</span></li>`).join("")}</ul></div>` : "";
      actions = r.opts.pro ? `<button type="button" class="btn go" data-level="pro" data-mode="sentence">🔁 Play again</button>` : `<button type="button" class="btn go" data-again="${r.mode}">🔁 Play again</button>`;
    }
    show("summary", `<section class="page narrow summary">
      <div class="tiger-says"><span class="tiger pop" aria-hidden="true">🐯</span><p class="bubble">${esc(head)}</p></div>
      <div class="panel center">
        ${score}
        <p class="stars-earned">+${r.stars} ⭐ <span class="muted">· ${state.stars} stars in total</span></p>
        ${stickerHtml}
      </div>
      ${extra}
      <div class="summary-actions">${actions}<button type="button" class="btn" data-home="1">⛺ Back to camp</button></div>
    </section>`);
    announce(`${head} ${r.fast ? `${r.score} found.` : `${r.score} of ${r.base} right first time.`} ${r.stars} stars earned.${newStickers.length ? ` New sticker: ${newStickers.map(a => a.name).join(", ")}.` : ""}`);
    sfx(newStickers.length ? "fanfare" : "ding");
    if (r.fast || r.score >= r.base / 2 || newStickers.length) confetti();
    round = null;
  }

  // ---------- events ----------
  document.addEventListener("click", event => {
    const el = event.target.closest("button");
    if (!el || el.disabled) return;
    const d = el.dataset;
    if (d.say !== undefined) {
      speak(d.say, { slow: d.slow === "1" });
      if (el.classList.contains("sticker")) bump(el);
      return;
    }
    if (el.id === "camp") { if (history.state?.pq) history.back(); else goHome(); return; }
    if (el.id === "mute") { state.muted = !state.muted; save(); updateBar(); sfx("tick"); return; }
    if (el.id === "next") { next(); return; }
    if (el.classList.contains("notice-x")) { el.parentElement.hidden = true; return; }
    if (el.id === "reset") {
      if (!confirm("Reset all stars, stickers and progress and start fresh?")) return;
      Object.assign(state, { stars: 0, bestStreak: 0, bestFast: 0, mastered: Object.fromEntries(MODE_IDS.map(m => [m, new Set()])) });
      streak = 0;
      save();
      updateBar();
      renderHome();
      announce("Your progress has been reset.");
      return;
    }
    if (d.home) { goHome(); return; }
    if (d.start) { startMode(d.start); return; }
    if (d.again) { startRound(d.again); return; }
    if (d.level) { startRound(d.mode, { fast: d.level === "fast", pro: d.level === "pro" }); return; }
    if (d.tab) { exploreTab = d.tab; cancelSpeech(); renderExplore(); $(`[data-tab="${d.tab}"]`)?.focus(); return; }
    if (d.act === "song") {
      speak(U.song, { onLine: i => $$(".song-lines .line-btn").forEach((b, j) => b.classList.toggle("speaking", i === j)) });
      return;
    }
    if (!round || round.answered) return;
    const q = round.queue[round.index];
    if (d.answer !== undefined) { resolve(MODES[q.mode].check(q, d.answer), d.answer, el); return; }
    if (d.act === "riddle") { playRiddle(q); return; }
    if (d.act === "check") { submitTyped(); return; }
    const input = $("#typed");
    if (d.tile !== undefined && input) { input.value += el.textContent; syncTiles(); sfx("tick"); return; }
    if (d.act === "back" && input) { input.value = input.value.slice(0, -1); syncTiles(); return; }
    if (d.act === "hint" && input) {
      const word = q.p.word;
      const typed = normalWord(input.value);
      let same = 0;
      while (same < typed.length && typed[same] === word[same]) same++;
      if (same >= word.length) { $("#tip").textContent = "That's it! Now tap Check."; return; }
      round.assisted = true;
      input.value = word.slice(0, same + 1);
      syncTiles();
      $("#tip").textContent = `Hint: the next letter is “${word[same]}”. (Hints don't count as mastered.)`;
      return;
    }
    if (d.word !== undefined) { q.built.push(Number(d.word)); renderBuilt(q); sfx("tick"); return; }
    if (d.built !== undefined) { q.built.splice(Number(d.built), 1); renderBuilt(q); return; }
    if (d.act === "clear") { q.built = []; renderBuilt(q); }
  });

  // Letter tiles mirror whatever is in the input (typed or tapped).
  function syncTiles() {
    const left = normalWord($("#typed")?.value || "").split("");
    $$(".tile[data-tile]").forEach(tile => {
      const at = left.indexOf(tile.textContent);
      tile.disabled = at >= 0;
      if (at >= 0) left.splice(at, 1);
    });
  }
  function renderBuilt(q) {
    const box = $(".built");
    box.innerHTML = q.built.length
      ? q.built.map((t, i) => `<button type="button" class="tile word placed" data-built="${i}" aria-label="Remove ${esc(q.tiles[t])}">${esc(q.tiles[t])}</button>`).join("")
      : '<span class="built-empty">Tap the words below</span>';
    $$(".bank .tile").forEach(tile => { tile.disabled = q.built.includes(Number(tile.dataset.word)); });
  }

  document.addEventListener("input", event => { if (event.target.id === "typed") syncTiles(); });
  document.addEventListener("submit", event => {
    if (event.target.id !== "type-form") return;
    event.preventDefault();
    submitTyped();
  });
  // Keep a focused text box visible above the on-screen keyboard.
  const keepVisible = () => {
    const input = document.activeElement;
    if (input?.id === "typed") input.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  document.addEventListener("focusin", event => { if (event.target.id === "typed") setTimeout(keepVisible, 300); });
  window.visualViewport?.addEventListener("resize", keepVisible);

  window.addEventListener("popstate", () => { if (current !== "home") goHome(); });
  window.addEventListener("pagehide", cancelSpeech);
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelSpeech(); });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  load();
  updateBar();
  renderHome();
})();
