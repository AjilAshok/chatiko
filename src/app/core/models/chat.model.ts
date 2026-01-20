export interface Message {
    id: string;
    chatId: string;
    senderId: string;
    text: string;
    type: 'text' | 'image' | 'file' | 'audio';
    timestamp: Date;
    status: 'sent' | 'delivered' | 'read';
    isMe: boolean; // Helper for UI
    reactions?: { emoji: string; count: number; users: string[] }[];
}

export interface Chat {
    id: string;
    name: string;
    avatar: string;
    type: 'private' | 'group';
    participants: string[];
    lastMessage?: string;
    lastMessageTime?: Date;
    unreadCount: number;
    online?: boolean;
    isPinned?: boolean;
    isArchived?: boolean;
}

export interface User {
    id: string;
    name: string;
    avatar: string;
    about?: string;
    phoneNumber?: string;
    email?: string;
}
