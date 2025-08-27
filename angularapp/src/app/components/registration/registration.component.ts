import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.css']
})
export class RegistrationComponent implements OnInit {
  registrationForm!: FormGroup;
  submitting: boolean = false;
  successMessage = '';
  errorMessage = '';
  otpSent = false;
  otpVerified = false;
  roles: string[] = ['Admin', 'User'];
  showPassword: boolean = false;
  
showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.registrationForm = this.fb.group({
      Username: ['', [Validators.required, Validators.minLength(3)]],
      Email: ['', [Validators.required, Validators.email]],
      MobileNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      Password: ['', [
        Validators.required,
        Validators.minLength(6),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,}$/)
      ]],
      ConfirmPassword: ['', Validators.required],
      UserRole: ['User', Validators.required],
      AdminCode: [''],
      Otp: ['', Validators.required]
    }, { validators: this.passwordsMatchValidator });

    if (this.authService.isLoggedIn()) {
      const targetRoute = this.authService.isAdmin() ? '/admin/home' : '/user/home';
      this.router.navigate([targetRoute]);
    }
  }

  passwordsMatchValidator(form: AbstractControl): ValidationErrors | null {
    const password = form.get('Password')?.value;
    const confirmPassword = form.get('ConfirmPassword')?.value;
    return password === confirmPassword ? null : { passwordsMismatch: true };
  }

  sendOtp(): void {
    this.submitting = true;
    const email = this.registrationForm.get('Email')?.value;
    if (!email || this.registrationForm.get('Email')?.invalid) {
      this.errorMessage = 'Please enter a valid email before requesting OTP.';
      return;
    }

    this.authService.sendOtp(email).subscribe({
      next: res => {
        this.submitting = false;
        this.otpSent = true;
        Swal.fire('OTP Sent', 'Please check your email for the OTP.', 'info');
      },
      error: err => {
        this.submitting = false;
        this.errorMessage = 'Failed to send OTP. Try again.';
      }
    });
  }
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
  
    toggleConfirmPasswordVisibility() {
      this.showConfirmPassword = !this.showConfirmPassword;
    }


  onSubmit(): void {
    if (this.registrationForm.invalid) {
      this.markFormGroupTouched(this.registrationForm);
      return;
    }

    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    const userRole = this.registrationForm.value.UserRole;
    const adminCode = this.registrationForm.value.AdminCode;

    if (userRole === 'Admin' && adminCode !== environment.Akey) {
      this.errorMessage = 'Invalid admin code';
      this.submitting = false;
      return;
    }

    const userModel: User = {
      username: this.registrationForm.value.Username,
      email: this.registrationForm.value.Email.toLowerCase().trim(),
      password: this.registrationForm.value.Password,
      mobileNumber: this.registrationForm.value.MobileNumber,
      userRole: userRole
    };

    const otp = this.registrationForm.value.Otp;

    this.authService.verifyOtp(userModel.email, otp).subscribe({
      next: () => {
        this.authService.register(userModel).subscribe({
          next: () => {
            this.successMessage = 'Registration successful!';
            setTimeout(() => this.router.navigate(['/login']), 1500);
            this.submitting = false;
          },
          error: err => {
            this.errorMessage = err.error || 'Registration failed';
            this.submitting = false;
          }
        });
      },
      error: () => {
        this.errorMessage = 'OTP verification failed. Please try again.';
        this.submitting = false;
      }
    });
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}