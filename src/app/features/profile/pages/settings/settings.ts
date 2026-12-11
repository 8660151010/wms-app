import { Component } from '@angular/core';
import { UserSetting } from './user-setting/user-setting';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [UserSetting],
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class Settings {
  message: string | null = null;

  getMessage(message: string | null): void {
    this.message = message;
  }
}
