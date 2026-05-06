import { defineConfig } from "cypress";
import createBundler from "@bahmutov/cypress-esbuild-preprocessor";
import { addCucumberPreprocessorPlugin } from "@badeball/cypress-cucumber-preprocessor";
import { createEsbuildPlugin } from "@badeball/cypress-cucumber-preprocessor/esbuild";
import eyesPlugin from "@applitools/eyes-cypress";
import path from "node:path";
import { fileURLToPath } from "node:url";

function streamShimPlugin() {
  const configDir = path.dirname(fileURLToPath(import.meta.url));
  const shimPath = path.join(configDir, "cypress", "support", "shims", "stream.cjs");

  return {
    name: "stream-shim",
    setup(build: any) {
      build.onResolve({ filter: /^stream$/ }, () => ({ path: shimPath }));
    },
  };
}

async function setupNodeEvents(
  on: Cypress.PluginEvents,
  config: Cypress.PluginConfigOptions,
): Promise<Cypress.PluginConfigOptions> {
  // This is required for the preprocessor to be able to generate JSON reports after each run, and more,
  await addCucumberPreprocessorPlugin(on, config);

  on(
    "file:preprocessor",
    createBundler({
      platform: "browser",
      plugins: [streamShimPlugin(), createEsbuildPlugin(config)],
    }),
  );

  // Make sure to return the config object as it might have been modified by the plugin.
  return config;
}

export default eyesPlugin(defineConfig({
  viewportWidth: 1440,
  viewportHeight: 960,
  e2e: {
    baseUrl: "https://frontend-mentor-fr0k3.vercel.app/blog-preview-card-main",
    specPattern: "**/*.feature",
    setupNodeEvents,
  },
}));