import { Component, signal } from '@angular/core';
import { LoadingOverlay } from '../../../../shared/components/loading-overlay/loading-overlay';
import { UserSetting } from './user-setting/user-setting';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [LoadingOverlay, UserSetting, NgClass],
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class Settings {
  //Commmon
  readonly isLoading = signal(false);
  loadError = '';
  loadingLabel = 'Loading users...';
  message: string | null = null;

  getMessage(message: string | null) {
    this.message = message;
  }
}
