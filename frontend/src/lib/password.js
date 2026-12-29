// A rough, honest estimate of how long a password would survive guessing.
// It runs entirely in the browser; the password is never stored or sent.

const COMMON = new Set(
  `123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon 123123 baseball abc123 football monkey letmein shadow master 666666
  qwertyuiop 123321 mustang 1234567890 michael 654321 superman 1qaz2wsx 7777777 121212 000000 qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm
  asdfgh hunter buster soccer harley batman andrew tigger sunshine iloveyou charlie robert thomas hockey ranger daniel starwars 112233 george computer
  michelle jessica pepper zxcvbn 555555 11111111 131313 freedom 777777 pass maggie 159753 aaaaaa ginger princess joshua cheese amanda summer love
  ashley nicole chelsea matthew access yankees 987654321 dallas austin thunder taylor matrix admin welcome india krishna sairam root toor changeme
  default guest login omsairam jaimatadi bharat mumbai delhi sachin cricket lakshmi ganesh rahul priya amit test user secret asdfghjkl qwerty123
  password1 abcd1234 abcd passw0rd administrator letmein1 hello welcome1 india123 admin123 pass123 test123 user123 mypassword iloveyou1 football1
  monkey1 master1 shadow1 qwert qwe123 zaq12wsx 1q2w3e4r 1q2w3e 123abc a1b2c3 aa123456 password123 hanuman shiva jaishreeram radhe mahadev vande
  bangalore chennai kolkata hyderabad pune kumar singh sharma patel gupta khan`.split(/\s+/),
);

const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "0987654321", "poiuytrewq", "lkjhgfdsa", "mnbvcxz"];
const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "zyxwvutsrqponmlkjihgfedcba", "01234567890", "09876543210"];

const unleet = (text) => text.replace(/@/g, "a").replace(/0/g, "o").replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/[5$]/g, "s").replace(/7/g, "t").replace(/4/g, "a");

function longestRun(lower, sources) {
  let best = 0;
  for (const source of sources) {
    for (let i = 0; i < lower.length; i += 1) {
      let length = 0;
      while (i + length < lower.length && length < 12) {
        if (!source.includes(lower.slice(i, i + length + 1))) break;
        length += 1;
      }
      if (length > best) best = length;
    }
  }
  return best;
}

function humanTime(seconds) {
  if (!Number.isFinite(seconds) || seconds > 3.15e7 * 1e6) return "millions of years";
  const units = [["year", 3.15e7], ["month", 2.63e6], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [name, size] of units) {
    if (seconds >= size) {
      const n = Math.round(seconds / size);
      return `${n >= 1000 ? `${Math.round(n / 1000).toLocaleString("en-IN")} thousand` : n.toLocaleString("en-IN")} ${name}${n === 1 ? "" : "s"}`;
    }
  }
  return seconds < 1 ? "less than a second" : `${Math.round(seconds)} seconds`;
}

const LABELS = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];

/** Words in the list the passphrase generator draws from (the EFF large list), and what one random word is worth. */
export const WORD_LIST_SIZE = 7776;
const WORD_BITS = Math.log2(WORD_LIST_SIZE);

/**
 * The same scale for every secret, whether its strength was estimated or is known exactly.
 * An attacker who has stolen a password database can try about ten billion guesses a second,
 * and on average finds the secret after trying half the possibilities.
 */
export function strengthOfBits(bits) {
  const score = bits < 30 ? 0 : bits < 45 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  return { score, label: LABELS[score], crackTime: humanTime(Math.pow(2, bits - 1) / 1e10) };
}

/**
 * The most a passphrase can be worth, or null when `value` is not built like one.
 *
 * "Built like one" means words in a single letter-case (mango, Mango or MANGO) joined by
 * one separator each, with digits or symbols allowed only at the ends. Random passwords
 * mix cases and scatter digits, so they are left to the character-based estimate.
 *
 * A word picked at random from a large list is worth about 12.9 bits however long it is,
 * and a short everyday word ("my", "dog") is worth less. People choose words less randomly
 * than dice do, so this is a ceiling, not a promise.
 */
function passphraseCeiling(value) {
  const parts = value.match(/[a-zA-Z]+|[^a-zA-Z]+/g) || [];
  const words = parts.filter((part) => /^[a-zA-Z]/.test(part));
  if (words.length < 3 || !words.every((word) => /^(?:[A-Z]?[a-z]+|[A-Z]+)$/.test(word))) return null;
  let extras = 0;
  for (let i = 0; i < parts.length; i += 1) {
    if (/^[a-zA-Z]/.test(parts[i])) continue;
    if (i === 0 || i === parts.length - 1) extras += parts[i].length;
    else if (!/^[ \-_.,+/]$/.test(parts[i])) return null;
  }
  return words.reduce((sum, word) => sum + Math.min(WORD_BITS, word.length * 2.3 + 1), 0) + extras * 3.3;
}

/**
 * @returns {{score:0|1|2|3|4, label:string, bits:number, crackTime:string, problems:string[], tips:string[]}}
 */
