export interface ElementSeed {
  name: string;
  symbol: string;
  atomicNumber: number;
  group: number;
  period: number;
  category: 'alkali' | 'alkaline' | 'transition' | 'metalloid' | 'nonmetal' | 'halogen' | 'noble' | 'default';
}

export const CHEMISTRY_ELEMENTS: ElementSeed[] = [
  { name: 'Hydrogen', symbol: 'H', atomicNumber: 1, group: 1, period: 1, category: 'nonmetal' },
  { name: 'Helium', symbol: 'He', atomicNumber: 2, group: 18, period: 1, category: 'noble' },
  { name: 'Lithium', symbol: 'Li', atomicNumber: 3, group: 1, period: 2, category: 'alkali' },
  { name: 'Beryllium', symbol: 'Be', atomicNumber: 4, group: 2, period: 2, category: 'alkaline' },
  { name: 'Boron', symbol: 'B', atomicNumber: 5, group: 13, period: 2, category: 'metalloid' },
  { name: 'Carbon', symbol: 'C', atomicNumber: 6, group: 14, period: 2, category: 'nonmetal' },
  { name: 'Nitrogen', symbol: 'N', atomicNumber: 7, group: 15, period: 2, category: 'nonmetal' },
  { name: 'Oxygen', symbol: 'O', atomicNumber: 8, group: 16, period: 2, category: 'nonmetal' },
  { name: 'Fluorine', symbol: 'F', atomicNumber: 9, group: 17, period: 2, category: 'halogen' },
  { name: 'Neon', symbol: 'Ne', atomicNumber: 10, group: 18, period: 2, category: 'noble' },
  { name: 'Sodium', symbol: 'Na', atomicNumber: 11, group: 1, period: 3, category: 'alkali' },
  { name: 'Magnesium', symbol: 'Mg', atomicNumber: 12, group: 2, period: 3, category: 'alkaline' },
  { name: 'Aluminium', symbol: 'Al', atomicNumber: 13, group: 13, period: 3, category: 'default' },
  { name: 'Silicon', symbol: 'Si', atomicNumber: 14, group: 14, period: 3, category: 'metalloid' },
  { name: 'Phosphorus', symbol: 'P', atomicNumber: 15, group: 15, period: 3, category: 'nonmetal' },
  { name: 'Sulfur', symbol: 'S', atomicNumber: 16, group: 16, period: 3, category: 'nonmetal' },
  { name: 'Chlorine', symbol: 'Cl', atomicNumber: 17, group: 17, period: 3, category: 'halogen' },
  { name: 'Argon', symbol: 'Ar', atomicNumber: 18, group: 18, period: 3, category: 'noble' },
  { name: 'Potassium', symbol: 'K', atomicNumber: 19, group: 1, period: 4, category: 'alkali' },
  { name: 'Calcium', symbol: 'Ca', atomicNumber: 20, group: 2, period: 4, category: 'alkaline' },
  { name: 'Scandium', symbol: 'Sc', atomicNumber: 21, group: 3, period: 4, category: 'transition' },
  { name: 'Titanium', symbol: 'Ti', atomicNumber: 22, group: 4, period: 4, category: 'transition' },
  { name: 'Vanadium', symbol: 'V', atomicNumber: 23, group: 5, period: 4, category: 'transition' },
  { name: 'Chromium', symbol: 'Cr', atomicNumber: 24, group: 6, period: 4, category: 'transition' },
  { name: 'Manganese', symbol: 'Mn', atomicNumber: 25, group: 7, period: 4, category: 'transition' },
  { name: 'Iron', symbol: 'Fe', atomicNumber: 26, group: 8, period: 4, category: 'transition' },
  { name: 'Cobalt', symbol: 'Co', atomicNumber: 27, group: 9, period: 4, category: 'transition' },
  { name: 'Nickel', symbol: 'Ni', atomicNumber: 28, group: 10, period: 4, category: 'transition' },
  { name: 'Copper', symbol: 'Cu', atomicNumber: 29, group: 11, period: 4, category: 'transition' },
  { name: 'Zinc', symbol: 'Zn', atomicNumber: 30, group: 12, period: 4, category: 'transition' },
  { name: 'Gallium', symbol: 'Ga', atomicNumber: 31, group: 13, period: 4, category: 'default' },
  { name: 'Germanium', symbol: 'Ge', atomicNumber: 32, group: 14, period: 4, category: 'metalloid' },
  { name: 'Arsenic', symbol: 'As', atomicNumber: 33, group: 15, period: 4, category: 'metalloid' },
  { name: 'Selenium', symbol: 'Se', atomicNumber: 34, group: 16, period: 4, category: 'nonmetal' },
  { name: 'Bromine', symbol: 'Br', atomicNumber: 35, group: 17, period: 4, category: 'halogen' },
  { name: 'Krypton', symbol: 'Kr', atomicNumber: 36, group: 18, period: 4, category: 'noble' }
];

export default CHEMISTRY_ELEMENTS;
