// Tests navigateur (Playwright) : l'application telle qu'un utilisateur la voit, sur un téléphone simulé.
// Lancer : npm run test:e2e (un petit serveur local est démarré automatiquement).
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  retries: 0, // un test qui échoue est un vrai problème à corriger, pas un hasard
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: 'http://localhost:8765/',
    ...devices['iPhone 13'],
    browserName: 'chromium', // moteur disponible partout (CI comprise) ; Safari n'est pas émulé
    trace: 'retain-on-failure',
    // En local, un Chromium peut être fourni ailleurs (variable PW_CHROMIUM).
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  webServer: {
    command: 'python3 -m http.server 8765',
    url: 'http://localhost:8765/',
    reuseExistingServer: !process.env.CI,
  },
});
