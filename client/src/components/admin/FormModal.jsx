import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export const FormModal = ({
  open,
  onClose,
  title,
  onSubmit,
  loading = false,
  submitText = 'Save Changes',
  children,
  maxWidth = 'max-w-2xl',
}) => {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth={maxWidth}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit && onSubmit(e);
        }}
        className="space-y-4"
      >
        <div className="space-y-4 max-h-[70vh] overflow-y-auto px-1 py-1">{children}</div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            {submitText}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default FormModal;
