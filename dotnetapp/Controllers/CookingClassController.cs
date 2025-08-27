using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using dotnetapp.Exceptions;
using dotnetapp.Models;
using dotnetapp.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace dotnetapp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CookingClassController : ControllerBase
    {
        private readonly CookingClassService _cookingClassService;
        public CookingClassController(CookingClassService cookingClassService){
            _cookingClassService= cookingClassService;
        }
        [Authorize(Roles = "Admin, User")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CookingClass>>> GetAllCookingClasses(){
            try{
                var classes= await _cookingClassService.GetAllCookingClasses();
                return Ok(classes);
            }
            catch(Exception ex){
                return StatusCode(500, ex.Message);
            }
        }
        [Authorize(Roles = "Admin, User")]
        [HttpGet("{classid}")]
        public async Task<ActionResult<CookingClass>> GetCookingClassById(int classid){
            try{
                var cookingClass= await _cookingClassService.GetCookingClassById(classid);
                if(cookingClass==null){
                    return NotFound("Cannot find any cooking");
                }
                return Ok(cookingClass);
            }
            catch(Exception ex){
                return StatusCode(500, ex.Message);
            }
        }
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<ActionResult> AddCookingClass([FromBody] CookingClass cooking){
            try{
                var result= await _cookingClassService.AddCookingClass(cooking);
                if(result){
                    return Ok("Cooking class added successfully");
                }
                return StatusCode(500, "Failed to add cooking class");
            }
            catch(CookingClassException ex){
                return BadRequest(ex.Message);
            }
            catch(Exception ex){
                return StatusCode(500, ex.Message);
            }
        }
        [Authorize(Roles = "Admin")]
        [HttpPut("{classid}")]
        public async Task<ActionResult> UpdateCookingClass(int classid, [FromBody] CookingClass cooking){
            try{
                var result= await _cookingClassService.UpdateCookingClass(classid, cooking);
                if(result){
                    return Ok("Cooking class updated successfully");
                }
                return NotFound("Cannot find any cooking");
            }
            catch(CookingClassException ex){
                return BadRequest(ex.Message);
            }
            catch(Exception ex){
                return StatusCode(500, ex.Message);
            }
        }
        [Authorize(Roles = "Admin")]
        [HttpDelete("{classid}")]
        public async Task<ActionResult> DeleteCookingClass(int classid){
            try{
                var result= await _cookingClassService.DeleteCookingClass(classid);
                if(result){
                    return Ok("Cooking class deleted successfully");
                }
                return NotFound("Cannot find any cooking");
            }
            catch(CookingClassException ex){
                return BadRequest(ex.Message);
            }
            catch(Exception ex){
                return StatusCode(500, ex.Message);
            }
        }
    }
}