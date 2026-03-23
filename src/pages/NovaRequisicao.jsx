import { useEffect, useState } from 'react';
import { getDepartamentos, getCatalogo, createRequisicao } from '../api';
import { notify } from '../hooks/useToast';

export default function NovaRequisicao() {
  const [deptos, setDeptos]       = useState([]);
  const [catalogo, setCatalogo]   = useState([]);
  const [deptoId, setDeptoId]     = useState('');
  const [obs, setObs]             = useState('');
  const [pedido, setPedido]       = useState({});  // { item_id: quantidade }
  const [loading, setLoading]     = useState(false);
  const [sending, setSending]     = useState(false);

  useEffect(() => { getDepartamentos({ ativo: true }).then(r => setDeptos(r.data)); }, []);

  const onDeptoChange = async (id) => {
    setDeptoId(id); setPedido({});
    if (!id) { setCatalogo([]); return; }
    setLoading(true);
    try { const r = await getCatalogo(id); setCatalogo(r.data); }
    finally { setLoading(false); }
  };

  const setQty = (itemId, val, limite) => {
    const v = Math.min(limite, Math.max(0, parseInt(val) || 0));
    setPedido(p => ({ ...p, [itemId]: v }));
  };

  const alter = (itemId, delta, limite) => {
    const atual = pedido[itemId] || 0;
    setQty(itemId, atual + delta, limite);
  };

  // Agrupa catálogo por categoria
  const grupos = catalogo.reduce((acc, item) => {
    const key = item.categoria_id;
    if (!acc[key]) acc[key] = { nome: item.categoria_nome, itens: [] };
    acc[key].itens.push(item);
    return acc;
  }, {});

  const selecionados = Object.entries(pedido).filter(([, q]) => q > 0);

  const enviar = async () => {
    if (!deptoId)              { notify('Selecione o departamento','danger'); return; }
    if (!selecionados.length)  { notify('Selecione ao menos 1 item','danger'); return; }
    setSending(true);
    try {
      const itens = selecionados.map(([item_id, quantidade_solicitada]) => ({
        item_id: parseInt(item_id), quantidade_solicitada,
      }));
      const r = await createRequisicao({ departamento_id: parseInt(deptoId), observacao: obs, itens });
      notify(`Requisição #${r.data.id} enviada!`);
      setPedido({}); setObs(''); setDeptoId(''); setCatalogo([]);
    } catch (e) { notify(e.response?.data?.error || 'Erro ao enviar','danger'); }
    finally { setSending(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Nova Requisição</h2><p>Solicite materiais para o seu departamento</p></div>
      </div>

      <div className="card">
        <div className="form-row">
          <div className="form-group" style={{ margin:0 }}>
            <label>Departamento Solicitante *</label>
            <select value={deptoId} onChange={e => onDeptoChange(e.target.value)}>
              <option value="">Selecione o departamento...</option>
              {deptos.map(d => <option key={d.id} value={d.id}>{d.nome} {d.responsavel ? `— ${d.responsavel}` : ''}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin:0 }}>
            <label>Observação (opcional)</label>
            <input value={obs} onChange={e => setObs(e.target.value)} placeholder="Motivo ou detalhes do pedido..." />
          </div>
        </div>
      </div>

      {!deptoId && (
        <div className="alert alert-info">Selecione o departamento para ver o catálogo de materiais disponíveis.</div>
      )}

      {loading && <div style={{ textAlign:'center', padding:30 }}><div className="spinner" /></div>}

      {!loading && deptoId && Object.values(grupos).map(grupo => (
        <div className="card" key={grupo.nome}>
          <div className="card-title">{grupo.nome}</div>
          {grupo.itens.map(item => {
            const lim = item.limite_pedido;
            const qty = pedido[item.id] || 0;
            const pct = Math.min(100, Math.round((item.quantidade_atual / Math.max(item.quantidade_minima * 3, item.quantidade_atual)) * 100));
            return (
              <div className="req-item" key={item.id}>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:500, fontSize:13 }}>{item.nome}</div>
                  <div style={{ fontSize:11, color:'#64748b', marginTop:2 }}>
                    {item.unidade_medida} · Em estoque: <strong>{item.quantidade_atual}</strong> · Limite por pedido: <strong>{lim}</strong>
                    {item.localizacao && ` · ${item.localizacao}`}
                  </div>
                  <div style={{ marginTop:6, width:160 }}>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{
                        width: `${pct}%`,
                        background: item.quantidade_atual <= item.quantidade_minima ? '#dc2626' : '#16a34a',
                      }} />
                    </div>
                  </div>
                </div>
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => alter(item.id, -1, lim)}>−</button>
                  <input className="qty-input" type="number" value={qty} min={0} max={lim}
                    onChange={e => setQty(item.id, e.target.value, lim)} />
                  <button className="qty-btn" onClick={() => alter(item.id, 1, lim)}>+</button>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {selecionados.length > 0 && (
        <div className="card" style={{ borderColor:'#1d4ed8', borderWidth:1 }}>
          <div className="card-title" style={{ color:'#1d4ed8' }}>
            Resumo do Pedido
            <span style={{ fontSize:12, fontWeight:400, color:'#64748b' }}>{selecionados.length} item(s)</span>
          </div>
          {selecionados.map(([id, q]) => {
            const item = catalogo.find(i => i.id == id);
            return (
              <div key={id} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'0.5px solid #f1f5f9' }}>
                <span style={{ fontSize:13 }}>{item?.nome || '?'}</span>
                <span style={{ fontWeight:600 }}>{q} {item?.unidade_medida}</span>
              </div>
            );
          })}
          <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:16 }}>
            <button className="btn" onClick={() => setPedido({})}>Limpar seleção</button>
            <button className="btn btn-primary" onClick={enviar} disabled={sending}>
              {sending ? <span className="spinner" /> : 'Enviar Requisição ↗'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
