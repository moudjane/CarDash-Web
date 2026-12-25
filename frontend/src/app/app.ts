import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { lang, setLang } from './i18n';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly lang = lang;
  protected readonly setLang = setLang;
}
