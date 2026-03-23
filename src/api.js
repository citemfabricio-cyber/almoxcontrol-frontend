import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// ─── CATEGORIAS ──────────────────────────────────────────────
export const getCategorias  = (params) => api.get('/categorias', { params });
export const createCategoria = (data)  => api.post('/categorias', data);
export const updateCategoria = (id, d) => api.put(`/categorias/${id}`, d);

// ─── ITENS ───────────────────────────────────────────────────
export const getItens    = (params) => api.get('/itens', { params });
export const getItem     = (id)     => api.get(`/itens/${id}`);
export const createItem  = (data)   => api.post('/itens', data);
export const updateItem  = (id, d)  => api.put(`/itens/${id}`, d);
export const deleteItem  = (id)     => api.delete(`/itens/${id}`);

// ─── MOVIMENTAÇÕES ───────────────────────────────────────────
export const getMovimentacoes  = (params) => api.get('/movimentacoes', { params });
export const createMovimentacao = (data)  => api.post('/movimentacoes', data);

// ─── DEPARTAMENTOS ───────────────────────────────────────────
export const getDepartamentos  = (params) => api.get('/departamentos', { params });
export const createDepartamento = (data)  => api.post('/departamentos', data);
export const updateDepartamento = (id, d) => api.put(`/departamentos/${id}`, d);

// ─── REQUISIÇÕES ─────────────────────────────────────────────
export const getRequisicoes  = (params) => api.get('/requisicoes', { params });
export const getRequisicao   = (id)     => api.get(`/requisicoes/${id}`);
export const getCatalogo     = (depId)  => api.get(`/requisicoes/catalogo/${depId}`);
export const createRequisicao = (data)  => api.post('/requisicoes', data);
export const aprovarRequisicao = (id,d) => api.patch(`/requisicoes/${id}/aprovar`, d);
export const atenderRequisicao = (id)   => api.patch(`/requisicoes/${id}/atender`);

export default api;
