import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatAmount,
  formatMonthLabel,
  formatSignedAmount,
  formatSignedPercent,
} from '../format.ts';

describe('format', () => {
  it('formats yen amounts', () => {
    assert.equal(formatAmount(25000000), '¥25,000,000');
    assert.equal(formatAmount(0), '¥0');
    assert.equal(formatAmount(-1200), '-¥1,200');
  });

  it('adds a plus sign to positive diffs only', () => {
    assert.equal(formatSignedAmount(1200), '+¥1,200');
    assert.equal(formatSignedAmount(0), '¥0');
    assert.equal(formatSignedAmount(-1200), '-¥1,200');
  });

  it('formats signed percentages', () => {
    assert.equal(formatSignedPercent(4.25), '+4.3%');
    assert.equal(formatSignedPercent(0), '+0.0%');
    assert.equal(formatSignedPercent(-1), '-1.0%');
  });

  it('formats month labels', () => {
    assert.equal(formatMonthLabel(11), '11月');
  });
});
