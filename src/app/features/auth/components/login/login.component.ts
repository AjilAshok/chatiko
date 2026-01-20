import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  step: 'phone' | 'otp' = 'phone';
  phoneNumber: string = '';
  otp: string = '';
  isLoading: boolean = false;

  constructor(private authService: AuthService, private router: Router) { }

  sendOtp() {
    if (this.phoneNumber.length >= 10) {
      this.isLoading = true;
      setTimeout(() => {
        this.step = 'otp';
        this.isLoading = false;
      }, 1000); // Simulate API call
    }
  }

  verifyOtp() {
    if (this.otp === '1234') { // Mock OTP
      this.isLoading = true;
      this.authService.login(this.phoneNumber).subscribe(() => {
        this.router.navigate(['/']);
      });
    } else {
      alert('Invalid OTP (Try 1234)');
    }
  }
}
