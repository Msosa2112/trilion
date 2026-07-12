/**
 * @jest-environment node
 */

const fs = require('fs');
const path = require('path');

let getLocalizedValue;

beforeAll(() => {
  const htmlContent = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');

  // Use a more robust regex that ignores spacing variations and trailing characters
  const regex = /function\s+getLocalizedValue\s*\(\s*val\s*\)\s*\{[\s\S]*?return\s+val\s*\|\|\s*'(?:[^'\\]|\\.)*'\s*;\s*\}/;

  const match = htmlContent.match(regex);
  if (!match) {
    throw new Error("Could not extract getLocalizedValue function. Please verify the function definition in index.html");
  }

  // Safely evaluate using Function constructor
  getLocalizedValue = new Function('val', `
    ${match[0]}
    return getLocalizedValue(val);
  `);
});

describe('getLocalizedValue', () => {
  beforeEach(() => {
    // Set a default language for tests
    global.currentLang = 'en';
  });

  afterEach(() => {
    delete global.currentLang;
  });

  it('should return the localized string for the current language if it exists', () => {
    global.currentLang = 'es';
    const val = { en: 'Hello', es: 'Hola', fr: 'Bonjour' };
    expect(getLocalizedValue(val)).toBe('Hola');
  });

  it('should fall back to "en" if the current language string does not exist', () => {
    global.currentLang = 'fr';
    const val = { en: 'Hello', es: 'Hola' };
    expect(getLocalizedValue(val)).toBe('Hello');
  });

  it('should return an empty string if neither the current language nor "en" exists in the object', () => {
    global.currentLang = 'fr';
    const val = { es: 'Hola', it: 'Ciao' };
    expect(getLocalizedValue(val)).toBe('');
  });

  it('should return the value itself if it is a string', () => {
    global.currentLang = 'en';
    const val = 'Simple String';
    expect(getLocalizedValue(val)).toBe('Simple String');
  });

  it('should return the value itself if it is a number', () => {
    global.currentLang = 'en';
    const val = 42;
    expect(getLocalizedValue(val)).toBe(42);
  });

  it('should return an empty string if the value is null', () => {
    global.currentLang = 'en';
    expect(getLocalizedValue(null)).toBe('');
  });

  it('should return an empty string if the value is undefined', () => {
    global.currentLang = 'en';
    expect(getLocalizedValue(undefined)).toBe('');
  });

  it('should return an empty string if the value is an empty string', () => {
    global.currentLang = 'en';
    expect(getLocalizedValue('')).toBe('');
  });
});
