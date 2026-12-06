/* Paw Quest · Unit 2 · Animal World — all content.
   Owned by the content agent. Schema: see PLAN.md ("window.UNIT schema").
   Facts in has / hasnt are deliberately conservative: only things a teacher
   would mark correct without discussion. */
"use strict";

window.slug = text => text.toLowerCase()
  .replace(/[’']/g, "")          // it's -> its, hasn't -> hasnt
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

window.UNIT = {
  title: "Unit 2 · Animal World",

  // Exactly 10, in book order (page 17).
  bodyParts: [
    { id: "teeth",    word: "teeth",    phrase: "teeth",    emoji: "🦷",
      clue: "A tiger has got sharp teeth.",        tint: "#fde2d6" },
    { id: "tail",     word: "tail",     phrase: "a tail",   emoji: "🐒",
      clue: "A monkey has got a long tail.",       tint: "#fbe7c6" },
    { id: "claws",    word: "claws",    phrase: "claws",    emoji: "🐾",
      clue: "A cat has got sharp claws.",          tint: "#fce1ec" },
    { id: "feathers", word: "feathers", phrase: "feathers", emoji: "🪶",
      clue: "A parrot has got colourful feathers.", tint: "#dcf5dc" },
    { id: "whiskers", word: "whiskers", phrase: "whiskers", emoji: "🐱",
      clue: "A mouse has got long whiskers.",      tint: "#e8e4f7" },
    { id: "wings",    word: "wings",    phrase: "wings",    emoji: "🕊️",
      clue: "A bird has got two wings.",           tint: "#dbeefe" },
    { id: "shell",    word: "shell",    phrase: "a shell",  emoji: "🐢",
      clue: "A tortoise has got a hard shell.",    tint: "#e6f0d0" },
    { id: "fur",      word: "fur",      phrase: "fur",      emoji: "🐰",
      clue: "A rabbit has got soft fur.",          tint: "#f1e4d6" },
    { id: "beak",     word: "beak",     phrase: "a beak",   emoji: "🦜",
      clue: "A toucan has got a big beak.",        tint: "#fff1c2" },
    { id: "scales",   word: "scales",   phrase: "scales",   emoji: "🐟",
      clue: "A fish has got shiny scales.",        tint: "#d6f3f1" },
  ],

  // Exactly 5 (page 22), facts from the CLIL page 23.
  groups: [
    { id: "mammals", word: "mammals", emoji: "🐯", colour: "#f59e0b",
      facts: ["Mammals have got warm blood.",
              "Mammals have got fur or hair.",
              "Baby mammals drink their mother's milk."] },
    { id: "reptiles", word: "reptiles", emoji: "🐊", colour: "#16a34a",
      facts: ["Reptiles have got cold blood.",
              "Snakes have got scales.",
              "Turtles have got a shell.",
              "Most reptiles lay eggs."] },
    { id: "amphibians", word: "amphibians", emoji: "🐸", colour: "#84cc16",
      facts: ["Frogs are amphibians.",
              "Amphibians have got cold blood.",
              "Amphibians live in water and on land."] },
    { id: "birds", word: "birds", emoji: "🦜", colour: "#ef4444",
      facts: ["Birds have got feathers.",
              "Birds have got wings and a beak.",
              "Birds lay eggs."] },
    { id: "fish", word: "fish", emoji: "🐟", colour: "#0ea5e9",
      facts: ["Fish live in water.",
              "Fish have got a tail.",
              "Sharks are fish."] },
  ],

  // Sticker order = array order (a fun mix of groups).
  animals: [
    { id: "cat", name: "cat", article: "a", emoji: "🐱", group: "mammals",
      has:   ["fur", "whiskers", "claws", "tail", "teeth"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings"] },
    { id: "parrot", name: "parrot", article: "a", emoji: "🦜", group: "birds",
      has:   ["feathers", "beak", "wings"],
      hasnt: ["fur", "teeth", "whiskers", "shell"] },
    { id: "frog", name: "frog", article: "a", emoji: "🐸", group: "amphibians",
      has:   [],
      hasnt: ["fur", "feathers", "scales", "shell", "beak", "wings", "tail", "whiskers"] },
    { id: "tortoise", name: "tortoise", article: "a", emoji: "🐢", group: "reptiles",
      has:   ["shell"],
      hasnt: ["fur", "feathers", "whiskers", "wings", "teeth"] },
    { id: "fish", name: "fish", article: "a", emoji: "🐟", group: "fish",
      has:   ["scales", "tail"],
      hasnt: ["fur", "feathers", "wings", "shell", "beak", "claws"] },
    { id: "tiger", name: "tiger", article: "a", emoji: "🐯", group: "mammals",
      has:   ["fur", "whiskers", "claws", "tail", "teeth"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings"] },
    { id: "snake", name: "snake", article: "a", emoji: "🐍", group: "reptiles",
      has:   ["scales", "teeth"],
      hasnt: ["fur", "feathers", "wings", "shell", "beak", "whiskers", "claws"] },
    { id: "monkey", name: "monkey", article: "a", emoji: "🐒", group: "mammals",
      has:   ["fur", "tail", "teeth"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings"] },
    { id: "eagle", name: "eagle", article: "an", emoji: "🦅", group: "birds",
      has:   ["feathers", "beak", "wings", "claws"],
      hasnt: ["fur", "teeth", "whiskers", "shell"] },
    { id: "mouse", name: "mouse", article: "a", emoji: "🐭", group: "mammals",
      has:   ["tail", "whiskers", "fur", "teeth"],
      hasnt: ["scales", "feathers", "shell", "beak", "wings"] },
    { id: "shark", name: "shark", article: "a", emoji: "🦈", group: "fish",
      has:   ["teeth", "tail"],
      hasnt: ["fur", "feathers", "wings", "shell", "beak", "claws"] },
    { id: "crocodile", name: "crocodile", article: "a", emoji: "🐊", group: "reptiles",
      has:   ["scales", "teeth", "tail", "claws"],
      hasnt: ["fur", "feathers", "wings", "shell", "beak", "whiskers"] },
    { id: "rabbit", name: "rabbit", article: "a", emoji: "🐰", group: "mammals",
      has:   ["fur", "whiskers", "teeth", "tail"],
      hasnt: ["feathers", "shell", "beak", "scales", "wings"] },
    { id: "bat", name: "bat", article: "a", emoji: "🦇", group: "mammals",
      has:   ["wings", "fur", "teeth", "claws"],
      hasnt: ["feathers", "beak", "shell", "scales"] },
    { id: "elephant", name: "elephant", article: "an", emoji: "🐘", group: "mammals",
      has:   ["tail"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings"] },
    { id: "lizard", name: "lizard", article: "a", emoji: "🦎", group: "reptiles",
      has:   ["scales", "teeth", "tail", "claws"],
      hasnt: ["shell", "feathers", "fur", "wings", "beak", "whiskers"] },
    { id: "owl", name: "owl", article: "an", emoji: "🦉", group: "birds",
      has:   ["feathers", "beak", "wings", "claws"],
      hasnt: ["fur", "teeth", "shell"] },
    { id: "hamster", name: "hamster", article: "a", emoji: "🐹", group: "mammals",
      has:   ["fur", "whiskers", "teeth"],
      hasnt: ["feathers", "shell", "beak", "scales", "wings"] },
    { id: "dolphin", name: "dolphin", article: "a", emoji: "🐬", group: "mammals",
      has:   ["tail", "teeth"],
      hasnt: ["fur", "feathers", "shell", "scales", "wings", "claws"] },
    { id: "clownfish", name: "clownfish", article: "a", emoji: "🐠", group: "fish",
      has:   ["scales", "tail"],
      hasnt: ["fur", "feathers", "wings", "shell", "beak", "whiskers", "claws"] },
    { id: "giraffe", name: "giraffe", article: "a", emoji: "🦒", group: "mammals",
      has:   ["tail", "teeth"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings", "claws"] },
    { id: "polar-bear", name: "polar bear", article: "a", emoji: "🐻‍❄️", group: "mammals",
      has:   ["fur", "claws", "teeth"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings"] },
    { id: "wolf", name: "wolf", article: "a", emoji: "🐺", group: "mammals",
      has:   ["fur", "whiskers", "claws", "tail", "teeth"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings"] },
    { id: "badger", name: "badger", article: "a", emoji: "🦡", group: "mammals",
      has:   ["fur", "claws", "teeth"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings"] },
    { id: "jaguar", name: "jaguar", article: "a", emoji: "🐆", group: "mammals",
      has:   ["fur", "whiskers", "claws", "tail", "teeth"],
      hasnt: ["feathers", "beak", "shell", "scales", "wings"] },
  ],

  trueFalse: [
    // Page 22 quiz
    { text: "Bats are birds.", answer: false, why: "Bats are mammals. They've got fur!" },
    { text: "Fish haven't got a tail.", answer: false, why: "Fish have got a tail. It helps them swim." },
    { text: "Birds have got feathers.", answer: true, why: "Yes! All birds have got feathers." },
    { text: "Snakes are reptiles.", answer: true, why: "Yes! Snakes have got scales and cold blood." },
    { text: "Mammals have got fur or hair.", answer: true, why: "Yes! Cats, monkeys and people have got fur or hair." },
    { text: "Lizards are amphibians.", answer: false, why: "Lizards are reptiles. They've got scales." },
    // Page 24 "choose" sentences (right and wrong versions)
    { text: "Fish have got feathers.", answer: false, why: "Birds have got feathers. Fish have got scales." },
    { text: "Reptiles have got cold blood.", answer: true, why: "Yes! Reptiles have got cold blood." },
    { text: "Mammals have got cold blood.", answer: false, why: "Mammals have got warm blood." },
    { text: "Frogs are amphibians.", answer: true, why: "Yes! Frogs are amphibians." },
    { text: "Frogs are birds.", answer: false, why: "Frogs are amphibians. They haven't got feathers." },
    { text: "Amphibians have got fur or hair.", answer: false, why: "Mammals have got fur or hair. Amphibians haven't." },
    { text: "Sharks are fish.", answer: true, why: "Yes! Sharks are fish. They live in the sea." },
    { text: "Sharks are reptiles.", answer: false, why: "Sharks are fish." },
    // Page 24 review ex. 1
    { text: "A parrot has got a beak.", answer: true, why: "Yes! It's got a beak." },
    { text: "A rabbit has got feathers.", answer: false, why: "A rabbit has got fur. Birds have got feathers." },
    { text: "A tortoise has got whiskers.", answer: false, why: "A tortoise hasn't got whiskers. It's got a shell." },
    { text: "An elephant has got a tail.", answer: true, why: "Yes! An elephant has got a tail." },
    { text: "A clownfish has got fur.", answer: false, why: "A clownfish hasn't got fur. It's got scales." },
    { text: "A hamster has got fur.", answer: true, why: "Yes! A hamster has got soft fur." },
    // Story: The Tortoise and the Hare
    { text: "The tortoise has got long legs.", answer: false, why: "The tortoise has got short legs. The hare has got long legs." },
    { text: "The tortoise is slow.", answer: true, why: "Yes! The tortoise is very slow." },
    { text: "The hare has got a shell.", answer: false, why: "The tortoise has got a shell. The hare hasn't." },
    { text: "The tortoise wins the race.", answer: true, why: "Yes! Well done, Tortoise!" },
    { text: "The hare is very fast.", answer: true, why: "Yes! The hare has got long legs. It's very fast." },
    // Page 23 CLIL
    { text: "Giraffes have got warm blood.", answer: true, why: "Yes! Giraffes are mammals. Mammals have got warm blood." },
    { text: "Crocodiles have got warm blood.", answer: false, why: "Crocodiles are reptiles. They've got cold blood." },
    { text: "Baby polar bears drink their mother's milk.", answer: true, why: "Yes! Polar bears are mammals." },
    { text: "Baby tortoises drink their mother's milk.", answer: false, why: "Tortoises are reptiles. Baby mammals drink milk." },
    { text: "Chameleons have got cold blood.", answer: true, why: "Yes! Chameleons are reptiles." },
    { text: "Elephants have got cold blood.", answer: false, why: "Elephants are mammals. They've got warm blood." },
    { text: "Turtles lay eggs.", answer: true, why: "Yes! Most reptiles lay eggs." },
    { text: "Tigers lay eggs.", answer: false, why: "Tigers are mammals. Baby tigers drink their mother's milk." },
    { text: "Snakes have got scales.", answer: true, why: "Yes! Snakes have got scales." },
    { text: "Turtles have got a shell.", answer: true, why: "Yes! Turtles have got a hard shell." },
    { text: "A dolphin is a fish.", answer: false, why: "A dolphin is a mammal. Baby dolphins drink milk." },
    { text: "A dolphin is a mammal.", answer: true, why: "Yes! A dolphin has got warm blood." },
    { text: "A jaguar is a mammal.", answer: true, why: "Yes! It's got fur and claws." },
    // Page 21 and page 25 game
    { text: "A mouse has got whiskers.", answer: true, why: "Yes! A mouse has got whiskers." },
    { text: "A mouse has got scales.", answer: false, why: "A mouse hasn't got scales. It's got fur." },
    { text: "Bats are mammals.", answer: true, why: "Yes! Bats have got wings, but they're mammals." },
    { text: "A bat has got feathers.", answer: false, why: "A bat hasn't got feathers. It's got fur." },
    { text: "A frog has got feathers.", answer: false, why: "Frogs are amphibians. Birds have got feathers." },
    { text: "Birds have got teeth.", answer: false, why: "Birds haven't got teeth. They've got a beak." },
    { text: "A shark has got sharp teeth.", answer: true, why: "Yes! A shark has got lots of sharp teeth." },
    { text: "A cobra is a snake.", answer: true, why: "Yes! A cobra is a snake. It's a reptile." },
    { text: "A crocodile is a reptile.", answer: true, why: "Yes! It's got scales and cold blood." },
    { text: "An eagle is a mammal.", answer: false, why: "An eagle is a bird. It's got feathers." },
  ],

  song: [
    "A tiger has got sharp teeth.",
    "A monkey has got a long tail.",
    "A bird has got feathers.",
    "And a fish has got scales.",
    "An elephant has got big ears.",
    "A cat has got whiskers and claws.",
    "A rabbit has got soft fur.",
    "And a crocodile has got jaws.",
  ],

  twister: "Has a white wolf got white whiskers?",

  clips: [],
};

// Every English string the app may play — built from the content above so it never drifts.
(() => {
  const U = window.UNIT;
  const out = [];
  const seen = new Set();
  const add = text => { if (!seen.has(text)) { seen.add(text); out.push(text); } };

  for (const p of U.bodyParts) {
    add(p.word);
    add(`It's got ${p.phrase}.`);
    add(`It hasn't got ${p.phrase}.`);
    add(`Has it got ${p.phrase}?`);
    add(`How do you spell '${p.word}'?`);
    add(p.clue);
  }
  for (const a of U.animals) {
    add(a.name);
    add(`Is it ${a.article} ${a.name}?`);
  }
  for (const g of U.groups) {
    add(g.word);
    g.facts.forEach(add);
  }
  for (const t of U.trueFalse) add(t.text);
  U.song.forEach(add);
  add(U.twister);
  ["Yes, it has.", "No, it hasn't.", "Yes, it is.", "No, it isn't.", "True!", "False!"].forEach(add);

  U.clips = out;
})();
