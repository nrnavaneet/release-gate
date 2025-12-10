import { loadConfig } from "./config";
import { logger } from "./utils/logger";
import { PipelineManager } from "./core/pipeline-manager";
import { KubernetesProvider } from "./providers/kubernetes-provider";
import { HelmProvider } from "./providers/helm-provider";
import { AppConfig, EnvironmentConfig, Provider } from "./types";

interface CliArgs {
  env: string;
  commit: string;
  dryRun: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const args: Record<string, string | boolean> = {};
  argv.forEach((arg, idx) => {
    if (arg.startsWith("--")) {
      const key = arg.replace("--", "");
      const next = argv[idx + 1];
      if (next && !next.startsWith("--")) {
        args[key] = next;
      } else {
        args[key] = true;
      }
    }
  });

  const env = (args.env as string) || "";
  const commit = (args.commit as string) || "";
  const dryRun = Boolean(args["dry-run"] || args.dryRun);
  if (!env) throw new Error("Missing --env");
  if (!commit) throw new Error("Missing --commit");
  return { env, commit, dryRun };
}

function createProvider(env: EnvironmentConfig, config: AppConfig): Provider {
  const providerCfg = config.providers[env.name];
  if (providerCfg.type === "kubernetes") {
    return new KubernetesProvider(providerCfg.namespace || "default");
  }
  if (providerCfg.type === "helm") {
    return new HelmProvider(
      providerCfg.chartPath || "",
      providerCfg.releaseName || env.name,
      providerCfg.namespace || "default",
      providerCfg.valuesFile,
    );
  }
  throw new Error(`Unknown provider type for env ${env.name}`);
}

async function main(): Promise<void> {
  try {
    const args = parseArgs(process.argv.slice(2));
    const config = loadConfig();
    const env = config.environments.find((e) => e.name === args.env);
    if (!env) throw new Error(`Environment ${args.env} not configured`);

    const provider = createProvider(env, config);
    const pipeline = new PipelineManager(config, provider, env);
    const result = await pipeline.run(args.commit, args.dryRun);

    if (result.allowed) {
      logger.info("Gate passed", { env: env.name, warnings: result.warnings });
    } else {
      logger.warn("Gate blocked", { env: env.name, reason: result.reason, warnings: result.warnings });
      process.exitCode = 1;
    }
  } catch (err) {
    const error = err as Error;
    logger.error("Gate failed", { error: error.message });
    process.exitCode = 1;
  }
}

void main();

