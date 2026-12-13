// Player names for the live quiz: friendly random ones ("Brave Otter"), or names pupils type,
// checked against words that aren't allowed. The teacher can still remove or rename anyone.

const ADJECTIVES = [
  'Brave', 'Clever', 'Cosmic', 'Speedy', 'Mighty', 'Happy', 'Lucky', 'Sneaky', 'Jolly', 'Fuzzy',
  'Bouncy', 'Sparky', 'Turbo', 'Quantum', 'Pixel', 'Binary', 'Laser', 'Rocket', 'Giant', 'Tiny',
  'Golden', 'Silver', 'Purple', 'Crimson', 'Electric', 'Frosty', 'Sunny', 'Stormy', 'Wild', 'Calm',
];
const ANIMALS = [
  'Otter', 'Panda', 'Falcon', 'Badger', 'Penguin', 'Tiger', 'Koala', 'Dolphin', 'Fox', 'Owl',
  'Hedgehog', 'Llama', 'Gecko', 'Rabbit', 'Squirrel', 'Turtle', 'Walrus', 'Moose', 'Raven', 'Lynx',
  'Puffin', 'Beaver', 'Cheetah', 'Hamster', 'Octopus', 'Dragon', 'Phoenix', 'Yak', 'Zebra', 'Robin',
];

// Not allowed anywhere in a name (after removing spaces and look-alike numbers/symbols).
const ANYWHERE = [
  'fuck', 'shit', 'cunt', 'wank', 'bitch', 'bollock', 'twat', 'nigg', 'nigga', 'faggot', 'slut', 'whore',
  'bastard', 'dickhead', 'penis', 'vagina', 'pussy', 'boob', 'porn', 'rapist', 'retard', 'paedo', 'pedo', 'hitler',
  'nazi', 'spunk', 'jizz', 'minge', 'bellend', 'tosser', 'arsehole', 'asshole', 'testicle',
];
// Not allowed as a whole word.
const WORDS = [
  'ass', 'arse', 'cock', 'dick', 'tit', 'tits', 'piss', 'prick', 'crap', 'sex', 'sexy', 'knob', 'bum', 'willy',
  'poo', 'poop', 'rape', 'fag', 'fuk', 'shag', 'damn', 'hell', 'nob', 'butt', 'balls', 'kill', 'die', 'stupid', 'idiot', 'loser',
];

const LOOK_ALIKES = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i' };

function plain(text) {
  return text.toLowerCase().replace(/[0-9@$!|]/g, (c) => LOOK_ALIKES[c] || c);
}

/** True when the name contains a word that isn't allowed. */
function isRude(name) {
  const p = plain(name);
  const squashed = p.replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
  const joined = p.replace(/[^a-z]/g, '');
  // "fuuuck" → "fuck": repeated letters are squashed too, for words still 4+ letters long once squashed.
  const hit = (w) => {
    const sq = w.replace(/(.)\1+/g, '$1');
    return joined.includes(w) || (sq.length >= 4 && squashed.includes(sq));
  };
  if (ANYWHERE.some(hit)) return true;
  const words = p.split(/[^a-z]+/).filter(Boolean);
  return words.some((w) => WORDS.includes(w) || WORDS.includes(w.replace(/(.)\1+/g, '$1')));
}

/** A typed name tidied up, or an error message. */
function cleanName(raw) {
  const name = String(raw || '').replace(/[^\p{L}\p{N} '\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (name.length < 2) return { error: 'Type a name of at least 2 letters.' };
  if (isRude(name)) return { error: 'Choose a different name.' };
  return { name };
}

/** A random name not already used in `taken` (a Set of lower-case names). */
function randomName(taken) {
  for (let i = 0; i < 200; i++) {
    const name = `${ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)]} ${ANIMALS[Math.floor(Math.random() * ANIMALS.length)]}`;
    if (!taken.has(name.toLowerCase())) return name;
  }
  return `Player ${Math.floor(Math.random() * 9000) + 1000}`;
}

module.exports = { cleanName, randomName, isRude };
