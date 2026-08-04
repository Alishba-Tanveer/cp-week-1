// ===== Problem 1 =====

const sum = (nums) => nums.reduce((acc, n) => acc + n, 0);

// DEEPER: sumBy
const sumBy = (items, fn) => items.reduce((acc, item) => acc + fn(item), 0);

console.log("===== Problem 1 ======");
console.log("Result of addition:", sum([1, 2, 3, 4]));
console.log("Is sum equal to 10?", sum([1, 2, 3, 4]) === 10);
console.log("Is sum of single zero array 0?", sum([0]) === 0);
console.log("Is sum of empty array 0?", sum([]) === 0);
console.log("Result of sumBy scores:", sumBy([{ score: 2 }, { score: 3 }], (x) => x.score));
console.log("");


// ===== Problem 2 =====

const flatten = (arr) => arr.reduce((acc, x) => acc.concat(x), []);

// DEEPER: flattenDeep (recursive)
const flattenDeep = (arr) =>
  arr.reduce(
    (acc, x) => acc.concat(Array.isArray(x) ? flattenDeep(x) : x),
    []
  );

console.log("===== Problem 2 =====");
console.log(
  "Result of flatten:", 
  flatten([[1,2],[3],[4,5]])
);
console.log(
  "Result of flattenDeep:",
  flattenDeep([
    ["Zainab"],
    ["Hamza"],
    ["Tariq"],
    ["Bilal"],
    ["Ayesha"],
    [["Sana", "Faisal"]],
  ])
);
console.log("");


// ===== Problem 3 =====

const range = (n) => Array.from({ length: n }, (_, i) => i);

// DEEPER: range with start & end
const rangeStartEnd = (start, end) =>
  Array.from({ length: end - start }, (_, i) => start + i);

console.log("====================== Problem 3 =================");
console.log("problem 3.a range output:----", range(4));
console.log("problem 3.b empty range:----", range(0));
console.log("problem 3 deeper range (start-end):----", rangeStartEnd(5, 10));
console.log("");


// ===== Problem 4 =====

const groupBy = (items, keyFn) =>
  items.reduce((acc, item) => {
    const key = keyFn(item);
    (acc[key] ??= []).push(item);
    return acc;
  }, {});

// DEEPER: groupCount
const groupCount = (items, keyFn) =>
  items.reduce((acc, item) => {
    const key = keyFn(item);
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

console.log("=============== Problem 4 ===============================");
console.log(
  "Result of groupBy:",
  groupBy(["a", "bb", "cc"], (s) => String(s.length))
);
console.log(
  "Result of groupCount:",
  groupCount(["a", "bb", "cc"], (s) => String(s.length))
);
console.log(""); // Space between problems


// ===== Problem 5 =====

const uniqueBy = (items, keyFn) => {
  const seen = new Set();
  return items.filter((item) => {
    const key = keyFn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
console.log("");

// DEEPER: Keep last occurrence
const uniqueByLast = (items, keyFn) => {
  const map = items.reduce((acc, item) => acc.set(keyFn(item), item), new Map());
  return Array.from(map.values());
};

const itemsP5 = [
  { userId: 101, role: "admin", name: "Hamza" }, 
  { userId: 101, role: "user", name: "Zainab" }, 
  { userId: 202, role: "guest", name: "Tariq" }
];

console.log("======================= Problem 5 ==========================");
console.log("problem 5 unique items:----", uniqueBy(itemsP5, (x) => x.userId));
console.log("Is unique array length 2?", uniqueBy(itemsP5, (x) => x.userId).length === 2);
console.log("Problem 5 Deeper (keep last):-------", uniqueByLast(itemsP5, (x) => x.userId));
console.log("");


// ===== Problem 6 =====

const sortByThenBy = (items, k1, k2) =>
  [...items].sort((a, b) => a[k1] - b[k1] || a[k2] - b[k2]);

const originalArrP6 = [
  { priority: 3, points: 500 },
  { priority: 1, points: 300 },
  { priority: 1, points: 150 },
  { priority: 2, points: 400 },
];
Object.freeze(originalArrP6);

console.log("========= =================problem 6 =============================");
console.log("new sorted array:", sortByThenBy(originalArrP6, "priority", "points"));
console.log("old original array:", originalArrP6);
console.log("");


// ===== Problem 7 =====

const chunk = (arr, size) => {
  if (size <= 0) throw new Error("Chunk size must be greater than 0");
  return arr.reduce((acc, item, i) => {
    if (i % size === 0) acc.push([item]);
    else acc[acc.length - 1].push(item);
    return acc;
  }, []);
};

console.log("======================== problem 7 =========");
console.log("Chunked array output:", chunk([1, 2, 3, 4, 5], 2));
console.log("Empty chunk output:", chunk([], 3));
console.log("");


// ===== Problem 8 =====

const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);

// DEEPER: compose (right-to-left)
const compose = (...fns) => (x) => fns.reduceRight((v, f) => f(v), x);

console.log("======================= problem 8 =========");
console.log("Result of pipe calculation:", pipe((x) => x * 3, (x) => x + 5)(2)); // (2 * 3) + 5 = 11
console.log("Result of compose calculation:", compose((x) => x * 3, (x) => x + 5)(2)); // (2 + 5) * 3 = 21
console.log("");


// ===== Problem 9 =====

const testPurity = (fn, input) => {
  const frozen = Object.freeze([...input]);
  const res = fn(frozen);
  return res !== frozen && JSON.stringify(frozen) === JSON.stringify(input);
};

console.log("========= problem 9 =========");
console.log(
  "Purity test status for sortByThenBy:",
  testPurity((arr) => sortByThenBy(arr, "priority", "points"), originalArrP6)
);
console.log("");