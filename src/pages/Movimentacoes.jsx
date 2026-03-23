import { useEffect, useState } from 'react';
import { getMovimentacoes, getItens, createMovimentacao } from '../api';
import { notify } from '../hooks/useToast';

const EMPTY = { item_id:'', tipo:'entrada', quantidade:1, responsavel:'', observacao:'' };

export default function Movimentacoes() {
  const [movs, setMovs]     = useState([]);
  const [itens, setItens]   = useState([]);
  const [filtro, setFiltro] = useState({ tipo:'', busca:'' });
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([getMovimentacoes(), getItens({ status:'ativo' })]).then(([m,i]) => {
    setMovs(m.data); setItens(i.data);
  });
  useEffect(load, []);

  const filtered = movs.filter(m => {
    if (filtro.tipo && m.tipo !== filtro.tipo) return false;
    if (filtro.busca && !m.item_nome.toLowerCase().includes(filtro.busca.toLowerCase())) return false;
    return true;
  });

  const itemSelecionado = itens.find(i => i.id == form.item_id);

  const salvar = async () => {
    if (!form.item_id || !form.responsavel.trim()) { notify('Preencha todos os campos','danger'); return; }
    setSaving(true);
    try {
      await createMovimentacao(form);
      notify('Movimentação registrada!'); setModal(false); setForm(EMPTY); load();
    } catch (e) { notify(e.response?.data?.error || 'Erro','danger'); }
    finally { setSaving(false); }
  };

  const tipoCor = (t) => t==='entrada'?'badge-green':t==='saida'?'badge-red':'badge-yellow';

  return (
    <div>
      <div className="page-header">
        <div><h2>Movimentações</h2><p>Entradas, saídas e ajustes de estoque</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setModal(true); }}>+ Registrar</button>
      </div>

      <div className="filter-bar">
        <select value={filtro.tipo} onChange={e => setFiltro(f=>({...f,tipo:e.target.value}))}>
          <option value="">Todos os tipos</option>
          <option value="entrada">Entrada</option>
          <option value="saida">Saída</option>
          <option value="ajuste">Ajuste</option>
        </select>
        <input placeholder="Buscar por item..." value={filtro.busca}
          onChange={e => setFiltro(f=>({...f,busca:e.target.value}))} style={{ width:200 }} />
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Data</th><th>Item</th><th>Tipo</th><th>Quantidade</th><th>Responsável</th><th>Observação</th></tr></thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={6} style={{ textAlign:'center', padding:30, color:'#94a3b8' }}>Nenhuma movimentação</td></tr>
              : filtered.map(m => (
                <tr key={m.id}>
                  <td style={{ fontSize:12, color:'#64748b' }}>{new Date(m.data_movimentacao).toLocaleDateString('pt-BR')}</td>
                  <td style={{ fontWeight:500 }}>{m.item_nome}</td>
                  <td><span className={`badge ${tipoCor(m.tipo)}`}>{m.tipo}</span></td>
                  <td style={{ fontWeight:600, color: m.tipo==='entrada'?'#16a34a':m.tipo==='saida'?'#dc2626':undefined }}>
                    {m.tipo==='saida'?'-':''}{m.quantidade} <span style={{ fontSize:11, color:'#94a3b8' }}>{m.unidade_medida}</span>
                  </td>
                  <td>{m.responsavel}</td>
                  <td style={{ color:'#64748b', fontSize:12 }}>{m.observacao || '—'}</td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Registrar Movimentação</h3>
              <button className="close-btn" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Item *</label>
                <select value={form.item_id} onChange={e => setForm(f=>({...f,item_id:e.target.value}))}>
                  <option value="">Selecione...</option>
                  {itens.map(i => <option key={i.id} value={i.id}>{i.nome}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Tipo *</label>
                <select value={form.tipo} onChange={e => setForm(f=>({...f,tipo:e.target.value}))}>
                  <option value="entrada">Entrada</option>
                  <option value="saida">Saída</option>
                  <option value="ajuste">Ajuste manual</option>
                </select>
              </div>
            </div>
            {itemSelecionado && (
              <div className={`alert ${itemSelecionado.quantidade_atual===0&&form.tipo==='saida'?'alert-danger':'alert-info'}`}>
                Estoque atual: <strong>{itemSelecionado.quantidade_atual} {itemSelecionado.unidade_medida}</strong>
                {form.tipo==='saida' && ` · Máximo para saída: ${itemSelecionado.quantidade_atual}`}
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label>Quantidade *</label>
                <input type="number" min={1} value={form.quantidade}
                  onChange={e => setForm(f=>({...f,quantidade:+e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Responsável *</label>
                <input value={form.responsavel} onChange={e => setForm(f=>({...f,responsavel:e.target.value}))} placeholder="Nome do responsável" />
              </div>
            </div>
            <div className="form-group">
              <label>Observação</label>
              <textarea value={form.observacao} onChange={e => setForm(f=>({...f,observacao:e.target.value}))} placeholder="Motivo, fornecedor, destino..." />
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvar} disabled={saving}>
                {saving ? <span className="spinner" /> : 'Registrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
