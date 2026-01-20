import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chat } from '../../../../core/models/chat.model';

@Component({
  selector: 'app-chat-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chat-item.component.html',
  styleUrl: './chat-item.component.scss'
})
export class ChatItemComponent {
  @Input() chat!: Chat;
  @Output() pin = new EventEmitter<void>();
  @Output() archive = new EventEmitter<void>();

  onPin(event: Event) {
    event.stopPropagation();
    this.pin.emit();
  }

  onArchive(event: Event) {
    event.stopPropagation();
    this.archive.emit();
  }
}
