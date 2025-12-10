import { AppConfig, EnvironmentConfig, GateResult, PolicyConfig, Provider } from "../types";
import { logger } from "../utils/logger";

export class GateService {
  constructor(
    private readonly config: AppConfig,
    private readonly provider: Provider,
    private readonly env: EnvironmentConfig,
  ) {}

  async evaluate(commit: string, dryRun: boolean): Promise<GateResult> {
    const warnings: string[] = [];
    const policies = this.config.policies;

    this.validateConfig(policies);
    await this.checkImageProvenance(commit, policies, warnings);
    await this.checkDependencies(policies, warnings);
    await this.checkDrift(policies, warnings);

    if (policies.blockOnWarnings && warnings.length > 0) {
      return { environment: this.env.name, allowed: false, reason: warnings.join("; "), warnings };
    }

    if (!dryRun) {
      await this.provider.apply(commit);
    }

    return { environment: this.env.name, allowed: true, warnings };
  }

  private validateConfig(policies: PolicyConfig): void {
    if (policies.maxUnavailable !== undefined && policies.maxUnavailable < 0) {
      throw new Error("maxUnavailable cannot be negative");
    }
  }

  private async checkImageProvenance(commit: string, policies: PolicyConfig, warnings: string[]) {
    if (!policies.requireSignedImages) return;
    // Placeholder: real implementation would verify image signatures for all manifests tied to the commit.
    logger.debug("Checking image signatures", { commit });
    warnings.push("Image signature validation is stubbed; ensure CI attestation is enabled.");
  }

  private async checkDependencies(policies: PolicyConfig, warnings: string[]) {
    // TODO: inspect required services (db/cache/message bus) per env; block if not ready.
    logger.debug("Dependency readiness check stubbed", { env: this.env.name });
    if (policies.blockOnWarnings) {
      warnings.push("Dependency readiness checks are incomplete for this environment.");
    }
  }

  private async checkDrift(policies: PolicyConfig, warnings: string[]) {
    if (!policies.driftCheck) return;
    // TODO: compare rendered manifests to live cluster to detect drift before apply.
    logger.debug("Drift check stubbed", { env: this.env.name });
    warnings.push("Config drift detection is not fully implemented; verify manually.");
  }
}

