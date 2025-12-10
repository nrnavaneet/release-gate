import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { AppConfig, EnvironmentConfig, ProviderConfig } from "./types";

function assertEnvironment(env: EnvironmentConfig): void {
  if (!env.name) throw new Error("Environment name is required");
  if (!env.kubeContext) throw new Error(`Missing kubeContext for environment ${env.name}`);
  if (env.concurrencyLimit < 1) {
    throw new Error(`concurrencyLimit must be >=1 for environment ${env.name}`);
  }
}

function assertProvider(name: string, provider: ProviderConfig): void {
  if (!provider.type) throw new Error(`Provider type is required for ${name}`);
  if (provider.type === "helm" && !provider.chartPath) {
    throw new Error(`Helm provider for ${name} requires chartPath`);
  }
}

export function loadConfig(): AppConfig {
  const configPath = process.env.RELEASE_GATE_CONFIG;
  if (!configPath) throw new Error("RELEASE_GATE_CONFIG is not set");

  const absolute = path.isAbsolute(configPath) ? configPath : path.join(process.cwd(), configPath);
  const raw = fs.readFileSync(absolute, "utf8");
  const parsed = yaml.load(raw) as AppConfig;

  if (!parsed.environments || parsed.environments.length === 0) {
    throw new Error("At least one environment must be configured");
  }

  parsed.environments.forEach(assertEnvironment);

  if (!parsed.providers) throw new Error("providers section is required");

  parsed.environments.forEach((env) => {
    const provider = parsed.providers[env.name];
    if (!provider) throw new Error(`Missing provider for environment ${env.name}`);
    assertProvider(env.name, provider);
  });

  parsed.policies = parsed.policies || {};
  return parsed;
}

