import { Component } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service'; 
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgotpassword.component.html',
  styleUrls: ['./forgotpassword.component.css']
})
export class ForgotpasswordComponent {
  forgotForm: FormGroup;
  otpSent: boolean = false;
  message: string = '';
  error: string = '';

  constructor(private authService: AuthService, private fb: FormBuilder,
    private router: Router
    ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      otp: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }
  showNewPassword: boolean = false;

  toggleNewPasswordVisibility(): void {
    this.showNewPassword = !this.showNewPassword 
  }

  sendOtp() {
    const email = this.forgotForm.get('email')?.value;
    this.authService.sendOtp(email).subscribe({
      next: () => {
        this.otpSent = true;
        this.message = 'OTP sent to your email.';
        this.error = '';
      },
      error: () => {
        this.error = 'Failed to send OTP. Please try again.';
        this.message = '';
      }
    });
  }

  resetPassword() {
    const { email, otp, newPassword } = this.forgotForm.value;
    this.authService.resetPassword(email, otp, newPassword).subscribe({
      next: () => {
        this.message = 'Password reset successfully.';
        this.error = '';
        Swal.fire('Success', 'Password has been reset. Please login.', 'success');
        setTimeout(() => {
          
          this.router.navigate(['/login']); // Adjust route as needed
        }, 3000); // Optional delay to show success message
      },
      error: () => {
        this.error = 'Invalid OTP or failed to reset password.';
        this.message = '';
      }
    });
  }
  
  
}
