import { useState } from "react";
import { getRequestErrorMessage } from "../../services/auth";
import Pill from "../../components/common/Pill";

export const ORDER_STATUS = {
  pending: ["Pending", "warning"],
  waiting_validation: ["Waiting Validation", "info"],
  paid: ["Paid", "success"],
  rejected: ["Rejected", "danger"],
};
export const REG_STATUS = {
  pending: ["Pending", "warning"],
  approved: ["Approved", "success"],
  rejected: ["Rejected", "danger"],
};

export function StatusPill({ map, value }) {
  const [label, tone] = map[value] || [value, "neutral"];
  return <Pill tone={tone}>{label}</Pill>;
}

/** Jalankan aksi async dengan penanganan error + pesan sukses. */
export function useAction() {
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (fn, successMessage = "") => {
    setError("");
    setOk("");
    setBusy(true);
    try {
      const result = await fn();
      setOk(successMessage);
      return result ?? true;
    } catch (e) {
      setError(getRequestErrorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { error, ok, busy, run, setError, setOk };
}

export function Notice({ error, ok }) {
  return (
    <>
      {error && <p className="fg-alert" role="alert">{error}</p>}
      {ok && <p className="fg-toast" role="status">✓ {ok}</p>}
    </>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fg-modal-backdrop" onClick={onClose}>
      <div className="fg-modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="fg-modal-head">
          <h2 className="fg-gold">{title}</h2>
          <button type="button" className="fg-link" onClick={onClose} aria-label="Tutup">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}