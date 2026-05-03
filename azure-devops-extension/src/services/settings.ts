import * as SDK from "azure-devops-extension-sdk";
import { ExtensionSettings } from "../types";

const SETTINGS_KEY = "ai-pr-reviewer-settings";
const DEFAULT_API_ENDPOINT = "https://api.ai-pr-reviewer.com";

export async function loadSettings(): Promise<ExtensionSettings> {
  await SDK.init();
  const dataService = await SDK.getService<any>(
    "ms.vss-features.extension-data-service"
  );
  const stored = await dataService.getValue<Partial<ExtensionSettings>>(
    SETTINGS_KEY,
    { scopeType: "User", defaultValue: {} }
  );
  return {
    apiEndpoint: stored.apiEndpoint || DEFAULT_API_ENDPOINT,
    apiKey: stored.apiKey || "",
    autoReview: stored.autoReview ?? false,
    postComments: stored.postComments ?? false,
    severityThreshold: stored.severityThreshold ?? "all",
  };
}

export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  await SDK.init();
  const dataService = await SDK.getService<any>(
    "ms.vss-features.extension-data-service"
  );
  await dataService.setValue(SETTINGS_KEY, settings, { scopeType: "User" });
}
