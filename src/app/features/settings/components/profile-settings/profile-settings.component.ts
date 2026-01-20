import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { User } from '../../../../core/models/chat.model';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile-settings.component.html',
  styleUrl: './profile-settings.component.scss'
})
export class ProfileSettingsComponent implements OnInit {
  user: User | null = null;
  name: string = '';
  about: string = '';

  constructor(private authService: AuthService) { }

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      if (user) {
        this.name = user.name;
        this.about = user.about || '';
      }
    });
  }

  saveProfile() {
    if (this.user) {
      this.authService.updateProfile(this.name, this.about, this.user.avatar);
      alert('Profile updated!');
    }
  }

  logout() {
    this.authService.logout();
  }
}
