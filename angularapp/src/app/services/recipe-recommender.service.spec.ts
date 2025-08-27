import { TestBed } from '@angular/core/testing';

import { RecipeRecommenderService } from './recipe-recommender.service';

describe('RecipeRecommenderService', () => {
  let service: RecipeRecommenderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecipeRecommenderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
