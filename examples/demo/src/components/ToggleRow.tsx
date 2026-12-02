import { IonToggle } from '@ionic/react';
import type { FC } from 'react';

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onToggle: (checked: boolean) => void;
  disabled?: boolean;
  testID?: string;
}

/** A label/description and switch row; wrap it in a card, or several in one card with dividers. */
export const ToggleRow: FC<ToggleRowProps> = ({
  label,
  description,
  checked,
  onToggle,
  disabled = false,
  testID,
}) => (
  <div className={disabled ? 'toggle-row disabled' : 'toggle-row'}>
    <div>
      <div className="toggle-label">{label}</div>
      {description ? <div className="toggle-description">{description}</div> : null}
    </div>
    <IonToggle
      checked={checked}
      disabled={disabled}
      onIonChange={(event) => onToggle(event.detail.checked)}
      aria-label={label}
      data-testid={testID}
    />
  </div>
);

const ToggleCard: FC<ToggleRowProps> = (props) => (
  <div className="card">
    <ToggleRow {...props} />
  </div>
);

export default ToggleCard;
