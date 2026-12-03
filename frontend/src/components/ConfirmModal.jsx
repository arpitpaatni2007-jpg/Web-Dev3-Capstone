import { AlertTriangle } from "lucide-react";
import Modal from "./Modal";

const ConfirmModal = ({ open, title = "Are you sure?", message, confirmText = "Delete", onConfirm, onClose, loading }) => (
  <Modal open={open} title={title} onClose={onClose} size="max-w-md">
    <div className="flex gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertTriangle className="h-5 w-5" />
      </span>
      <p className="text-sm text-slate-600">{message}</p>
    </div>
    <div className="mt-6 flex justify-end gap-2">
      <button onClick={onClose} className="btn-outline">Cancel</button>
      <button onClick={onConfirm} className="btn-danger" disabled={loading}>
        {loading ? "Please wait..." : confirmText}
      </button>
    </div>
  </Modal>
);

export default ConfirmModal;
