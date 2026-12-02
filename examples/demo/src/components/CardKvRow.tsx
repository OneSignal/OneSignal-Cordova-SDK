import type { FC } from 'react';
import { MdContentCopy } from 'react-icons/md';

import { copyToClipboard, osConfirmsCopy } from '../services/Clipboard';
import { useSnackbar } from './ToastProvider';

interface CardKvRowProps {
  label: string;
  value: string | null | undefined;
  testID?: string;
  copyable?: boolean;
}

/** Card row: label left, one-line value right, optional copy button while the value is set. */
const CardKvRow: FC<CardKvRowProps> = ({ label, value, testID, copyable = false }) => {
  const showSnackbar = useSnackbar();
  const isSet = Boolean(value);

  const handleCopy = async () => {
    if (!value) return;
    const copied = await copyToClipboard(value);
    if (copied && !osConfirmsCopy()) showSnackbar(`Copied ${label}`);
  };

  return (
    <div className="kv-row">
      <span className="kv-label">{label}</span>
      <span className={isSet ? 'kv-value' : 'kv-value unset'} data-testid={testID}>
        {isSet ? value : '—'}
      </span>
      {copyable && isSet ? (
        <button
          type="button"
          className="copy-btn"
          onClick={() => void handleCopy()}
          aria-label={`Copy ${label}`}
        >
          <MdContentCopy />
        </button>
      ) : null}
    </div>
  );
};

export default CardKvRow;
