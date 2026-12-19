import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

import type { PersonaKey } from '../personas/index.ts';
import { PersonaAITester } from './persona-ai-tester.ts';

type MockPersonaResult = {
  result: {
    persona: PersonaKey;
    response: string;
  };
};

const MOCK_JSON_PATH = resolve(
  import.meta.dirname,
  '../../mock/business-analyst-ecotech-solar-expansion.json',
);

describe('PersonaAITester.analyzeResponseQuality', () => {

  it('returns an object with a numeric qualityScore for a mocked model response', async () => {
    
    const rawMock = await readFile(MOCK_JSON_PATH, 'utf-8');
    const mockPayload = JSON.parse(rawMock) as MockPersonaResult;

    const tester = new PersonaAITester({
      enterprise: true,
      projectId: 'test-project',
      location: 'global',
      model: 'gemini-3.8-flash',
    });

    const analysis = tester.analyzeResponseQuality(
      mockPayload.result.response,
      mockPayload.result.persona,
    );

    assert.equal(typeof analysis.keywordCoverage, 'number');
    assert.equal(typeof analysis.frameworkMentions, 'number');
    assert.equal(typeof analysis.structureScore, 'number');
    assert.equal(typeof analysis.responseLength, 'number');
    assert.equal(typeof analysis.qualityScore, 'number');
    assert.equal(typeof analysis.personaAlignment, 'string');

  });
});