import { Provider } from "../types";
import { logger } from "../utils/logger";

export class HelmProvider implements Provider {
  constructor(
    private readonly chartPath: string,
    private readonly releaseName: string,
    private readonly namespace: string,
    private readonly valuesFile?: string,
  ) {}

  async diff(commit: string): Promise<string> {
    // Placeholder: helm diff plugin invocation.
    logger.debug("Helm diff stub", { commit, release: this.releaseName, chart: this.chartPath });
    return "helm diff not implemented";
  }

  async apply(commit: string): Promise<void> {
    logger.info("Installing/upgrading Helm release", {
      commit,
      release: this.releaseName,
      chart: this.chartPath,
      namespace: this.namespace,
    });
  }

  async rollback(commit: string): Promise<void> {
    // TODO: add rollback parity with Kubernetes provider; include revision selection.
    logger.warn("Helm rollback stub", { commit, release: this.releaseName, namespace: this.namespace });
  }
}

