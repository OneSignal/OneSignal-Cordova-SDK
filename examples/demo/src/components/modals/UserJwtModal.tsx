import { useEffect, useState } from 'react';
import type { FC } from 'react';

import ModalShell from './ModalShell';

interface UserJwtModalProps {
  open: boolean;
  title: string;
  confirmLabel: string;
  tokenPlaceholder: string;
  tokenRequired: boolean;
  initialExternalId?: string;
  onClose: () => void;
  onSubmit: (externalId: string, token: string | undefined) => void;
  externalIdTestId: string;
  tokenTestId: string;
  confirmTestId: string;
}

const UserJwtModal: FC<UserJwtModalProps> = ({
  open,
  title,
  confirmLabel,
  tokenPlaceholder,
  tokenRequired,
  initialExternalId = '',
  onClose,
  onSubmit,
  externalIdTestId,
  tokenTestId,
  confirmTestId,
}) => {
  const [externalId, setExternalId] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    if (open) {
      setExternalId(initialExternalId);
      setToken('');
    }
  }, [open, initialExternalId]);

  const trimmedExternalId = externalId.trim();
  const trimmedToken = token.trim();
  const canSubmit = Boolean(trimmedExternalId) && (!tokenRequired || Boolean(trimmedToken));

  return (
    <ModalShell open={open}>
      <form
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSubmit) return;
          onSubmit(trimmedExternalId, trimmedToken || undefined);
        }}
      >
        <h3>{title}</h3>
        <input
          value={externalId}
          onChange={(event) => setExternalId(event.target.value)}
          placeholder="External User Id"
          data-testid={externalIdTestId}
        />
        <textarea
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder={tokenPlaceholder}
          data-testid={tokenTestId}
        />
        <div className="modal-actions">
          <button type="button" className="modal-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={!canSubmit} data-testid={confirmTestId}>
            {confirmLabel}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export default UserJwtModal;
