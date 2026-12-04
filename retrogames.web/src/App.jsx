import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import RotaProtegida from "./components/RotaProtegida";
import Login from "./pages/Login/Login";
import Plataforma from "./pages/Auxiliares/Plataforma";
import Jogos from "./pages/Administracao/Jogos";
import FormularioJogo from "./pages/Administracao/FormularioJogo";
import Catalogo from "./pages/Catalogo/Catalogo";
import DetalheJogo from "./pages/DetalheJogo/DetalheJogo";
import Cadastro from "./pages/Cadastro/Cadastro";
import Carrinho from "./pages/Carrinho/Carrinho";
import MeusPedidos from "./pages/MeusPedidos/MeusPedidos";

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Catalogo />} />
                <Route path="/jogos/:id" element={<DetalheJogo />} />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastro" element={<Cadastro />} />
                <Route path="/carrinho" element={<Carrinho />} />
                <Route path="/meus-pedidos" element={<MeusPedidos />} />

                <Route path="/admin" element={<RotaProtegida somenteAdministrador />}>
                    <Route path="plataformas" element={<Plataforma />} />
                    <Route path="jogos" element={<Jogos />} />
                    <Route path="jogos/novo" element={<FormularioJogo />} />
                    <Route path="jogos/:id/editar" element={<FormularioJogo />} />
                </Route>

                <Route path="*" element={<Catalogo />} />
            </Route>
        </Routes>
    );
}