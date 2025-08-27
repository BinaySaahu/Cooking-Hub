using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using dotnetapp.Data;
using dotnetapp.Models;
using dotnetapp.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace dotnetapp.Services
{
    public class CookingClassService
    {
        private readonly ApplicationDbContext _context;

        public CookingClassService(ApplicationDbContext context)

        {

            _context = context;

        }

        public async Task<IEnumerable<CookingClass>> GetAllCookingClasses()

        {

            return await _context.CookingClasses.ToListAsync();

        }

        public async Task<CookingClass> GetCookingClassById(int cookingid)

        {

            return await _context.CookingClasses.FindAsync(cookingid);

        }


        public async Task<bool> AddCookingClass(CookingClass cooking)

        {

            var existing = await _context.CookingClasses

            .AnyAsync(c => c.ClassName == cooking.ClassName);

            if (existing)

            {

            throw new CookingClassException("Cooking class with the same name already exists");

            }

            _context.CookingClasses.Add(cooking);

            await _context.SaveChangesAsync();

            return true;

        }

    
        public async Task<bool> UpdateCookingClass(int cookingid, CookingClass cooking)

        {

        var existingClass = await _context.CookingClasses.FindAsync(cookingid);

        if (existingClass == null)

        {

        return false;

        }

        var duplicate = await _context.CookingClasses

        .AnyAsync(c => c.ClassName == cooking.ClassName && c.CookingClassId != cookingid);

        if (duplicate)

        {

        throw new CookingClassException("Cooking class with the same name already exists");

        }

        

        existingClass.ClassName = cooking.ClassName;

        existingClass.CuisineType = cooking.CuisineType;

        existingClass.ChefName = cooking.ChefName;

        existingClass.Location = cooking.Location;
        existingClass.DurationInHours = cooking.DurationInHours;
        existingClass.Fee = cooking.Fee;
        existingClass.IngredientsProvided = cooking.IngredientsProvided;
        existingClass.SkillLevel = cooking.SkillLevel;
        existingClass.SpecialRequirements = cooking.SpecialRequirements;

        await _context.SaveChangesAsync();

        return true;

        }

    

        public async Task<bool> DeleteCookingClass(int cookingid)

        {

        var cookingClass = await _context.CookingClasses.FindAsync(cookingid);

        if (cookingClass == null)

        {

        return false;

        }

    

        var isReferenced = await _context.CookingClassRequests

        .AnyAsync(r => r.CookingClassId == cookingid);

        if (isReferenced)

        {

        throw new CookingClassException("Cooking class cannot be deleted as it is referenced in a request");

        }

        _context.CookingClasses.Remove(cookingClass);

        await _context.SaveChangesAsync();

        return true;

        }

        }

}
