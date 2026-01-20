import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Chat, Message, User } from '../models/chat.model';
import { NotificationService } from './notification.service';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class ChatService {
    private chatsSubject = new BehaviorSubject<Chat[]>([]);
    public chats$ = this.chatsSubject.asObservable();

    private activeChatSubject = new BehaviorSubject<Chat | null>(null);
    public activeChat$ = this.activeChatSubject.asObservable();

    private messagesSubject = new BehaviorSubject<Message[]>([]);
    public messages$ = this.messagesSubject.asObservable();

    private currentUser = { id: 'me', name: 'You' }; // Mock current user

    // Mock Data
    private mockChats: Chat[] = [
        {
            id: '1',
            name: 'Alice',
            type: 'private',
            participants: ['1', 'me'],
            unreadCount: 2,
            lastMessage: 'Hey there! How are you?',
            lastMessageTime: new Date(),
            avatar: 'https://ui-avatars.com/api/?name=Alice&background=random',
            online: true
        },
        {
            id: '2',
            name: 'Bob',
            type: 'private',
            participants: ['2', 'me'],
            unreadCount: 0,
            lastMessage: 'See you later.',
            lastMessageTime: new Date(Date.now() - 86400000),
            avatar: 'https://ui-avatars.com/api/?name=Bob&background=random'
        },
        {
            id: '3',
            name: 'Tech Group',
            type: 'group',
            participants: ['1', '2', 'me'],
            unreadCount: 5,
            lastMessage: 'Keep it up!',
            lastMessageTime: new Date(Date.now() - 3600000),
            avatar: 'https://ui-avatars.com/api/?name=Group&background=random'
        }
    ];

    private mockMessages: Record<string, Message[]> = {
        '1': [
            { id: 'm1', chatId: '1', senderId: '1', text: 'Hey there! How are you?', type: 'text', timestamp: new Date(Date.now() - 360000), status: 'read', isMe: false },
            { id: 'm2', chatId: '1', senderId: 'me', text: 'I am doing great, thanks!', type: 'text', timestamp: new Date(Date.now() - 300000), status: 'read', isMe: true }
        ],
        '2': [
            { id: 'm3', chatId: '2', senderId: '2', text: 'Meeting is at 5PM', type: 'text', timestamp: new Date(Date.now() - 7200000), status: 'read', isMe: false },
            { id: 'm4', chatId: '2', senderId: 'me', text: 'See you later.', type: 'text', timestamp: new Date(Date.now() - 86400000), status: 'read', isMe: true }
        ],
        '3': []
    };

    constructor(private notificationService: NotificationService, private authService: AuthService) {
        // Initialize with mock data
        this.chatsSubject.next(this.mockChats);

        // Update user info from auth service if available
        this.authService.currentUser$.subscribe(user => {
            if (user && user.id) {
                this.currentUser.id = user.id;
            }
        });
    }

    getChats(): Observable<Chat[]> {
        return this.chats$;
    }

    setActiveChat(chatId: string) {
        const chat = this.mockChats.find(c => c.id === chatId);
        if (chat) {
            this.activeChatSubject.next(chat);
            this.loadMessages(chatId);

            // Mark as read
            chat.unreadCount = 0;
            this.chatsSubject.next([...this.mockChats]);
        }
    }

    loadMessages(chatId: string) {
        const msgs = this.mockMessages[chatId] || [];
        this.messagesSubject.next(msgs);
    }

    sendMessage(text: string, type: 'text' | 'image' | 'file' = 'text') {
        const activeChat = this.activeChatSubject.value;
        if (!activeChat) return;

        const newMessage: Message = {
            id: Date.now().toString(),
            chatId: activeChat.id,
            senderId: this.currentUser.id,
            text: text,
            type: type,
            timestamp: new Date(),
            status: 'sent',
            isMe: true
        };

        // Update messages for current chat
        const currentMsgs = this.messagesSubject.value;
        const updatedMsgs = [...currentMsgs, newMessage];

        // Update mock store
        this.mockMessages[activeChat.id] = updatedMsgs;
        this.messagesSubject.next(updatedMsgs);

        // Update chat last message
        activeChat.lastMessage = type === 'text' ? text : 'Sent an attachment';
        activeChat.lastMessageTime = new Date();

        // Move chat to top
        this.mockChats = this.mockChats.filter(c => c.id !== activeChat.id);
        this.mockChats.unshift(activeChat);
        this.chatsSubject.next([...this.mockChats]);

        // Simulate Receive Reply
        this.simulateReply(activeChat.id);
    }

    private simulateReply(chatId: string) {
        setTimeout(() => {
            const reply: Message = {
                id: Date.now().toString(),
                chatId: chatId,
                senderId: 'other',
                text: 'This is an auto-reply from the backend mock!',
                type: 'text',
                timestamp: new Date(),
                status: 'read', // delivered immediately
                isMe: false
            };

            const currentMsgs = this.messagesSubject.value;
            // Only append if we are still looking at this chat
            if (this.activeChatSubject.value?.id === chatId) {
                this.messagesSubject.next([...currentMsgs, reply]);
                this.notificationService.playIncomingSound(); // Sound for open chat
            } else {
                this.notificationService.playIncomingSound();
                const sender = this.mockChats.find(c => c.id === chatId);
                if (sender) {
                    this.notificationService.showInfo(`New message from ${sender.name}`, reply.text);
                }
            }

            // Update store for background
            this.mockMessages[chatId] = [...(this.mockMessages[chatId] || []), reply];

            // Update last message
            const chat = this.mockChats.find(c => c.id === chatId);
            if (chat) {
                chat.lastMessage = reply.text;
                chat.lastMessageTime = new Date();
                chat.unreadCount = (chat.id !== this.activeChatSubject.value?.id) ? chat.unreadCount + 1 : 0;

                this.mockChats = this.mockChats.filter(c => c.id !== chatId);
                this.mockChats.unshift(chat);
                this.chatsSubject.next([...this.mockChats]);
            }
        }, 2000);
    }

    togglePin(chatId: string) {
        const chat = this.mockChats.find(c => c.id === chatId);
        if (chat) {
            chat.isPinned = !chat.isPinned;
            this.chatsSubject.next([...this.mockChats]);
        }
    }

    toggleArchive(chatId: string) {
        const chat = this.mockChats.find(c => c.id === chatId);
        if (chat) {
            chat.isArchived = !chat.isArchived;
            this.notificationService.showInfo(chat.isArchived ? 'Chat Archived' : 'Chat Unarchived');
            this.chatsSubject.next([...this.mockChats]);
        }
    }

    addReaction(messageId: string, emoji: string) {
        const activeChat = this.activeChatSubject.value;
        if (!activeChat) return;

        const messages = this.mockMessages[activeChat.id];
        if (messages) {
            const message = messages.find(m => m.id === messageId);
            if (message) {
                if (!message.reactions) message.reactions = [];
                const existing = message.reactions.find(r => r.emoji === emoji);
                if (existing) {
                    existing.count++;
                } else {
                    message.reactions.push({ emoji, count: 1, users: ['me'] });
                }
                this.messagesSubject.next([...messages]);
            }
        }
    }

    // Stub for searchUsers to prevent compilation error if referenced
    async searchUsers(searchTerm: string): Promise<User[]> {
        return [];
    }

    // Stub for createChat
    async createChat(otherUser: User): Promise<string> {
        return '';
    }
}
