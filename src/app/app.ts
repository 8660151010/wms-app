import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GlobalErrorService } from './core/services/global-error.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  standalone: true,
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  readonly errors = inject(GlobalErrorService);
}
