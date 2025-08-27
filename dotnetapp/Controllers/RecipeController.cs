
using dotnetapp.Models;
using Microsoft.AspNetCore.Mvc;

using System.Threading.Tasks;

[ApiController]

[Route("api/[controller]")]

public class RecipeController : ControllerBase

{

    private readonly RecipeRecommenderService _recommender;

    public RecipeController(RecipeRecommenderService recommender)

    {

        _recommender = recommender;

    }

    [HttpPost("recommend")]

    public async Task<IActionResult> RecommendRecipe([FromBody] IngredientInput input)

    {

        if (string.IsNullOrWhiteSpace(input.Ingredients))

        {

            return BadRequest("Ingredients cannot be empty.");

        }


        try
        {
            var recipe = await _recommender.GetRecipeRecommendation(input.Ingredients);
            return Ok(new {recipe});
        }
        catch (Exception ex)
        {
            //_logger.LogError(ex, "Error fetching recipe");
            return StatusCode(500, new {message= ex.Message});
        }


    }

}