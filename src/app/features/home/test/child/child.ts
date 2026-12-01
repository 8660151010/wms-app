import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [FormsModule],
  selector: 'app-child',
  styleUrl: './child.scss',
  templateUrl: './child.html',
})
export class Child {
  @Input() childMessage = '';
  @Output() messageEvent = new EventEmitter<string>();

  reply = '';

  sendToParent(): void {
    const message = this.reply.trim();
    if (message) {
      this.messageEvent.emit(message);
      this.reply = '';
    }
  }
}
