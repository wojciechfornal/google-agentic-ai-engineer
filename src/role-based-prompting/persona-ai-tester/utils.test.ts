import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Scenario } from '../scenarios/index.ts';
import type { TestPersonaWithScenarioResponse } from './persona-ai-tester.ts';
import { countSubstringMatches, formatResultAsMarkdown } from './utils.ts';

const TEST_SCENARIO: Scenario = {
  id: 1,
  name: 'EcoTech Solar Expansion',
  company_name: 'EcoTech Solutions',
  industry: 'Clean Technology',
  market_focus: 'residential solar energy systems',
  strategic_question: 'Should we expand into commercial solar?',
  additional_context: 'Strong technical capabilities.',
  use_case: 'Market expansion analysis',
  expected_focus_areas: ['ROI', 'market sizing'],
};

const SUCCESS_RESPONSE: TestPersonaWithScenarioResponse = {
  result: {
    persona: 'business_analyst',
    scenario: TEST_SCENARIO.name,
    response: 'Analysis body',
    generationTimeMs: 1234.5,
    generationTimeFormatted: '1.23s',
    tokenCount: 42,
    qualityAnalysis: {
      keywordCoverage: 0.5,
      frameworkMentions: 2,
      structureScore: 1,
      responseLength: 2,
      qualityScore: 0.4,
      personaAlignment: 'Low',
    },
  },
};

const ERROR_RESPONSE: TestPersonaWithScenarioResponse = {
  error: 'Something went wrong',
};

describe('formatResultAsMarkdown', () => {
  it('includes the provided ISO 8601 UTC timestamp for a success response', () => {
    const generatedAt = new Date('2026-12-19T21:57:11.000Z');
    const markdown = formatResultAsMarkdown(
      'business_analyst',
      'Business Analyst',
      TEST_SCENARIO,
      'Prompt text',
      SUCCESS_RESPONSE,
      generatedAt,
    );

    assert.ok(markdown.includes('- **Token Count:** 42\n- **Generated At:** 2026-12-19T21:57:11.000Z'));
  });

  it('includes the provided ISO 8601 UTC timestamp for an error response', () => {
    const generatedAt = new Date('2026-12-19T21:57:11.000Z');
    const markdown = formatResultAsMarkdown(
      'business_analyst',
      'Business Analyst',
      TEST_SCENARIO,
      'Prompt text',
      ERROR_RESPONSE,
      generatedAt,
    );

    assert.ok(markdown.includes('- **Status:** Error\n- **Generated At:** 2026-12-19T21:57:11.000Z'));
  });

  it('defaults to the current ISO 8601 UTC timestamp when generatedAt is omitted', () => {
    const before = Date.now();
    const markdown = formatResultAsMarkdown(
      'business_analyst',
      'Business Analyst',
      TEST_SCENARIO,
      'Prompt text',
      SUCCESS_RESPONSE,
    );
    const after = Date.now();

    const match = markdown.match(/^- \*\*Generated At:\*\* (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)$/m);
    assert.ok(match && match[1], 'Expected a Generated At ISO 8601 UTC line');
    const parsed = Date.parse(match[1]);
    assert.ok(parsed >= before && parsed <= after, `Expected ${match[1]} to fall between ${before} and ${after}`);
  });
});

describe('countSubstringMatches', () => {
  it('matches raw substrings by default and when useWordBoundary is false', () => {
    assert.equal(countSubstringMatches('android development', ['roi']), 1);
    assert.equal(countSubstringMatches('android development', ['roi'], false), 1);
    assert.equal(countSubstringMatches('android and heroic roil', ['roi', 'and']), 2);
  });

  it('does not match partial words in word-boundary mode', () => {
    assert.equal(countSubstringMatches('android', ['roi'], true), 0);
    assert.equal(countSubstringMatches('heroic', ['roi'], true), 0);
    assert.equal(countSubstringMatches('roil', ['roi'], true), 0);
    assert.equal(countSubstringMatches('android heroic roil', ['roi'], true), 0);
  });

  it('matches standalone terms at boundaries and around punctuation in word-boundary mode', () => {
    assert.equal(countSubstringMatches('roi', ['roi'], true), 1);
    assert.equal(countSubstringMatches('roi is high', ['roi'], true), 1);
    assert.equal(countSubstringMatches('strong roi', ['roi'], true), 1);
    assert.equal(countSubstringMatches('high roi.', ['roi'], true), 1);
    assert.equal(countSubstringMatches('focus on (roi) metrics', ['roi'], true), 1);
    assert.equal(countSubstringMatches('compare roi/npv ratios', ['roi', 'npv'], true), 2);
    assert.equal(countSubstringMatches('an roi-driven plan', ['roi'], true), 1);
  });

  it('handles multi-word phrases in word-boundary mode', () => {
    assert.equal(countSubstringMatches('our market share grew', ['market share'], true), 1);
    assert.equal(countSubstringMatches('supermarket share grew', ['market share'], true), 0);
    assert.equal(countSubstringMatches('a market shareholder voted', ['market share'], true), 0);
  });

  it('counts repeated occurrences of the same term only once', () => {
    assert.equal(countSubstringMatches('roi roi android roi', ['roi']), 1);
    assert.equal(countSubstringMatches('roi roi roi', ['roi'], true), 1);
  });

  it('escapes regex metacharacters in terms', () => {
    assert.equal(countSubstringMatches('axb', ['a.b'], true), 0);
    assert.equal(countSubstringMatches('a.b', ['a.b'], true), 1);
    assert.doesNotThrow(() => countSubstringMatches('call foo(bar) now', ['foo(bar)'], true));
    assert.equal(countSubstringMatches('call foo(bar) now', ['foo(bar)']), 1);
  });

  it('returns 0 for empty terms and skips empty strings in word-boundary mode', () => {
    assert.equal(countSubstringMatches('roi analysis', []), 0);
    assert.equal(countSubstringMatches('roi analysis', [], true), 0);
    assert.equal(countSubstringMatches('roi analysis', [''], true), 0);
  });

  it('remains case-sensitive in both modes', () => {
    assert.equal(countSubstringMatches('high ROI', ['roi']), 0);
    assert.equal(countSubstringMatches('Android ROI', ['roi'], true), 0);
    assert.equal(countSubstringMatches('Android ROI', ['ROI'], true), 1);
  });
});
