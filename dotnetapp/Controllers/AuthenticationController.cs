using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;
using dotnetapp.Models;
using dotnetapp.Services;
using dotnetapp.Dto;

namespace dotnetapp.Controllers
{
    [Route("api")]
    [ApiController]
    public class AuthenticationController : ControllerBase
    {
        private readonly IAuthService _authService;


        public AuthenticationController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost]
        [Route("login")]
        public async Task<IActionResult> Login([FromBody] LoginModel model)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest("Invalid payload");
                }

                var (code, message) = await _authService.Login(model);
                if (code == 0)
                {
                    return StatusCode(401, message);
                }

                return Ok(message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
        [HttpPost("reset-password")]
public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordModel model)
{
    try
    {
        if (!ModelState.IsValid)
        {
            return BadRequest("Invalid payload");
        }

        var success = await _authService.ResetPasswordAsync(model.Email, model.Otp, model.NewPassword);
        if (!success)
        {
            return BadRequest(new { message = "Invalid OTP or failed to reset password." });
        }

        return Ok(new { message = "Password reset successfully." });
    }
    catch (Exception ex)
    {
        return StatusCode(500, new { message = ex.Message });
    }
}


        [HttpPost]
        [Route("register")]
        public async Task<IActionResult> Register([FromBody] User model)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest("Invalid payload");
                }

                var (code, message) = await _authService.Registration(model, model.UserRole);
                if (code == 0)
                {
                    return StatusCode(500, message);
                }

                return Ok(message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpPost("send-otp")]

        public async Task<IActionResult> SendOtp([FromQuery] string email)

        {

            var sent = await _authService.SendOtpAsync(email);

            if (!sent)

                return StatusCode(500, new { message = "Failed to send OTP. Please try again." });

            return Ok(new { message = "OTP sent successfully to email." });

        }

        // ✅ POST: api/Auth/verify-otp

        [HttpPost("verify-otp")]

        public async Task<IActionResult> VerifyOtp([FromBody] OtpVerifyModel model)

        {

            var isValid = await _authService.VerifyOtpAsync(model.Email, model.Otp);

            if (!isValid)

                return BadRequest(new { message = "Invalid or expired OTP." });

            return Ok(new { message = "OTP verified successfully." });

        }
        [HttpPost("forgot-password/send-otp")]

        public async Task<IActionResult> SendPasswordResetOtp([FromQuery] string email)

        {

            var result = await _authService.SendOtpAsync(email);

            return result ? Ok("OTP sent") : BadRequest("Failed to send OTP");

        }

        [HttpPost("forgot-password/reset")]

        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto model)

        {

            var result = await _authService.ResetPassword(model.Email, model.NewPassword);

            return result ? Ok("Password reset successful") : BadRequest("Invalid OTP or expired");

        }

    }
}