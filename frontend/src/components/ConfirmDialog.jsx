import Modal from './Modal';

const ConfirmDialog = ({ open, title, message, confirmText = 'Delete', onConfirm, onCancel, loading }) => (
  <Modal open={open} onClose={onCancel} title={title} width="max-w-md">
    <p className="text-slate">{message}</p>
    <div className="mt-6 flex justify-end gap-3">
      <button className="btn-outline" onClick={onCancel}>
        Cancel
      </button>
      <button className="btn-danger" onClick={onConfirm} disabled={loading}>
        {loading ? 'Please wait...' : confirmText}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
