using api.Services.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using api.Models;
using api.Models.Dtos;
using api.Services.Implementation;
using System.Text.Json;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;

namespace api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        public static Korisnik korisnik = new Korisnik();
        private readonly IKorisnikService _korisnik_service;
        private readonly ProjectManagementContext _context;
        private readonly IEmailService _email_service;
        public AuthController(IKorisnikService korisnik_service, IConfiguration configuration, ProjectManagementContext context, IEmailService email_service)
        {
            _korisnik_service = korisnik_service;
            _context = context;
            _email_service = email_service;
        }



        [HttpPost("login")]

        public async Task<ActionResult<string>> Login(KorisnikDto k)
        {
            var korisnik = await _korisnik_service.GetKorisnikByUsername(k.username);

            if (korisnik == null || korisnik.status == 0)
            {
                return BadRequest("User not found.");
            }

            if (!_korisnik_service.VerifyPasswordHash(k.password, korisnik.passwordHash, korisnik.passwordSalt))
            {
                return BadRequest("Wrong password.");
            }

            string token = _korisnik_service.CreateToken(korisnik);

            return Ok(token);
        }


        [HttpPost("ForgotPassword")]

        public async Task<IActionResult> ForgotPassword(string email)
        {
            var korisnik = _email_service.FindEmail(email);

            if (korisnik == null)
            {
                return NotFound("Korisnik sa tim emailom ne postoji");
            }

            EmailDto emailRequest = new EmailDto();
            UserResetPassToken medjutabela = new UserResetPassToken();

            var resetToken = Guid.NewGuid();
            emailRequest.To = email;
            emailRequest.Subject = "Zaboravljena lozinka";
            emailRequest.Body = $@"Postovani korisnice poslat je zahtev za promenu lozinke na nalogu {korisnik.email},klikom na <a href='http://localhost:4200/resetPassword?resetToken={resetToken}'>Link</a> mozete promeniti sifru";
            _email_service.SendEmail(emailRequest);

            medjutabela.userId = korisnik.id;
            medjutabela.token = resetToken;

            _context.ListaUserResetToken.Add(medjutabela);

            await _context.SaveChangesAsync();



            return Ok(emailRequest);

        }


        [HttpPost("ResetPassword")]

        public async Task<IActionResult> ResetPasswordForgotPassword(Guid resetToken, string newPassword, string confirmNewPassword)
        {
            try
            {
                var userPasswordToken = await _context.ListaUserResetToken.FirstOrDefaultAsync(x => x.token == resetToken);

                if (userPasswordToken == null)
                {
                    return BadRequest("Nevalidan token za resetovanje šifre.");
                }

                var user = await _context.Korisnici.FindAsync(userPasswordToken.userId);

                if (user == null)
                {
                    return BadRequest("Korisnik nije pronađen.");
                }
                if (newPassword != confirmNewPassword)
                {
                    return BadRequest("Nova šifra i potvrda nove šifre se ne poklapaju.");
                }

                using (var hmac = new HMACSHA512(user.passwordSalt))
                {
                    user.passwordSalt = hmac.Key;
                    var newPasswordBytes = Encoding.UTF8.GetBytes(newPassword);
                    var computedHash = hmac.ComputeHash(newPasswordBytes);

                    user.passwordHash = computedHash;

                    _context.ListaUserResetToken.Remove(userPasswordToken);

                    await _context.SaveChangesAsync();

                    return Ok();
                }
            }
            catch (Exception e)
            {
                return BadRequest($"Greška prilikom resetovanja šifre: {e.Message}");
            }
        }



    }
}
