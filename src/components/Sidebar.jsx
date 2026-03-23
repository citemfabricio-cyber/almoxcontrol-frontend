import { useNavigate, useLocation } from 'react-router-dom';

const NAV = [
  { group: 'Principal', items: [
    { path: '/',              label: 'Dashboard',      icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  ]},
  { group: 'Estoque', items: [
    { path: '/itens',         label: 'Itens',          icon: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z' },
    { path: '/categorias',    label: 'Categorias',     icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
    { path: '/movimentacoes', label: 'Movimentações',  icon: 'M17 3l4 4-4 4M7 21l-4-4 4-4M21 7H3M21 17H3' },
  ]},
  { group: 'Requisições', items: [
    { path: '/requisicoes/nova',       label: 'Nova Requisição', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M12 12v4M10 14h4' },
    { path: '/requisicoes/aprovacoes', label: 'Aprovações',      icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11' },
    { path: '/requisicoes/atendimento',label: 'Atendimento',     icon: 'M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM1 3h4l2.68 6.39a2 2 0 001.84 1.22H16a2 2 0 001.84-1.22L20 3h-4' },
  ]},
  { group: 'Configurações', items: [
    { path: '/departamentos', label: 'Departamentos', icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75M9 7a4 4 0 100 8 4 4 0 000-8z' },
  ]},
];

export default function Sidebar() {
  const nav = useNavigate();
  const { pathname } = useLocation();

  return (
    <div className="sidebar">
      <div className="logo">
        <h1>AlmoxControl</h1>
        <p>Sistema de Estoque</p>
      </div>

      {NAV.map(({ group, items }) => (
        <div key={group}>
          <div className="nav-section">{group}</div>
          {items.map(({ path, label, icon }) => (
            <div
              key={path}
              className={`nav-item ${pathname === path ? 'active' : ''}`}
              onClick={() => nav(path)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d={icon} />
              </svg>
              {label}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
