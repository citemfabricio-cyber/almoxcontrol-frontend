import { useEffect, useState } from 'react';
import { getCategorias, createCategoria, updateCategoria } from '../api';
import { notify } from '../hooks/useToast';

export default function Categorias() {
  const [cats, setCats]     = useState([]);
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ nome:'', descricao:'' });
  const [editId, setEditId] = useState(null);

  const load = () => getCategorias().then(r => setCats(r.data));
  useEffect(load, []);

  const openNew  = () => { setForm({ nome:'', descricao:'' }); setEditId(null); setModal(true); };
  const openEdit = (c) => { setForm({ nome:c.nome, descricao:c.descricao||'' }); setEditId(c.id); setModal(true); };

  const salvar = async () => {
    if (!form.nome.trim()) { notify('Informe o nome','danger'); return; }
    try {
      if (editId) await updateCategoria(editId, form);
      else        await createCategoria(form);
      notify('Categoria salva!'); setModal(false); load();
    } catch { notify('Erro ao salvar','danger'); }
  };

  const toggle = async (c) => {
    try { await updateCategoria(c.id, { ativo: !c.ativo }); notify(c.ativo?'Desativada':'Ativada'); load(); }
    catch { notify('Erro','danger'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Categorias</h2><p>Organize os tipos de materiais</p></div>
        <button className="btn btn-primary" onClick={openNew}>+ Nova Categoria</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Nome</th><th>Descrição</th><th>Itens</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            {cats.map(c => (
              <tr key={c.id}>
                <td style={{ fontWeight:500 }}>{c.nome}</td>
                <td style={{ color:'#64748b' }}>{c.descricao || '—'}</td>
                <td>{c.total_itens || 0} itens</td>
                <td><span className={`badge ${c.ativo?'badge-green':'badge-yellow'}`}>{c.ativo?'ativa':'inativa'}</span></td>
                <td style={{ whiteSpace:'nowrap' }}>
                  <button className="btn btn-sm" onClick={() => openEdit(c)}>Editar</button>
                  <button className="btn btn-sm" style={{ marginLeft:4 }} onClick={() => toggle(c)}>
                    {c.ativo ? 'Desativar' : 'Ativar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal" style={{ minWidth:400 }}>
            <div className="modal-header">
              <h3>{editId ? 'Editar Categoria' : 'Nova Categoria'}</h3>
              <button className="close-btn" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>Nome *</label>
              <input value={form.nome} onChange={e => setForm(f=>({...f,nome:e.target.value}))} placeholder="Ex: Papelaria e Escrita" />
            </div>
            <div className="form-group">
              <label>Descrição</label>
              <textarea value={form.descricao} onChange={e => setForm(f=>({...f,descricao:e.target.value}))} />
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvar}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
