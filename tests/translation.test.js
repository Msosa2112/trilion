const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Read the contents of index.html
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf-8');

// Extract the translations object and t function safely
const translationsStart = html.indexOf('const translations = {');
let translationsEnd = html.indexOf('};', translationsStart) + 2;
const translationsStr = html.substring(translationsStart, translationsEnd);

const tStart = html.indexOf('function t(key) {');
const tEnd = html.indexOf('}', tStart) + 1;
const tStr = html.substring(tStart, tEnd);

// Instead of file writes, use Node's VM to execute the logic in an isolated context
const sandbox = {
    currentLang: 'en'
};

vm.createContext(sandbox);

// Run the extracted script in the isolated context
vm.runInContext(`
    ${translationsStr}
    ${tStr}
`, sandbox);

describe('Translation helper t()', () => {
  beforeEach(() => {
    sandbox.currentLang = 'en';
  });

  it('should return the translated string if it exists for the current language', () => {
    expect(sandbox.t('athlete_calendar_title')).toBe("WEEKLY TRAINING CALENDAR");
    expect(sandbox.t('day_monday')).toBe('Monday');
  });

  it('should return the translated string when language is switched', () => {
    sandbox.currentLang = 'es';
    expect(sandbox.t('athlete_calendar_title')).toBe('CRONOGRAMA DE ENTRENAMIENTOS DE LA SEMANA');
  });

  it('should return the key itself if the key is not found in the current language', () => {
    expect(sandbox.t('missing_key')).toBe('missing_key');

    sandbox.currentLang = 'es';
    expect(sandbox.t('world')).toBe('world');
  });

  it('should return the key itself if the current language does not exist in translations', () => {
    sandbox.currentLang = 'fr';
    expect(sandbox.t('athlete_calendar_title')).toBe('athlete_calendar_title');
  });

  it('should handle undefined or null keys gracefully by returning them', () => {
    expect(sandbox.t(undefined)).toBeUndefined();
    expect(sandbox.t(null)).toBeNull();
  });
});
