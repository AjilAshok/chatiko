import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { UserStatus, StatusItem } from '../models/status.model';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class StatusService {
    private statusesSubject = new BehaviorSubject<UserStatus[]>([]);
    public statuses$ = this.statusesSubject.asObservable();

    constructor(private authService: AuthService) {
        this.loadMockStatuses();
    }

    private loadMockStatuses() {
        // Generate some mock statuses
        const mockData: UserStatus[] = [
            {
                id: '1',
                userId: 'alice',
                userName: 'Alice',
                userAvatar: 'https://ui-avatars.com/api/?name=Alice&background=random',
                lastUpdate: new Date(),
                allViewed: false,
                items: [
                    {
                        id: 's1',
                        type: 'image',
                        content: 'https://images.unsplash.com/photo-1517849845537-4d257902454a',
                        caption: 'Coffee time! ☕',
                        timestamp: new Date(Date.now() - 3600 * 1000), // 1 hour ago
                        duration: 5
                    }
                ]
            },
            {
                id: '2',
                userId: 'bob',
                userName: 'Bob',
                userAvatar: 'https://ui-avatars.com/api/?name=Bob&background=random',
                lastUpdate: new Date(Date.now() - 7200 * 1000),
                allViewed: false,
                items: [
                    {
                        id: 's2',
                        type: 'text',
                        content: 'Hello World! This is a text status.',
                        color: '#FF5722',
                        timestamp: new Date(Date.now() - 7200 * 1000), // 2 hours ago
                        duration: 5
                    }
                ]
            }
        ];
        this.statusesSubject.next(mockData);
    }

    getStatuses(): Observable<UserStatus[]> {
        return this.statuses$;
    }

    uploadStatus(type: 'image' | 'text', content: string, caption?: string, color?: string) {
        const currentUser = this.authService.getCurrentUserValue(); // We need to expose this in AuthService or subscribe
        if (!currentUser) return;

        const newItem: StatusItem = {
            id: Date.now().toString(),
            type,
            content,
            caption,
            color,
            timestamp: new Date(),
            duration: 5
        };

        const currentStatuses = this.statusesSubject.value;
        const myStatusIndex = currentStatuses.findIndex(s => s.userId === currentUser.id);

        if (myStatusIndex > -1) {
            // Add to existing
            const myStatus = currentStatuses[myStatusIndex];
            myStatus.items.push(newItem);
            myStatus.lastUpdate = newItem.timestamp;
            myStatus.allViewed = false; // Reset viewed status for others (mock)

            // Move to top
            currentStatuses.splice(myStatusIndex, 1);
            currentStatuses.unshift(myStatus);
        } else {
            // Create new UserStatus
            const newStatus: UserStatus = {
                id: Date.now().toString(),
                userId: currentUser.id,
                userName: currentUser.name,
                userAvatar: currentUser.avatar,
                items: [newItem],
                lastUpdate: newItem.timestamp,
                allViewed: false
            };
            currentStatuses.unshift(newStatus);
        }

        this.statusesSubject.next([...currentStatuses]);
    }
}
