import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Login } from '../../models/login.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  showForgotSection: boolean = false;

  showOtpSection: boolean = false;
  showResetSection: boolean = false;


  forgotForm: FormGroup;

  otpForm: FormGroup;

  resetForm: FormGroup;

  userEmailForReset: string = '';

  userOtp: string = '';
  loginForm: FormGroup;

  showPassword: boolean = false;
  submitting: boolean = false;
  errorMessage: string = '';

  isForgot: boolean = false;
  isOtpSent: boolean = false;
  isOtpVerified: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      Email: ['', [Validators.required, Validators.email]],
      Password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.forgotForm = this.fb.group({
      Email: ['', [Validators.required, Validators.email]]
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });

    this.resetForm = this.fb.group({
      newPassword: ['', [
        Validators.required,
        Validators.minLength(6),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,}$/)
      ]],
      confirmPassword: ['', Validators.required]
    }, {
      validator: this.matchPasswords
    });
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate([this.authService.isAdmin() ? '/admin/home' : '/user/home']);
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  // Password Match Validator
  matchPasswords(group: FormGroup): { [key: string]: boolean } | null {
    return group.get('NewPassword')?.value === group.get('ConfirmPassword')?.value ? null : { mismatch: true };
  }

  // LOGIN SUBMIT
  onLogin(): void {
    if (this.loginForm.valid) {
      this.submitting = true;
      this.errorMessage = '';

      const loginModel: Login = this.loginForm.value;
      this.authService.login(loginModel).subscribe(
        () => {
          this.submitting = false;
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Logged in Successfully',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
          });
          this.router.navigate([this.authService.isAdmin() ? '/admin/home' : '/user/home']);
        },
        error => {
          this.submitting = false;
          this.errorMessage = error.status === 401 ? error.error : 'An error occurred. Please try again later.';
        }
      );
    } else {
      this.markFormGroupTouched(this.loginForm);
    }
  }

  // FORGOT PASSWORD → SEND OTP
  onForgotSubmit(): void {
    if (this.forgotForm.valid) {
      this.submitting = true;
      const email = this.forgotForm.value.Email;
      this.userEmailForReset = email;

      this.authService.sendOtp(email).subscribe(
        () => {
          this.submitting = false;
          this.isOtpSent = true;
          this.showOtpSection = true;
          Swal.fire('OTP Sent', 'Please check your email for the OTP.', 'success');
        },
        () => {
          this.submitting = false;
          Swal.fire('Error', 'Failed to send OTP. Try again later.', 'error');
        }
      );
    } else {
      this.markFormGroupTouched(this.forgotForm);
    }
  }

  // OTP VERIFICATION
  onVerifyAndReset(): void {
    if (this.otpForm.valid) {
      this.submitting = true;
      const otp = this.otpForm.value.otp;
      this.authService.verifyOtp(this.userEmailForReset, otp).subscribe(
        isValid => {
          if (isValid) {
          this.submitting = false;
            this.isOtpVerified = true;
            Swal.fire('Verified', 'OTP verified. You can now reset your password.', 'success');
            this.showOtpSection = false;
            this.showResetSection = true;
          } else {
            Swal.fire('Invalid OTP', 'Please enter the correct OTP.', 'error');
          }
        },
        () => {
          this.submitting = false;

          Swal.fire('Error', 'Verification failed. Try again.', 'error');
        }
      );
    } else {
      this.markFormGroupTouched(this.otpForm);
    }
  }

  // RESET PASSWORD
  onResetPassword(): void {
    if (this.resetForm.valid) {
      this.submitting = true;
      const newPassword = this.resetForm.value.newPassword;
      const otp=this.otpForm.value.otp;

      this.authService.resetPassword(this.userEmailForReset,otp, newPassword).subscribe(
        () => {
          this.submitting = false;

          Swal.fire('Success', 'Password has been reset. Please login.', 'success');
          this.isForgot = false;
          this.isOtpSent = false;
          this.isOtpVerified = false;
          this.showResetSection = false;
          this.showForgotSection = false;
          this.forgotForm.reset();
          this.otpForm.reset();
          this.resetForm.reset();
        },
        () => {
          this.submitting = false;
          Swal.fire('Error', 'Failed to reset password. Try again.', 'error');
        }
      );
    } else {
      this.markFormGroupTouched(this.resetForm);
    }
  }

  // Switch to forgot password view
  toggleForgotView(): void {
    this.isForgot = !this.isForgot;
    this.isOtpSent = false;
    this.isOtpVerified = false;
    this.errorMessage = '';
    this.forgotForm.reset();
    this.otpForm.reset();
    this.resetForm.reset();
  }
}