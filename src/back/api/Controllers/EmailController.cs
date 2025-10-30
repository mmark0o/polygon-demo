using api.Models;
using api.Models.Dtos;
using api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace api.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class EmailController : ControllerBase
    {
        private readonly IEmailService _email_service;
        private readonly ProjectManagementContext _context;

        public EmailController(IEmailService email_service,ProjectManagementContext context)
        {
            _email_service = email_service;
            _context = context;
        }

        [HttpPost("SendEmail")]
        
        public async Task<IActionResult> SendEmail(EmailDto emailRequest)
        {
            var poruka = await _email_service.SendEmail(emailRequest);
            return Ok(poruka);
        }
    }
}
