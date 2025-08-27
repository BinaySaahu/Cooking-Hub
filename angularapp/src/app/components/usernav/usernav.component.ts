import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { RecipeRecommenderService } from 'src/app/services/recipe-recommender.service';

@Component({
  selector: 'app-usernav',
  templateUrl: './usernav.component.html',
  styleUrls: ['./usernav.component.css']
})
export class UsernavComponent implements OnInit {
  showLogoutModal: boolean = false;
  username: string = '';
  userRole: string = '';
  isDropdownHidden: boolean = true;

  //AI Recipe modal state

  showChat = false;
  ingredients = '';
  recipeResult = '';
  loading = false;


  constructor(
    public authService: AuthService,
    private router: Router,
    private recipeService: RecipeRecommenderService
  ) { }

  ngOnInit(): void {
    const userInfo = this.authService.getUserInfo();
    this.username = userInfo.username;
    this.userRole = this.authService.getUserRole();
  }

  toggleDropdown() {
    this.isDropdownHidden = !this.isDropdownHidden;
  }

  confirmLogout(): void {
    this.showLogoutModal = true;
  }

  closeLogoutModal(): void {
    this.showLogoutModal = false;
  }

  logout(): void {
    this.authService.logout();
    this.closeLogoutModal();
    this.router.navigate(['/home']);
  }

  navigateTo(event: Event): void {
    const selectedValue = (event.target as HTMLSelectElement).value;
    if (selectedValue) {
      this.router.navigate([selectedValue]);
    }
  }


  toggleChat(): void {
    this.showChat = !this.showChat;
    if (!this.showChat) {
      this.ingredients = '';
      this.recipeResult = '';
      this.loading = false;
    }
  }


  //Fetch recipe using ingredients
  fetchRecipe(): void {
    if (!this.ingredients.trim()) return;
    this.loading = true;
    this.recipeResult = '';

    this.recipeService.getRecipe(this.ingredients).subscribe({
      next: (res) => {
        this.recipeResult = res.recipe;
        this.loading = false;
      },
      error: () => {
        this.recipeResult = 'Failed to fetch recipe. Try again.';
        this.loading = false;
      }
    });
  }
}