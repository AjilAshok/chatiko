import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageBubbleComponent } from '../../../../shared/components/message-bubble/message-bubble.component';
import { ChatService } from '../../../../core/services/chat.service';
import { Chat, Message } from '../../../../core/models/chat.model';
import { Observable } from 'rxjs';
import { PickerComponent } from '@ctrl/ngx-emoji-mart';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, FormsModule, MessageBubbleComponent, PickerComponent],
  templateUrl: './chat-window.component.html',
  styleUrl: './chat-window.component.scss'
})
export class ChatWindowComponent implements OnInit, AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  activeChat$!: Observable<Chat | null>;
  messages$!: Observable<Message[]>;
  newMessage: string = '';

  constructor(private chatService: ChatService) { }

  ngOnInit() {
    this.activeChat$ = this.chatService.activeChat$;
    this.messages$ = this.chatService.messages$;
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch (err) { }
  }

  sendMessage() {
    if (this.newMessage.trim()) {
      this.chatService.sendMessage(this.newMessage);
      this.newMessage = '';
      this.showEmojiPicker = false;
    }
  }

  showEmojiPicker: boolean = false;

  toggleEmojiPicker() {
    this.showEmojiPicker = !this.showEmojiPicker;
  }

  addEmoji(event: any) {
    this.newMessage += event.emoji.native;
  }

  onAddReaction(messageId: string, emoji: string) {
    this.chatService.addReaction(messageId, emoji);
  }
}
