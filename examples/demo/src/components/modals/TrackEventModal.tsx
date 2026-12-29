import { useEffect, useState } from 'react';
import type { FC } from 'react';

import ModalShell from './ModalShell';

type ParsedProperties = { ok: true; value?: Record<string, unknown> } | { ok: false };

/** Empty input means no properties; anything else must be a JSON object. */
export function parseProperties(text: string): ParsedProperties {
  if (!text.trim()) return { ok: true };
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ok: true, value: parsed as Record<string, unknown> };
    }
  } catch {
    // Falls through to the invalid result.
  }
  return { ok: false };
}

interface TrackEventModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string, properties?: Record<string, unknown>) => void;
}

const TrackEventModal: FC<TrackEventModalProps> = ({ open, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [properties, setProperties] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setProperties('');
    }
  }, [open]);

  const parsed = parseProperties(properties);
  const canSubmit = Boolean(name.trim()) && parsed.ok;

  return (
    <ModalShell open={open}>
      <form
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSubmit || !parsed.ok) return;
          onSubmit(name.trim(), parsed.value);
        }}
      >
        <h3>Custom Event</h3>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Event Name"
          data-testid="event_name_input"
        />
        <textarea
          value={properties}
          onChange={(event) => setProperties(event.target.value)}
          placeholder={'Properties (optional, JSON)\n{"key": "value"}'}
          data-testid="event_properties_input"
        />
        {!parsed.ok ? <p className="error">Invalid JSON format</p> : null}
        <div className="modal-actions">
          <button type="button" className="modal-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={!canSubmit} data-testid="event_track_button">
            Track
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export default TrackEventModal;
