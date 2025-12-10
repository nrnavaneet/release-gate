import { AppConfig, EnvironmentConfig, GateResult, Provider } from "../types";
import { logger } from "../utils/logger";
import { metrics } from "../utils/metrics";
import { GateService } from "./gate-service";

function isWithinWindow(env: EnvironmentConfig, now: Date): boolean {
  if (!env.rolloutWindow) return true;
  const { days, startHour, endHour, timezone } = env.rolloutWindow;
  // TODO: apply timezone conversion; currently assumes server TZ.
  const day = now.toLocaleString("en-US", { weekday: "short" });
  if (days && !days.includes(day)) return false;
  if (startHour !== undefined && now.getHours() < startHour) return false;
  if (endHour !== undefined && now.getHours() >= endHour) return false;
  return true;
}

export class PipelineManager {
  constructor(
    private readonly config: AppConfig,
    private readonly provider: Provider,
    private readonly env: EnvironmentConfig,
  ) {}

  async run(commit: string, dryRun: boolean): Promise<GateResult> {
    this.assertConcurrency();
    this.assertRolloutWindow();

    const gate = new GateService(this.config, this.provider, this.env);
    const result = await gate.evaluate(commit, dryRun);

    metrics.increment("release_gate.requests", { env: this.env.name, allowed: String(result.allowed) });
    if (!result.allowed) metrics.increment("release_gate.blocked", { env: this.env.name });

    return result;
  }

  private assertConcurrency(): void {
    // In-memory enforcement for now. If multiple instances run, introduce shared locking.
    const limit = this.env.concurrencyLimit;
    if (limit < 1) {
      throw new Error(`Invalid concurrencyLimit for ${this.env.name}`);
    }
    // TODO: track in-flight deployments per environment to enforce limit.
    logger.debug("Concurrency enforcement is stubbed; ensure single instance per env.", {
      env: this.env.name,
      limit,
    });
  }

  private assertRolloutWindow(): void {
    if (!isWithinWindow(this.env, new Date())) {
      throw new Error(`Outside rollout window for environment ${this.env.name}`);
    }
  }
}

