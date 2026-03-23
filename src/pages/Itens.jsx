import { useEffect, useState } from 'react';
import { getItens, getCategorias, createItem, updateItem, deleteItem } from '../api';
import { notify } from '../hooks/useToast';

const UNIDADES = ['unidade','pacote','caixa','resma','litro','kg','rolo','par'];

const EMPTY = { nome:'', descricao:'', categoria_id:'', unidade_medida:'unidade',
                quantidade_atual:0, quantidade_minima:5, localizacao:'' };

export default function Itens() {
  const [itens, setItens]         = useState([]);
  const [cats, setCats]           = useState([]);
  const [filtro, setFiltro]       = useState({ nome:'', categoria_id:'', status:'' });
  const [modal, setModal]         = useState(false);
  const [form, setForm]           = useState(EMPTY);
  const [editId, setEditId]       = useState(null);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getItens(), getCategorias()]).then(([i, c]) => {
      setItens(i.data); setCats(c.data);
    }).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = itens.filter(i => {
    if (filtro.nome && !i.nome.toLowerCase().includes(filtro.nome.toLowerCase())) return false;
    if (filtro.categoria_id && i.categoria_id != filtro.categoria_id) return false;
    if (filtro.status && i.status !== filtro.status) return false;
    return true;
  });

  const openNew = () => { setForm(EMPTY); setEditId(null); setModal(true); };
  const openEdit = (item) => {
    setForm({ nome:item.nome, descricao:item.descricao||'', categoria_id:item.categoria_id,
              unidade_medida:item.unidade_medida, quantidade_atual:item.quantidade_atual,
              quantidade_minima:item.quantidade_minima, localizacao:item.localizacao||'' });
    setEditId(item.id); setModal(true);
  };

  const salvar = async () => {
    if (!form.nome.trim() || !form.categoria_id) { notify('Preencha nome e categoria','danger'); return; }
    setSaving(true);
    try {
      if (editId) await updateItem(editId, form);
      else        await createItem(form);
      notify(editId ? 'Item atualizado!' : 'Item criado!');
      setModal(false); load();
    } catch (e) { notify(e.response?.data?.error || 'Erro ao salvar','danger'); }
    finally { setSaving(false); }
  };

  const toggle = async (item, status) => {
    try { await updateItem(item.id, { status }); notify(`Item ${status}!`); load(); }
    catch { notify('Erro','danger'); }
  };

  const excluir = async (id) => {
    if (!window.confirm('Excluir item? Ele permanecerá no histórico.')) return;
    try { await deleteItem(id); notify('Item excluído'); load(); }
    catch { notify('Erro','danger'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Itens</h2><p>Gerencie todos os materiais do estoque</p></div>
        <button className="btn btn-primary" onClick={openNew}>+ Novo Item</button>
      </div>

      <div className="filter-bar">
        <input placeholder="Buscar item..." value={filtro.nome}
          onChange={e => setFiltro(f => ({...f, nome:e.target.value}))} style={{ width:200 }} />
        <select value={filtro.categoria_id} onChange={e => setFiltro(f => ({...f, categoria_id:e.target.value}))}>
          <option value="">Todas as categorias</option>
          {cats.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
        <select value={filtro.status} onChange={e => setFiltro(f => ({...f, status:e.target.value}))}>
          <option value="">Todos os status</option>
          <option value="ativo">Ativo</option>
          <option value="pausado">Pausado</option>
        </select>
      </div>

      <div className="table-wrap">
        {loading
          ? <div style={{ padding:40, textAlign:'center' }}><div className="spinner" /></div>
          : (
            <table>
              <thead>
                <tr><th>Item</th><th>Categoria</th><th>Qtd. Atual</th><th>Qtd. Mínima</th><th>Localização</th><th>Status</th><th>Ações</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0
                  ? <tr><td colSpan={7} style={{ textAlign:'center', padding:30, color:'#94a3b8' }}>Nenhum item encontrado</td></tr>
                  : filtered.map(i => {
                    const critico = i.status === 'ativo' && i.quantidade_atual <= i.quantidade_minima;
                    return (
                      <tr key={i.id}>
                        <td>
                          <div style={{ fontWeight:500 }}>{i.nome}</div>
                          {i.descricao && <div style={{ fontSize:11, color:'#64748b' }}>{i.descricao}</div>}
                        </td>
                        <td><span className="badge badge-blue">{i.categoria_nome}</span></td>
                        <td>
                          <span style={{ fontWeight:600, color: critico?'#dc2626':undefined }}>
                            {i.quantidade_atual}
                          </span>{' '}
                          <span style={{ fontSize:11, color:'#94a3b8' }}>{i.unidade_medida}</span>
                          {critico && <span className="badge badge-red" style={{ marginLeft:6 }}>crítico</span>}
                        </td>
                        <td>{i.quantidade_minima} {i.unidade_medida}</td>
                        <td style={{ color:'#64748b', fontSize:12 }}>{i.localizacao || '—'}</td>
                        <td>
                          <span className={`badge ${i.status==='ativo'?'badge-green':'badge-yellow'}`}>{i.status}</span>
                        </td>
                        <td style={{ whiteSpace:'nowrap' }}>
                          <button className="btn btn-sm" onClick={() => openEdit(i)}>Editar</button>
                          {i.status === 'ativo'
                            ? <button className="btn btn-sm" style={{ marginLeft:4 }} onClick={() => toggle(i,'pausado')}>Pausar</button>
                            : <button className="btn btn-sm btn-success" style={{ marginLeft:4 }} onClick={() => toggle(i,'ativo')}>Ativar</button>
                          }
                          <button className="btn btn-sm btn-danger" style={{ marginLeft:4 }} onClick={() => excluir(i.id)}>Excluir</button>
                        </td>
                      </tr>
                    );
                  })
                }
              </tbody>
            </table>
          )
        }
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editId ? 'Editar Item' : 'Novo Item'}</h3>
              <button className="close-btn" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Nome do Item *</label>
                <input value={form.nome} onChange={e => setForm(f => ({...f, nome:e.target.value}))} placeholder="Ex: Caneta Azul BIC" />
              </div>
              <div className="form-group">
                <label>Categoria *</label>
                <select value={form.categoria_id} onChange={e => setForm(f => ({...f, categoria_id:e.target.value}))}>
                  <option value="">Selecione...</option>
                  {cats.filter(c=>c.ativo).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Descrição</label>
              <textarea value={form.descricao} onChange={e => setForm(f => ({...f, descricao:e.target.value}))} placeholder="Detalhes adicionais..." />
            </div>
            <div className="form-row-3">
              <div className="form-group">
                <label>Unidade de Medida *</label>
                <select value={form.unidade_medida} onChange={e => setForm(f => ({...f, unidade_medida:e.target.value}))}>
                  {UNIDADES.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Qtd. Inicial</label>
                <input type="number" min={0} value={form.quantidade_atual}
                  onChange={e => setForm(f => ({...f, quantidade_atual:+e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Qtd. Mínima *</label>
                <input type="number" min={0} value={form.quantidade_minima}
                  onChange={e => setForm(f => ({...f, quantidade_minima:+e.target.value}))} />
              </div>
            </div>
            <div className="form-group">
              <label>Localização</label>
              <input value={form.localizacao} onChange={e => setForm(f => ({...f, localizacao:e.target.value}))} placeholder="Ex: Prateleira A2" />
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvar} disabled={saving}>
                {saving ? <span className="spinner" /> : 'Salvar Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
