import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { User } from '../models/chat.model';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();
    private readonly STORAGE_KEY = 'chatiko_user';

    constructor(private router: Router) {
        this.loadUserFromStorage();
    }

    private loadUserFromStorage() {
        const storedUser = localStorage.getItem(this.STORAGE_KEY);
        if (storedUser) {
            this.currentUserSubject.next(JSON.parse(storedUser));
        }
    }

    login(phoneNumber: string): Observable<boolean> {
        // Mock login - create a user if not exists or just return success
        // For simplicity, we create a new user session
        const user: User = {
            id: phoneNumber, // Use phone as ID for mock
            name: 'User ' + phoneNumber.slice(-4),
            avatar: `https://ui-avatars.com/api/?name=User&background=random`,
            phoneNumber: phoneNumber,
            about: 'Hey there! I am using Chatiko.',
            email: `${phoneNumber}@example.com` // Added email for mock
        };

        // Simulate API delay
        this.storeUser(user);
        return of(true);
    }

    logout() {
        localStorage.removeItem(this.STORAGE_KEY);
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    updateProfile(name: string, about: string, avatar: string) {
        const currentUser = this.currentUserSubject.value;
        if (currentUser) {
            const updatedUser = { ...currentUser, name, about, avatar };
            this.storeUser(updatedUser);
        }
    }

    private storeUser(user: User) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
        this.currentUserSubject.next(user);
    }

    isAuthenticated(): boolean {
        return !!this.currentUserSubject.value;
    }

    getCurrentUserValue(): User | null {
        return this.currentUserSubject.value;
    }
}
