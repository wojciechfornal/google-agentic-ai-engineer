import { resolve } from 'node:path';
import dotenv from 'dotenv';

import { PersonaAITester } from './persona-ai-tester/persona-ai-tester.ts';
import { scenarios, type Scenario } from './scenarios/index.ts';

const rootEnvPath = resolve(import.meta.dirname, '../../.env');
const { error } = dotenv.config({ path: rootEnvPath });
if (error && (!('code' in error) || error.code !== 'ENOENT')) {
    throw error;
}

/**
 * Demonstrace persona testing with Google Gemini API
 */
const runPersonaAIDemonstration = async () => {

    const projectId = process.env.GOOGLE_CLOUD_PROJECT;

    if (!projectId) {
        throw new Error(`Missing required GOOGLE_CLOUD_PROJECT environment variable (checked ${rootEnvPath}).`);
    }

    const location = process.env.GOOGLE_CLOUD_LOCATION ?? 'global';
    const enterprise = (process.env.GOOGLE_GENAI_USE_ENTERPRISE ?? 'true').trim().toLowerCase() === 'true';
    const model = process.env.GOOGLE_GENAI_MODEL ?? 'gemini-3.8-flash';

    console.log(`Google Cloud Project: ${projectId}`);
    console.log(`Google Cloud Location: ${location}`);
    console.log(`Use Enterprise: ${enterprise ? 'yes' : 'no'}`);

    const personaAITester = new PersonaAITester({ enterprise, projectId, location, model });
    const testScenario = scenarios[0] as Scenario;
    const comparisonResults = await personaAITester.comparePersonas(testScenario);

}

const main = async () => {

    console.log('Role Based Prompting');

    runPersonaAIDemonstration();
    
};

await main();