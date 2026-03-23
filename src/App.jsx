import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import Sidebar from './components/Sidebar';
import { ToastProvider } from './hooks/useToast';
import Dashboard     from './pages/Dashboard';
import Itens         from './pages/Itens';
import Categorias    from './pages/Categorias';
import Movimentacoes from './pages/Movimentacoes';
import NovaRequisicao from './pages/NovaRequisicao';
import Aprovacoes    from './pages/Aprovacoes';
import Atendimento   from './pages/Atendimento';
import Departamentos from './pages/Departamentos';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Sidebar />
        <div className="content">
          <Routes>
            <Route path="/"                          element={<Dashboard />} />
            <Route path="/itens"                     element={<Itens />} />
            <Route path="/categorias"                element={<Categorias />} />
            <Route path="/movimentacoes"             element={<Movimentacoes />} />
            <Route path="/requisicoes/nova"          element={<NovaRequisicao />} />
            <Route path="/requisicoes/aprovacoes"    element={<Aprovacoes />} />
            <Route path="/requisicoes/atendimento"   element={<Atendimento />} />
            <Route path="/departamentos"             element={<Departamentos />} />
          </Routes>
        </div>
        <ToastProvider />
      </div>
    </BrowserRouter>
  );
}
