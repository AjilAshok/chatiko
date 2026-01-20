import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import { ChatListComponent } from '../../../features/chat/components/chat-list/chat-list.component';
import { ChatWindowComponent } from '../../../features/chat/components/chat-window/chat-window.component';
import { StatusListComponent } from '../../../features/status/components/status-list/status-list.component';
import { StatusViewerComponent } from '../../../features/status/components/status-viewer/status-viewer.component';
import { UserStatus } from '../../../core/models/status.model';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, ChatListComponent, ChatWindowComponent, StatusListComponent, StatusViewerComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0, transform: 'translateX(-20px)' }))
      ])
    ])
  ]
})
export class MainLayoutComponent {
  sidebarView: 'chats' | 'status' = 'chats';
  viewingStatus: UserStatus | null = null;

  openStatusList() {
    this.sidebarView = 'status';
  }

  closeStatusList() {
    this.sidebarView = 'chats';
  }

  openStatusViewer(status: UserStatus) {
    this.viewingStatus = status;
  }

  closeStatusViewer() {
    this.viewingStatus = null;
  }
}
