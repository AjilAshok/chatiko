import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { ChatItemComponent } from '../chat-item/chat-item.component';
import { ChatService } from '../../../../core/services/chat.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Chat } from '../../../../core/models/chat.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  imports: [CommonModule, ChatItemComponent, FormsModule],
  templateUrl: './chat-list.component.html',
  styleUrl: './chat-list.component.scss',
  animations: [
    trigger('listAnimation', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, height: 0, transform: 'scale(0.9)' }),
          stagger(50, [
            animate('200ms ease-out', style({ opacity: 1, height: '*', transform: 'scale(1)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class ChatListComponent implements OnInit {
  @Output() openStatus = new EventEmitter<void>();

  chats$!: Observable<Chat[]>;
  searchText: string = '';

  userProfilePic: string = 'https://ui-avatars.com/api/?name=Me&background=random';

  constructor(private chatService: ChatService, private authService: AuthService, private router: Router) { }


  ngOnInit() {
    this.chats$ = this.chatService.getChats();
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.userProfilePic = user.avatar;
      }
    });
  }

  get filteredChats(): Observable<Chat[]> {
    return this.chats$.pipe(
      map(chats => {
        let filtered = chats.filter(chat =>
          chat.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
          (chat.lastMessage && chat.lastMessage.toLowerCase().includes(this.searchText.toLowerCase()))
        );

        // Sort: Pinned first, then by date
        return filtered.sort((a, b) => {
          if (a.isPinned && !b.isPinned) return -1;
          if (!a.isPinned && b.isPinned) return 1;

          const timeA = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
          const timeB = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
          return timeB - timeA;
        });
      })
    );
  }

  selectChat(chat: Chat) {
    this.chatService.setActiveChat(chat.id);
  }

  onPinChat(chat: Chat) {
    this.chatService.togglePin(chat.id);
  }

  onArchiveChat(chat: Chat) {
    this.chatService.toggleArchive(chat.id);
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }
  async startNewChat() {
    const searchTerm = prompt('Search user by name:');
    if (searchTerm) {
      try {
        const users = await this.chatService.searchUsers(searchTerm);
        if (users.length > 0) {
          // If multiple, just pick first for MVP or show list (MVP: pick first)
          const targetUser = users[0];
          const chatId = await this.chatService.createChat(targetUser);
          this.chatService.setActiveChat(chatId);
        } else {
          alert('No user found');
        }
      } catch (err) {
        console.error(err);
        alert('Error starting chat');
      }
    }
  }
}
