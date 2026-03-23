import { useEffect, useState } from 'react';
import { getDepartamentos, createDepartamento, updateDepartamento } from '../api';
import { notify } from '../hooks/useToast';

export default function Departamentos() {
  const [deptos, setDeptos] = useState([]);
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ nome:'', responsavel:'' });
  const [editId, setEditId] = useState(null);

  const load = () => getDepartamentos().then(r => setDeptos(r.data));
  useEffect(load, []);

  const openNew  = () => { setForm({ nome:'', responsavel:'' }); setEditId(null); setModal(true); };
  const openEdit = (d) => { setForm({ nome:d.nome, responsavel:d.responsavel||'' }); setEditId(d.id); setModal(true); };

  const salvar = async () => {
    if (!form.nome.trim()) { notify('Informe o nome','danger'); return; }
    try {
      if (editId) await updateDepartamento(editId, form);
      else        await createDepartamento(form);
      notify('Departamento salvo!'); setModal(false); load();
    } catch { notify('Erro ao salvar','danger'); }
  };

  const toggle = async (d) => {
    try { await updateDepartamento(d.id, { ativo: !d.ativo }); notify(d.ativo?'Desativado':'Ativado'); load(); }
    catch { notify('Erro','danger'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Departamentos</h2><p>Setores que podem realizar requisições</p></div>
        <button className="btn btn-primary" onClick={openNew}>+ Novo Departamento</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Nome</th><th>Responsável</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            {deptos.map(d => (
              <tr key={d.id}>
                <td style={{ fontWeight:500 }}>{d.nome}</td>
                <td style={{ color:'#64748b' }}>{d.responsavel || '—'}</td>
                <td><span className={`badge ${d.ativo?'badge-green':'badge-gray'}`}>{d.ativo?'ativo':'inativo'}</span></td>
                <td style={{ whiteSpace:'nowrap' }}>
                  <button className="btn btn-sm" onClick={() => openEdit(d)}>Editar</button>
                  <button className="btn btn-sm" style={{ marginLeft:4 }} onClick={() => toggle(d)}>
                    {d.ativo ? 'Desativar' : 'Ativar'}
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
              <h3>{editId ? 'Editar Departamento' : 'Novo Departamento'}</h3>
              <button className="close-btn" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>Nome do Departamento *</label>
              <input value={form.nome} onChange={e => setForm(f=>({...f,nome:e.target.value}))} placeholder="Ex: Recursos Humanos" />
            </div>
            <div className="form-group">
              <label>Responsável</label>
              <input value={form.responsavel} onChange={e => setForm(f=>({...f,responsavel:e.target.value}))} placeholder="Nome do responsável" />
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
