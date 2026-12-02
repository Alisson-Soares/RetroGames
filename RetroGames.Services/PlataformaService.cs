using System.Collections.Generic;
using System.Threading.Tasks;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class PlataformaService : IPlataformaService
{
    private readonly IRepositorySet _repositorio;

    public PlataformaService(IRepositorySet repositorio)
    {
        _repositorio = repositorio;
    }

    public async Task<List<Plataforma>> ListarAsync()
    {
        return await _repositorio.Plataforma.ListarAsync();
    }

    public async Task<Plataforma> BuscarPorIdAsync(int id)
    {
        var plataforma = await _repositorio.Plataforma.BuscarPorIdAsync(id);
        if (plataforma == null)
            throw new BusinessRuleException(BusinessErrors.PlataformaNaoEncontrada);

        return plataforma;
    }

    public async Task<int> InserirAsync(Plataforma plataforma)
    {
        plataforma.Nome = plataforma.Nome.Trim();

        var existe = await _repositorio.Plataforma.ExisteComNomeAsync(plataforma.Nome);
        if (existe)
            throw new BusinessRuleException(BusinessErrors.PlataformaNomeDuplicado);

        try
        {
            return await _repositorio.Plataforma.InserirAsync(plataforma);
        }
        catch (RegistroDuplicadoException)
        {
            throw new BusinessRuleException(BusinessErrors.PlataformaNomeDuplicado);
        }
    }

    public async Task AlterarAsync(Plataforma plataforma)
    {
        await BuscarPorIdAsync(plataforma.Id);

        plataforma.Nome = plataforma.Nome.Trim();

        var existe = await _repositorio.Plataforma.ExisteComNomeAsync(plataforma.Nome, plataforma.Id);
        if (existe)
            throw new BusinessRuleException(BusinessErrors.PlataformaNomeDuplicado);

        try
        {
            await _repositorio.Plataforma.AlterarAsync(plataforma);
        }
        catch (RegistroDuplicadoException)
        {
            throw new BusinessRuleException(BusinessErrors.PlataformaNomeDuplicado);
        }
    }

    public async Task ExcluirAsync(int id)
    {
        await BuscarPorIdAsync(id);

        var possuiJogos = await _repositorio.Plataforma.PossuiJogosAsync(id);
        if (possuiJogos)
            throw new BusinessRuleException(BusinessErrors.PlataformaPossuiJogos);

        await _repositorio.Plataforma.ExcluirAsync(id);
    }
}