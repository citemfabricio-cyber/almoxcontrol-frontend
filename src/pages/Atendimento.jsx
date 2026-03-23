import { useEffect, useState } from 'react';
import { getRequisicoes, atenderRequisicao } from '../api';
import { notify } from '../hooks/useToast';

export default function Atendimento() {
  const [reqs, setReqs]     = useState([]);
  const [loading, setLoading] = useState(false);

  const load = () => getRequisicoes({ status:'aprovado' }).then(r => setReqs(r.data));
  useEffect(load, []);

  const atender = async (id) => {
    if (!window.confirm('Confirma o atendimento? O estoque será baixado automaticamente.')) return;
    setLoading(true);
    try {
      await atenderRequisicao(id);
      notify('Requisição atendida! Estoque atualizado.');
      load();
    } catch (e) { notify(e.response?.data?.error || 'Erro ao atender','danger'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Atendimento</h2><p>Atenda requisições aprovadas e baixe o estoque</p></div>
      </div>

      {reqs.length === 0
        ? (
          <div className="card">
            <div className="empty-state">
              <div style={{ fontSize:32, marginBottom:8 }}>📦</div>
              Nenhuma requisição aguardando atendimento
            </div>
          </div>
        )
        : reqs.map(r => (
          <div className="card" key={r.id}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
              <div>
                <div style={{ fontWeight:600, fontSize:15 }}>Requisição #{r.id}</div>
                <div style={{ fontSize:12, color:'#64748b' }}>
                  {r.departamento_nome} · Aprovada em {new Date(r.data_aprovacao).toLocaleDateString('pt-BR')} por {r.responsavel_aprovacao}
                </div>
                {r.observacao && <div style={{ fontSize:12, color:'#64748b', marginTop:2 }}>"{r.observacao}"</div>}
              </div>
              <span className="badge badge-blue">aprovado</span>
            </div>

            <table style={{ marginBottom:14 }}>
              <thead><tr><th>Item</th><th>Qtd. Solicitada</th><th>Qtd. Aprovada</th></tr></thead>
              <tbody>
                {r.itens.map(i => (
                  <tr key={i.id}>
                    <td style={{ fontWeight:500 }}>{i.item_nome}</td>
                    <td>{i.quantidade_solicitada} {i.unidade_medida}</td>
                    <td>
                      <span style={{ fontWeight:600, color:'#16a34a' }}>{i.quantidade_aprovada}</span>
                      {' '}<span style={{ fontSize:11, color:'#94a3b8' }}>{i.unidade_medida}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="alert alert-warning" style={{ marginBottom:12 }}>
              ⚠️ Ao clicar em <strong>Atender</strong>, o estoque de todos os itens será baixado automaticamente.
            </div>

            <button className="btn btn-primary" onClick={() => atender(r.id)} disabled={loading}>
              {loading ? <span className="spinner" /> : '📦 Atender e Baixar Estoque'}
            </button>
          </div>
        ))
      }
    </div>
  );
}
