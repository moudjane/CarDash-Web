/// <reference types="@angular/localize" />

import { loadTranslations } from '@angular/localize';
import { lang } from './app/i18n';

async function start(): Promise<void> {
  if (lang === 'fr') {
    const file = await fetch('/i18n/fr.json').then((response) => response.json());
    loadTranslations(file.translations);
  }
  document.documentElement.lang = lang;

  const { bootstrapApplication } = await import('@angular/platform-browser');
  const { appConfig } = await import('./app/app.config');
  const { App } = await import('./app/app');
  await bootstrapApplication(App, appConfig);
}

start().catch((err) => console.error(err));
