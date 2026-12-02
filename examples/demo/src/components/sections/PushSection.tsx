import type { FC } from 'react';

import ActionButton from '../ActionButton';
import CardKvRow from '../CardKvRow';
import SectionCard from '../SectionCard';
import { ToggleRow } from '../ToggleRow';

interface PushSectionProps {
  pushSubscriptionId: string | null | undefined;
  pushSubscriptionToken: string | null | undefined;
  isPushEnabled: boolean;
  hasNotificationPermission: boolean;
  onTogglePush: (checked: boolean) => void;
  onPromptPush: () => void;
  onInfoTap: () => void;
}

const PushSection: FC<PushSectionProps> = ({
  pushSubscriptionId,
  pushSubscriptionToken,
  isPushEnabled,
  hasNotificationPermission,
  onTogglePush,
  onPromptPush,
  onInfoTap,
}) => (
  <SectionCard title="Push" onInfoTap={onInfoTap} sectionKey="push">
    <div className="card">
      <CardKvRow label="Push ID" value={pushSubscriptionId} testID="push_id_value" copyable />
      <div className="divider" />
      <CardKvRow
        label="Status"
        value={
          isPushEnabled && hasNotificationPermission && pushSubscriptionToken
            ? 'Subscribed'
            : 'Unsubscribed'
        }
        testID="push_subscription_status"
      />
      <div className="divider" />
      <ToggleRow
        label="Opted In"
        checked={isPushEnabled}
        onToggle={onTogglePush}
        disabled={!hasNotificationPermission}
        testID="push_enabled_toggle"
      />
    </div>
    {!hasNotificationPermission ? (
      <ActionButton type="button" onClick={onPromptPush} data-testid="prompt_push_button">
        Prompt Push
      </ActionButton>
    ) : null}
  </SectionCard>
);

export default PushSection;
