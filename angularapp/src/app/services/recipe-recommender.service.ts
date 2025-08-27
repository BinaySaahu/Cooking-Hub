import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class RecipeRecommenderService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {
  }


  getRecipe(ingredients: string) {

      return this.http.post<{ recipe: string }>(`${this.apiUrl}/api/Recipe/recommend`, { ingredients });
  }
}
