using API.Dtos;
using API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace API.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class RolesController : ControllerBase
    {
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly UserManager<AppUser> _userManager;

        public RolesController(RoleManager<IdentityRole> roleManager,
            UserManager<AppUser> userManager)
        {
            _roleManager = roleManager;
            _userManager = userManager;
        }

        [HttpPost]
        public async Task<IActionResult> CreateRole([FromBody] CreateRoleDto createRoleDto)
        {
            if(createRoleDto.RoleName.IsNullOrEmpty()) { return BadRequest("Role name is required!"); }

            var roleExist = await _roleManager.RoleExistsAsync(createRoleDto.RoleName);

            if(roleExist) { return BadRequest("Role already exist."); }

            var result = await _roleManager.CreateAsync(new IdentityRole(createRoleDto.RoleName));

            if(result.Succeeded)
            {
                return Ok(new { message = "Role successfully created!"});
            }

            return BadRequest("Creation of role failed.");
        }

        [AllowAnonymous]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<RoleResponseDto>>> GetRoles()
        {
            var roles = await _roleManager.Roles.ToListAsync();
            var dtos = new List<RoleResponseDto>();

            foreach (IdentityRole role in roles)
            {
                dtos.Add(new RoleResponseDto
                {
                    Id = role.Id,
                    Name = role.Name,
                    TotalUsers = _userManager.GetUsersInRoleAsync(role.Name).Result.Count
                });
            }

            return Ok(dtos);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteRole(string id)
        {
            var role = await _roleManager.FindByIdAsync(id);

            if (role is null) { return NotFound("Role is not found."); }

            var result = await _roleManager.DeleteAsync(role);

            if (result.Succeeded) { return Ok(new { message = "Role successfully deleted!" }); }

            return BadRequest("Deletion of role failed");
        }

        [HttpPost("Assign")]
        public async Task<IActionResult> Assign([FromBody] AssignRoleDto assignRoleDto)
        {
            var user = await _userManager.FindByIdAsync(assignRoleDto.UserId);

            if (user is null) { return NotFound("User is not found."); }

            var role = await _roleManager.FindByIdAsync(assignRoleDto.RoleId);

            if (role is null) { return NotFound("Role is not found."); }

            var result = await _userManager.AddToRoleAsync(user, role.Name);

            if (result.Succeeded) { return Ok(new { message = "Role successfully added!" }); }

            var error = result.Errors.FirstOrDefault();

            return BadRequest(error!.Description);
        }
    }
}
