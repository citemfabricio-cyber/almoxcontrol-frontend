import { useEffect, useState } from 'react';
import { getRequisicoes, aprovarRequisicao } from '../api';
import { notify } from '../hooks/useToast';

export default function Aprovacoes() {
  const [reqs, setReqs]       = useState([]);
  const [modal, setModal]     = useState(null);  // req selecionada
  const [ajustes, setAjustes] = useState({});    // { item_req_id: quantidade }
  const [resp, setResp]       = useState('');
  const [saving, setSaving]   = useState(false);

  const load = () => getRequisicoes({ status:'pendente' }).then(r => setReqs(r.data));
  useEffect(load, []);

  const abrir = (req) => {
    const aj = {};
    req.itens.forEach(i => { aj[i.id] = i.quantidade_aprovada; });
    setAjustes(aj); setResp(''); setModal(req);
  };

  const decidir = async (decisao) => {
    if (!resp.trim()) { notify('Informe o responsável pela aprovação','danger'); return; }
    setSaving(true);
    try {
      const ajustesList = Object.entries(ajustes).map(([item_req_id, quantidade_aprovada]) => ({
        item_req_id: parseInt(item_req_id), quantidade_aprovada: parseInt(quantidade_aprovada),
      }));
      await aprovarRequisicao(modal.id, { decisao, responsavel: resp, ajustes: ajustesList });
      notify(decisao === 'aprovado' ? 'Requisição aprovada!' : 'Requisição recusada', decisao === 'aprovado' ? 'success' : 'danger');
      setModal(null); load();
    } catch (e) { notify(e.response?.data?.error || 'Erro','danger'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Aprovações</h2><p>Analise e aprove requisições pendentes</p></div>
      </div>

      {reqs.length === 0
        ? (
          <div className="card">
            <div className="empty-state">
              <div style={{ fontSize:32, marginBottom:8 }}>✓</div>
              Nenhuma requisição pendente de aprovação
            </div>
          </div>
        )
        : reqs.map(r => (
          <div className="card" key={r.id}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
              <div>
                <div style={{ fontWeight:600, fontSize:15 }}>Requisição #{r.id}</div>
                <div style={{ fontSize:12, color:'#64748b' }}>
                  {r.departamento_nome} · {new Date(r.data_solicitacao).toLocaleDateString('pt-BR')}
                  {r.observacao && ` · "${r.observacao}"`}
                </div>
              </div>
              <span className="badge badge-yellow">pendente</span>
            </div>

            <table style={{ marginBottom:12 }}>
              <thead><tr><th>Item</th><th>Solicitado</th><th>Disponível</th></tr></thead>
              <tbody>
                {r.itens.map(i => (
                  <tr key={i.id}>
                    <td style={{ fontWeight:500 }}>{i.item_nome}</td>
                    <td>{i.quantidade_solicitada} {i.unidade_medida}</td>
                    <td style={{ color:'#64748b' }}>{i.quantidade_aprovada} {i.unidade_medida}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display:'flex', gap:8 }}>
              <button className="btn btn-sm btn-primary" onClick={() => abrir(r)}>Analisar</button>
            </div>
          </div>
        ))
      }

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(null)}>
          <div className="modal" style={{ minWidth:520 }}>
            <div className="modal-header">
              <h3>Analisar Req. #{modal.id} — {modal.departamento_nome}</h3>
              <button className="close-btn" onClick={() => setModal(null)}>×</button>
            </div>

            {modal.observacao && <div className="alert alert-info" style={{ marginBottom:14 }}>"{modal.observacao}"</div>}

            <table style={{ marginBottom:16 }}>
              <thead><tr><th>Item</th><th>Solicitado</th><th>Qtd. Aprovada</th></tr></thead>
              <tbody>
                {modal.itens.map(i => (
                  <tr key={i.id}>
                    <td style={{ fontWeight:500 }}>{i.item_nome}</td>
                    <td>{i.quantidade_solicitada} {i.unidade_medida}</td>
                    <td>
                      <input type="number" min={0} max={i.quantidade_solicitada}
                        value={ajustes[i.id] ?? i.quantidade_aprovada}
                        onChange={e => setAjustes(a => ({ ...a, [i.id]: +e.target.value }))}
                        style={{ width:70 }} />
                      {' '}<span style={{ fontSize:11, color:'#94a3b8' }}>{i.unidade_medida}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="form-group">
              <label>Responsável pela aprovação *</label>
              <input value={resp} onChange={e => setResp(e.target.value)} placeholder="Seu nome..." />
            </div>

            <div className="modal-footer">
              <button className="btn btn-danger" onClick={() => decidir('recusado')} disabled={saving}>Recusar</button>
              <button className="btn" onClick={() => setModal(null)}>Fechar</button>
              <button className="btn btn-success" onClick={() => decidir('aprovado')} disabled={saving}>
                {saving ? <span className="spinner" /> : 'Aprovar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
