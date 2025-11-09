import ELEMENTS from '../data/elements';
import COMPOUNDS from '../data/compounds';

const VARIANT_REPLACEMENTS = [
  [/klorid/g, 'klorür'],
  [/klorur/g, 'klorür'],
  [/sulfat/g, 'sülfat'],
  [/sulfurik/g, 'sülfürik'],
  [/nitric/g, 'nitrik'],
  [/asid/g, 'asit'],
  [/hidrojen florür/g, 'hidroflorik asit']
];

const COMPOUND_MAP = COMPOUNDS.reduce((acc, item) => {
  acc[item.formula.toLowerCase()] = item.nameTR;
  return acc;
}, {});

const NAME_TO_FORMULA = {};
COMPOUNDS.forEach(item => {
  NAME_TO_FORMULA[normalizeName(item.nameTR)] = item.formula;
});
ELEMENTS.forEach(element => {
  NAME_TO_FORMULA[normalizeName(element.nameTR)] = element.symbol;
});

const METAL_SET = new Set(['Li', 'Na', 'K', 'Mg', 'Ca', 'Fe', 'Cu', 'Zn', 'Ag', 'Al']);

function normalizeName(value = '') {
  const lower = value.trim().toLocaleLowerCase('tr-TR');
  return VARIANT_REPLACEMENTS.reduce(
    (acc, [pattern, replacement]) => acc.replace(pattern, replacement),
    lower
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeFormulaText(value = '') {
  return value.replace(/\s+/g, '').toUpperCase();
}

export function formatFormula(formula = '') {
  return formula.replace(/\d/g, digit => String.fromCharCode(0x2080 + Number(digit)));
}

export function parseFormula(formula = '') {
  const clean = formula.replace(/\s+/g, '');
  const { counts } = parseGroup(clean, 0);
  return counts;
}

function parseGroup(str, startIndex) {
  let index = startIndex;
  const counts = {};

  while (index < str.length) {
    const char = str[index];
    if (char === '(') {
      const inner = parseGroup(str, index + 1);
      index = inner.index;
      const numberToken = readNumber(str, index);
      index = numberToken.nextIndex;
      mergeCounts(counts, inner.counts, numberToken.value);
      continue;
    }
    if (char === ')') {
      return { counts, index: index + 1 };
    }
    if (/[A-Z]/.test(char)) {
      let symbol = char;
      index += 1;
      while (index < str.length && /[a-z]/.test(str[index])) {
        symbol += str[index];
        index += 1;
      }
      const numberToken = readNumber(str, index);
      index = numberToken.nextIndex;
      counts[symbol] = (counts[symbol] || 0) + numberToken.value;
      continue;
    }
    index += 1;
  }

  return { counts, index };
}

function readNumber(str, startIndex) {
  let index = startIndex;
  let digits = '';
  while (index < str.length && /\d/.test(str[index])) {
    digits += str[index];
    index += 1;
  }
  return {
    value: digits ? parseInt(digits, 10) : 1,
    nextIndex: index
  };
}

function mergeCounts(target, source, multiplier) {
  Object.keys(source).forEach(key => {
    target[key] = (target[key] || 0) + source[key] * multiplier;
  });
}

export function nameFromFormula(formula = '') {
  const clean = formula.trim();
  if (!clean) return '';
  const directMatch = COMPOUND_MAP[clean.toLowerCase()];
  if (directMatch) {
    return directMatch;
  }
  const parsed = parseFormula(clean);
  const elements = Object.keys(parsed);
  if (elements.length === 1) {
    const element = ELEMENTS.find(el => el.symbol.toLowerCase() === elements[0].toLowerCase());
    if (element) {
      return `${element.nameTR} elementi`;
    }
  }
  if (clean.startsWith('H') && elements.includes('O')) {
    return 'Oksiasit';
  }
  if (clean.startsWith('H')) {
    const target = elements.find(key => key !== 'H');
    if (target) {
      const element = ELEMENTS.find(el => el.symbol === target);
      if (element) {
        return `Hidro${element.nameTR.toLowerCase()} asit`;
      }
    }
  }
  if (elements.length === 2 && METAL_SET.has(elements[0])) {
    const nonMetal = ELEMENTS.find(el => el.symbol === elements[1]);
    if (nonMetal) {
      return `${nonMetal.nameTR.toLowerCase()} tuzu`;
    }
  }
  return 'Genel bileşik';
}

export function formulaFromName(nameTR = '') {
  const normalized = normalizeName(nameTR);
  if (!normalized) return '';
  if (NAME_TO_FORMULA[normalized]) {
    return NAME_TO_FORMULA[normalized];
  }
  if (/asit$/.test(normalized) && normalized.startsWith('hidro')) {
    const root = normalized.replace(/^hidro/, '').replace(/ asit$/, '').trim();
    const matching = ELEMENTS.find(el => normalizeName(el.nameTR).startsWith(root));
    if (matching) {
      return `H${matching.symbol}`;
    }
  }
  return '';
}

export function compareAnswers(expected, given, type = 'text') {
  if (!expected) return false;
  if (type === 'formula') {
    return normalizeFormulaText(expected) === normalizeFormulaText(given || '');
  }
  return normalizeName(expected) === normalizeName(given || '');
}

export function normalizeAnswer(value = '') {
  return normalizeName(value);
}
