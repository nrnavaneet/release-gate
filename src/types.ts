export type EnvironmentName = string;

export interface EnvironmentConfig {
  name: EnvironmentName;
  kubeContext: string;
  concurrencyLimit: number;
  rolloutWindow?: {
    days?: string[]; // e.g. ["Mon", "Tue", "Wed"]
    startHour?: number; // 0-23
    endHour?: number; // 0-23
    timezone?: string;
  };
}

export interface ProviderConfig {
  type: "kubernetes" | "helm";
  namespace?: string;
  chartPath?: string;
  releaseName?: string;
  valuesFile?: string;
}

export interface PolicyConfig {
  requireSignedImages?: boolean;
  maxUnavailable?: number;
  driftCheck?: boolean;
  blockOnWarnings?: boolean;
}

export interface AppConfig {
  environments: EnvironmentConfig[];
  providers: Record<EnvironmentName, ProviderConfig>;
  policies: PolicyConfig;
}

export interface GateResult {
  environment: EnvironmentName;
  allowed: boolean;
  reason?: string;
  warnings?: string[];
}

export interface Provider {
  diff(commit: string): Promise<string>;
  apply(commit: string): Promise<void>;
  rollback?(commit: string): Promise<void>;
}

