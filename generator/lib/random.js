// Gerador de aleatoriedade DETERMINÍSTICA (seeded).
// Mesma seed = mesmo resultado. Isso garante que cada página (serviço+local)
// tenha conteúdo único, mas estável entre builds (não muda a cada geração).

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// PRNG mulberry32 — rápido e bom o suficiente para variação de conteúdo.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Rng {
  constructor(seedStr) {
    this.rand = mulberry32(hashString(seedStr));
  }
  // número entre 0 e 1
  next() {
    return this.rand();
  }
  // inteiro entre min e max (inclusive)
  int(min, max) {
    return min + Math.floor(this.rand() * (max - min + 1));
  }
  // escolhe um item do array
  pick(arr) {
    return arr[Math.floor(this.rand() * arr.length)];
  }
  // embaralha o array (cópia) — Fisher-Yates
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // pega N itens distintos do array
  sample(arr, n) {
    return this.shuffle(arr).slice(0, Math.min(n, arr.length));
  }
  // chance booleana (prob entre 0 e 1)
  chance(prob) {
    return this.rand() < prob;
  }
}

module.exports = { Rng, hashString };
