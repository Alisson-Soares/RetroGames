using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class AutenticacaoService : IAutenticacaoService
{
    private readonly IRepositorySet _repositorio;
    private readonly IPasswordHasher<Usuario> _passwordHasher;

    public AutenticacaoService(IRepositorySet repositorio, IPasswordHasher<Usuario> passwordHasher)
    {
        _repositorio = repositorio;
        _passwordHasher = passwordHasher;
    }

    public async Task<Usuario?> AutenticarAsync(string email, string senha)
    {
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(senha))
            return null;

        var usuario = await _repositorio.Usuario.BuscarPorEmailAsync(email.Trim());
        if (usuario == null || !usuario.Ativo)
            return null;

        var resultado = _passwordHasher.VerifyHashedPassword(usuario, usuario.SenhaHash, senha);
        if (resultado == PasswordVerificationResult.Failed)
            return null;

        return usuario;
    }

    public async Task GarantirAdministradorInicialAsync(string email, string senha)
    {
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(senha))
            throw new InvalidOperationException("AdminInicial_Email e AdminInicial_Senha devem estar configurados.");

        if (await _repositorio.Usuario.ExisteAdministradorAsync())
            return;

        var admin = new Usuario
        {
            Nome = "Administrador",
            Email = email.Trim(),
            Ativo = true,
            IdPerfil = PerfilIds.Administrador
        };

        admin.SenhaHash = _passwordHasher.HashPassword(admin, senha);

        await _repositorio.Usuario.InserirAsync(admin);
    }
}