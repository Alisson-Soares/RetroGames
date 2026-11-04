using System;

namespace RetroGames.Repository;

public class RegistroDuplicadoException : Exception
{
    public RegistroDuplicadoException() : base("O registo já existe.") { }
}