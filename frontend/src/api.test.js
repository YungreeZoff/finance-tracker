import { describe, test, expect, beforeEach } from 'vitest';
import { getServerUrl, setServerUrl, clearServerUrl, formatMoney, calcRemaining } from './api.js';

beforeEach(() => {
  localStorage.clear();
});

describe('server url storage', () => {
  test('returns empty string when not set', () => {
    expect(getServerUrl()).toBe('');
  });

  test('setServerUrl stores trimmed url', () => {
    setServerUrl('http://localhost:3000/');
    expect(getServerUrl()).toBe('http://localhost:3000');
  });

  test('clearServerUrl removes value', () => {
    setServerUrl('http://localhost:3000');
    clearServerUrl();
    expect(getServerUrl()).toBe('');
  });
});

describe('formatMoney', () => {
  test('formats number with ru-RU separators', () => {
    const s = formatMoney(12345);
    expect(s.replace(/\s/g, ' ')).toBe('12 345');
  });
});

describe('calcRemaining', () => {
  test('returns negative when over budget', () => {
    expect(calcRemaining(3000, 3500)).toBe(-500);
  });

  test('returns positive when under budget', () => {
    expect(calcRemaining(5000, 1000)).toBe(4000);
  });
});
