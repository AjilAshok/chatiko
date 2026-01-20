export interface StatusItem {
    id: string;
    type: 'image' | 'text';
    content: string; // Image URL or Text content
    caption?: string;
    timestamp: Date;
    duration: number; // Seconds to display
    color?: string; // Background color for text status
}

export interface UserStatus {
    id: string;
    userId: string;
    userName: string;
    userAvatar: string;
    items: StatusItem[];
    lastUpdate: Date;
    allViewed: boolean; // For UI ring decoration
}
