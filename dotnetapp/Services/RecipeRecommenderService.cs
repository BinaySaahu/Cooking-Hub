using System.Net.Http;
using Microsoft.Extensions.Configuration;

using System.Text;

using System.Text.Json;

using System.Threading.Tasks;

public class RecipeRecommenderService

{
    private readonly string _apiKey;

    private readonly HttpClient _httpClient;

    public RecipeRecommenderService(IConfiguration configuration)

    {

        _httpClient = new HttpClient();

        _apiKey = configuration["GeminiApiKey"]; 

    }

    public async Task<string> GetRecipeRecommendation(string ingredients)

    {

        var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={_apiKey}";

        var requestBody = new

        {

            contents = new[]

            {

                new

                {

                    parts = new[]

                    {

                        new { text = $"Suggest a recipe using: {ingredients}" }

                    }

                }

            }

        };

        var content = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");

        var response = await _httpClient.PostAsync(url, content);

        if (!response.IsSuccessStatusCode)

        {

            throw new ApplicationException("Gemini API error: " + response.StatusCode);

        }

        var result = await response.Content.ReadAsStringAsync();

        var json = JsonDocument.Parse(result);

        var recipe = json.RootElement

            .GetProperty("candidates")[0]

            .GetProperty("content")

            .GetProperty("parts")[0]

            .GetProperty("text")

            .GetString();

        return recipe;

    }

}
