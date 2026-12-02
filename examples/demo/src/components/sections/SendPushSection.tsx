import type { FC } from 'react';
import { useState } from 'react';

import { NotificationType } from '../../models/NotificationType';
import ActionButton from '../ActionButton';
import ButtonGrid from '../ButtonGrid';
import CustomNotificationModal from '../modals/CustomNotificationModal';
import SectionCard from '../SectionCard';

interface SendPushSectionProps {
  onSendNotification: (type: NotificationType) => void | Promise<void>;
  onSendCustomNotification: (title: string, body: string) => void | Promise<void>;
  onClearAll: () => void;
  onInfoTap: () => void;
}

const SendPushSection: FC<SendPushSectionProps> = ({
  onSendNotification,
  onSendCustomNotification,
  onClearAll,
  onInfoTap,
}) => {
  const [customOpen, setCustomOpen] = useState(false);

  return (
    <SectionCard title="Send Push Notification" onInfoTap={onInfoTap} sectionKey="send_push">
      <ButtonGrid>
        <ActionButton
          type="button"
          onClick={() => void onSendNotification(NotificationType.Simple)}
          data-testid="send_simple_button"
        >
          Simple
        </ActionButton>
        <ActionButton
          type="button"
          onClick={() => void onSendNotification(NotificationType.WithImage)}
          data-testid="send_image_button"
        >
          With Image
        </ActionButton>
        <ActionButton
          variant="secondary"
          type="button"
          onClick={() => void onSendNotification(NotificationType.WithSound)}
          data-testid="send_sound_button"
        >
          With Sound
        </ActionButton>
        <ActionButton
          variant="secondary"
          type="button"
          onClick={() => setCustomOpen(true)}
          data-testid="send_custom_button"
        >
          Custom
        </ActionButton>
        <ActionButton
          variant="secondary"
          type="button"
          onClick={onClearAll}
          data-testid="clear_all_button"
        >
          Clear All
        </ActionButton>
      </ButtonGrid>
      <CustomNotificationModal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        onSubmit={(title, body) => {
          void onSendCustomNotification(title, body);
          setCustomOpen(false);
        }}
      />
    </SectionCard>
  );
};

export default SendPushSection;
