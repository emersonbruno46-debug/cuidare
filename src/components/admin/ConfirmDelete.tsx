// ─────────────────────────────────────────────
// CUIDARE — Janela de confirmação antes de apagar algo de vez
// ─────────────────────────────────────────────

import { useState } from 'react';

export default function ConfirmDelete({ title, text, onCancel, onConfirm }: {
  title: string;
  text: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    await onConfirm();
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="confirm-delete-title">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
        <h3 id="confirm-delete-title" className="font-semibold text-[#29231F]">{title}</h3>
        <p className="text-sm text-[#5A514B]">{text}</p>
        <div className="flex gap-2">
          <button type="button" autoFocus onClick={onCancel} className="flex-1 h-11 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
          <button type="button" onClick={confirm} disabled={busy} className="flex-1 h-11 bg-red-700 text-white rounded-lg text-sm font-semibold hover:bg-red-800 disabled:opacity-60">
            {busy ? 'Apagando...' : 'Apagar'}
          </button>
        </div>
      </div>
    </div>
  );
}
