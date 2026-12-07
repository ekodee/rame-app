import type { ScenarioConfig, ScenarioId } from '../../core/types/game';
import { kosKosan404Scenario } from './scenarios/kos-kosan-404';
import { werewolfScenario } from './scenarios/werewolf';

export const SCENARIOS: Record<ScenarioId, ScenarioConfig> = {
  kos_kosan_404: kosKosan404Scenario,
  werewolf: werewolfScenario,
};

export function getScenarioConfig(scenarioId: ScenarioId): ScenarioConfig {
  return SCENARIOS[scenarioId] ?? kosKosan404Scenario;
}