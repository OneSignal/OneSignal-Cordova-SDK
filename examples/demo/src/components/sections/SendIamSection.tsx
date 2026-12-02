import type { FC } from 'react';

import ActionButton from '../ActionButton';
import ButtonGrid from '../ButtonGrid';
import SectionCard from '../SectionCard';

interface SendIamSectionProps {
  onSendIam: (iamType: string) => void;
  onInfoTap: () => void;
}

const iamButtons: { label: string; iamType: string; primary?: boolean }[] = [
  { label: 'Top', iamType: 'top_banner', primary: true },
  { label: 'Center', iamType: 'center_modal', primary: true },
  { label: 'Bottom', iamType: 'bottom_banner', primary: true },
  { label: 'Full', iamType: 'full_screen', primary: true },
  { label: 'Carousel', iamType: 'carousel' },
  { label: 'HTML', iamType: 'html' },
  { label: 'Full Bleed', iamType: 'full_bleed' },
  { label: 'Carousel Bleed', iamType: 'carousel_bleed' },
];

const SendIamSection: FC<SendIamSectionProps> = ({ onSendIam, onInfoTap }) => (
  <SectionCard title="Send In-App Message" onInfoTap={onInfoTap} sectionKey="send_iam">
    <ButtonGrid>
      {iamButtons.map((btn) => (
        <ActionButton
          key={btn.iamType}
          variant={btn.primary ? 'primary' : 'secondary'}
          type="button"
          onClick={() => onSendIam(btn.iamType)}
          data-testid={`send_iam_${btn.iamType}_button`}
        >
          {btn.label}
        </ActionButton>
      ))}
    </ButtonGrid>
  </SectionCard>
);

export default SendIamSection;