export function assessPassword(password) {
  const value = String(password || "");
  if (!value) return { score: 0, label: "", bits: 0, crackTime: "", problems: [], tips: [] };

  const lower = value.toLowerCase();
  const problems = [];
  let pool = 0;
  if (/[a-z]/.test(value)) pool += 26;
  if (/[A-Z]/.test(value)) pool += 26;
  if (/[0-9]/.test(value)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(value)) pool += 33;
  // Random characters are worth the full size of the alphabet they come from.
  // Runs of letters are almost always words, and words are far easier to guess
  // than their length suggests, so they count for much less.
  const perChar = Math.log2(pool || 1);
  let bits = 0;
  for (const run of value.match(/[a-zA-Z]+|[^a-zA-Z]+/g) || []) {
    const wordLike = /[a-zA-Z]/.test(run[0]) && run.length >= 4;
    bits += wordLike ? run.length * 2.3 + (/[A-Z]/.test(run) && /[a-z]/.test(run) ? 2 : 0) : run.length * perChar;
  }

  // A passphrase is as strong as the number of words in it, not the number of characters.
  const ceiling = passphraseCeiling(value);
  if (ceiling !== null) bits = Math.min(bits, ceiling);

  // The part that carries the meaning once decoration is stripped: "P@ssw0rd123!" → "password".
  // Trim the digits and symbols people bolt on to the ends first, then undo letter swaps.
  const trimmed = lower.replace(/[^a-z]*[0-9][^a-z]*$/, "").replace(/[^a-z0-9@$!|]+$/, "").replace(/^[^a-z@$]+/, "");
  const core = unleet(trimmed);
  const isCommon = COMMON.has(lower) || COMMON.has(unleet(lower)) || (core.length >= 4 && (COMMON.has(core) || COMMON.has(trimmed)));
  if (isCommon) {
    problems.push("It is, or is built on, one of the most commonly used passwords. Attackers try these first.");
    bits = Math.min(bits, 10 + Math.max(0, value.length - core.length) * 2);
  }
  if (/^(.)\1+$/.test(value)) {
    problems.push("It is one character repeated.");
    bits = Math.min(bits, 8);
  } else if (/(.)\1{2,}/.test(value)) {
    problems.push("It repeats the same character several times in a row.");
    bits -= 6;
  }
  const keyboard = longestRun(lower, KEYBOARD_ROWS);
  const sequence = longestRun(lower, SEQUENCES);
  if (keyboard >= 4) {
    problems.push("It contains a keyboard pattern such as “qwerty” or “asdf”.");
    bits -= keyboard * 3.5;
  }
  if (sequence >= 4 && sequence >= keyboard) {
    problems.push("It contains a run such as “1234” or “abcd”.");
    bits -= sequence * 3.5;
  }
  if (/(19[5-9]\d|20[0-4]\d)/.test(value)) {
    problems.push("It contains a year. Birth years and anniversaries are among the first things tried.");
    bits -= 8;
  }
  if (/^\d+$/.test(value)) {
    problems.push(value.length === 10 ? "It looks like a phone number. People who know you can guess it." : "It is made only of digits.");
    bits -= value.length === 10 ? 12 : 0;
  }
  if (value.length < 12) problems.push(`It is ${value.length} characters long. Length matters more than symbols; aim for 14 or more.`);
  if (/^[A-Z][a-z]+\d{1,4}[!@#$%^&*]?$/.test(value)) {
    problems.push("It follows the pattern “Word + numbers + symbol”, which guessing tools are built to try.");
    bits -= 10;
  }

  bits = Math.max(1, Math.round(bits));
  const { score, crackTime } = strengthOfBits(bits);

  const tips = [];
  if (score < 3) tips.push("Use five or more random words, such as “mango-rickshaw-violet-thunder-copper”. Long and memorable beats short and complicated.");
  if (score < 4) tips.push("Better still, let a password manager create and remember a different random password for every account.");
  tips.push("Switch on two-step sign-in wherever it is offered. It protects you even if a password leaks.");

  return { score, label: LABELS[score], bits, crackTime, problems, tips };
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*-_=+";

/** Uniform integer in [0, max) using Web Crypto (no modulo bias). */
function randomInt(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    globalThis.crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

/**
 * The word list, fetched only on the password page. The four hyphenated entries
 * ("yo-yo", "t-shirt"…) are left out so that every word is one plain word.
 */
export const loadWordList = () => import("./wordlist.js").then((module) => module.WORDS.filter((word) => /^[a-z]+$/.test(word)));

/**
 * Random words from `list`, chosen with the browser's cryptographic random source.
 * The list must be large: a passphrase is only as strong as words × log2(list size),
 * and a short list makes even a long passphrase trivial to guess.
 */
export function generatePassphrase({ words = 6, separator = "-", list } = {}) {
  if (!Array.isArray(list) || list.length < 2048) throw new Error("generatePassphrase needs a word list of at least 2,048 words");
  const count = Math.max(5, Math.min(10, Number(words) || 6));
  return Array.from({ length: count }, () => list[randomInt(list.length)]).join(separator);
}

export function generatePassword({ length = 18 } = {}) {
  const len = Math.max(12, Math.min(48, Number(length) || 18));
  return Array.from({ length: len }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

/** Exact strength of a generated secret: no estimate involved, because we know how it was made. */
export const passphraseBits = (words, listSize = WORD_LIST_SIZE) => words * Math.log2(listSize);
export const randomPasswordBits = (length) => length * Math.log2(ALPHABET.length);
