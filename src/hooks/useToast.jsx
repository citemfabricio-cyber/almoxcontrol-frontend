import { useState, useCallback } from 'react';

let _setToast = null;

export function ToastProvider() {
  const [toast, setToast] = useState(null);
  _setToast = setToast;

  if (!toast) return null;
  return (
    <div
      className="toast"
      style={{ background: toast.type === 'success' ? '#16a34a' : toast.type === 'danger' ? '#dc2626' : '#d97706' }}
    >
      {toast.msg}
    </div>
  );
}

export function notify(msg, type = 'success') {
  if (!_setToast) return;
  _setToast({ msg, type });
  setTimeout(() => _setToast(null), 3200);
}
