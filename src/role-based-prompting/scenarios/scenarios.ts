import scenariosData from './scenarios.json' with { type: 'json' };

export type Scenario = {
  id: number;
  name: string;
  company_name: string;
  industry: string;
  market_focus: string;
  strategic_question: string;
  additional_context: string;
  use_case: string;
  expected_focus_areas: string[];
};

export const scenarios: Scenario[] = scenariosData;
