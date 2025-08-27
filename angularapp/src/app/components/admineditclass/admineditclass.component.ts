import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CookingClassService } from '../../services/cooking-class.service';
import { CookingClass } from '../../models/cooking-class.model';

@Component({
  selector: 'app-admineditclass',
  templateUrl: './admineditclass.component.html',
  styleUrls: ['./admineditclass.component.css']
})
export class AdmineditclassComponent implements OnInit {
  classForm: FormGroup;
  classId: number;
  errorMessage: string = '';
  showSuccessModal: boolean = false;
  loading: boolean = true;
  submitting: boolean = false;
  skillLevels: string[] = ['Beginner', 'Intermediate', 'Advanced'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private cookingClassService: CookingClassService
  ) {
    this.classForm = this.fb.group({
      className: ['', [Validators.required, this.noExtraSpacesValidator]],
      cuisineType: ['', [Validators.required, this.noExtraSpacesValidator]],
      chefName: ['', [Validators.required, this.noExtraSpacesValidator]],
      location: ['', [Validators.required, this.noExtraSpacesValidator]],
      durationInHours: ['', [Validators.required, Validators.min(1)]],
      fee: ['', [Validators.required, Validators.min(1)]],
      ingredientsProvided: ['', [Validators.required, this.noExtraSpacesValidator]],
      skillLevel: ['', Validators.required],
      specialRequirements: ['', this.noExtraSpacesValidator]
    });

    this.classId = +this.route.snapshot.paramMap.get('id')!;
  }

  ngOnInit(): void {
    this.loadCookingClass();
  }

  noExtraSpacesValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value || '';
    const trimmed = value.trim();
    const hasExtraSpaces = /\s{2,}/.test(value);

    if (trimmed === '') {
      return { onlySpaces: true };
    }

    if (hasExtraSpaces) {
      return { extraSpaces: true };
    }

    return null;
  }

  loadCookingClass(): void {
    if (!this.classId) {
      this.router.navigate(['/admin/view-class']);
      return;
    }

    this.cookingClassService.getCookingClassById(this.classId).subscribe(
      (cookingClass: CookingClass) => {
        if (cookingClass) {
          this.classForm.patchValue({
            className: cookingClass.className || '',
            cuisineType: cookingClass.cuisineType || '',
            chefName: cookingClass.chefName || '',
            location: cookingClass.location || '',
            durationInHours: cookingClass.durationInHours || '',
            fee: cookingClass.fee || '',
            ingredientsProvided: cookingClass.ingredientsProvided || '',
            skillLevel: cookingClass.skillLevel || '',
            specialRequirements: cookingClass.specialRequirements || ''
          });
        }

        this.loading = false;
      },
      error => {
        console.error('Error fetching cooking class:', error);
        this.loading = false;
      }
    );
  }

  onSubmit(): void {
    if (this.classForm.valid) {
      this.submitting = true;
      this.errorMessage = '';

      const cookingClass: CookingClass = this.classForm.value;

      this.cookingClassService.updateCookingClass(this.classId, cookingClass).subscribe(
        () => {
          this.submitting = false;
          this.showSuccessModal = true;
        },
        error => {
          this.submitting = false;

          if (error.error && typeof error.error === 'string' && error.error.includes('already exists')) {
            this.errorMessage = 'Cooking class with the same name already exists';
          } else {
            this.errorMessage = 'Failed to update cooking class. Please try again.';
          }
        }
      );
    } else {
      this.markFormGroupTouched(this.classForm);
      this.errorMessage = 'All fields are required';
    }
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;
    this.router.navigate(['/admin/view-class']);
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
