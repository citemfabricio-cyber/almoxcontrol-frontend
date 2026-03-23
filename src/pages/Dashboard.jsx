import { useEffect, useState } from 'react';
import { getItens, getMovimentacoes, getRequisicoes } from '../api';

export default function Dashboard() {
  const [itens, setItens]     = useState([]);
  const [movs, setMovs]       = useState([]);
  const [reqs, setReqs]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getItens(),
      getMovimentacoes(),
      getRequisicoes(),
    ]).then(([i, m, r]) => {
      setItens(i.data);
      setMovs(m.data.slice(0, 5));
      setReqs(r.data.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" /></div>;

  const ativos   = itens.filter(i => i.status === 'ativo').length;
  const criticos = itens.filter(i => i.status === 'ativo' && i.quantidade_atual <= i.quantidade_minima);
  const pendentes = reqs.filter(r => r.status === 'pendente').length;

  const statusBadge = (s) => {
    const map = { pendente:'badge-yellow', aprovado:'badge-blue', recusado:'badge-red', atendido:'badge-green' };
    return <span className={`badge ${map[s]||'badge-gray'}`}>{s}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Dashboard</h2><p>Visão geral do sistema de estoque</p></div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total de Itens Ativos</div>
          <div className="stat-value" style={{ color: '#1d4ed8' }}>{ativos}</div>
          <div className="stat-sub">itens cadastrados</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Estoque Crítico</div>
          <div className="stat-value" style={{ color: '#dc2626' }}>{criticos.length}</div>
          <div className="stat-sub">abaixo do mínimo</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Req. Pendentes</div>
          <div className="stat-value" style={{ color: '#d97706' }}>{pendentes}</div>
          <div className="stat-sub">aguardando aprovação</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Movimentações</div>
          <div className="stat-value" style={{ color: '#16a34a' }}>{movs.length}</div>
          <div className="stat-sub">registros recentes</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-title">🚨 Alertas de Estoque Mínimo</div>
          {criticos.length === 0
            ? <div className="empty-state">Nenhum alerta no momento ✓</div>
            : criticos.map(i => (
              <div key={i.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'0.5px solid #f1f5f9' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{i.nome}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{i.categoria_nome}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <span className={`badge ${i.quantidade_atual === 0 ? 'badge-red' : 'badge-yellow'}`}>
                    {i.quantidade_atual} {i.unidade_medida}
                  </span>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>mín: {i.quantidade_minima}</div>
                </div>
              </div>
            ))
          }
        </div>

        <div className="card">
          <div className="card-title">📋 Requisições Recentes</div>
          {reqs.length === 0
            ? <div className="empty-state">Nenhuma requisição</div>
            : reqs.map(r => (
              <div key={r.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'0.5px solid #f1f5f9' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>Req. #{r.id} — {r.departamento_nome}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    {new Date(r.data_solicitacao).toLocaleDateString('pt-BR')} · {r.itens?.length || 0} item(s)
                  </div>
                </div>
                {statusBadge(r.status)}
              </div>
            ))
          }
        </div>
      </div>

      <div className="card">
        <div className="card-title">📦 Últimas Movimentações</div>
        {movs.length === 0
          ? <div className="empty-state">Nenhuma movimentação</div>
          : (
            <table>
              <thead>
                <tr><th>Data</th><th>Item</th><th>Tipo</th><th>Qtd</th><th>Responsável</th></tr>
              </thead>
              <tbody>
                {movs.map(m => (
                  <tr key={m.id}>
                    <td>{new Date(m.data_movimentacao).toLocaleDateString('pt-BR')}</td>
                    <td style={{ fontWeight: 500 }}>{m.item_nome}</td>
                    <td>
                      <span className={`badge ${m.tipo==='entrada'?'badge-green':m.tipo==='saida'?'badge-red':'badge-yellow'}`}>
                        {m.tipo}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{m.tipo==='saida'?'-':''}{m.quantidade}</td>
                    <td style={{ color:'#64748b' }}>{m.responsavel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>
    </div>
  );
}
