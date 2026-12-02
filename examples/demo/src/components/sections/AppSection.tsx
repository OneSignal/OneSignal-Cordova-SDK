import type { FC } from 'react';
import { MdInfoOutline } from 'react-icons/md';

import { DEFAULT_APP_ID } from '../../config';
import CardKvRow from '../CardKvRow';
import SectionCard from '../SectionCard';
import { ToggleRow } from '../ToggleRow';

interface AppSectionProps {
  appId: string;
  consentRequired: boolean;
  privacyConsentGiven: boolean;
  onToggleConsent: (checked: boolean) => void;
  onTogglePrivacyConsent: (checked: boolean) => void;
}

const AppSection: FC<AppSectionProps> = ({
  appId,
  consentRequired,
  privacyConsentGiven,
  onToggleConsent,
  onTogglePrivacyConsent,
}) => (
  <SectionCard title="App" sectionKey="app">
    {appId === DEFAULT_APP_ID ? (
      <div className="guidance-banner">
        <MdInfoOutline />
        <div>
          Set your App ID and rebuild to test all features
          <a
            className="guidance-link"
            href="https://onesignal.com"
            target="_blank"
            rel="noreferrer"
          >
            Create an app at onesignal.com
          </a>
        </div>
      </div>
    ) : null}
    <div className="card">
      <CardKvRow label="App ID" value={appId} testID="app_id_value" copyable />
      <div className="divider" />
      <ToggleRow
        label="Consent Required"
        description="Require consent before SDK processes data"
        checked={consentRequired}
        onToggle={onToggleConsent}
        testID="consent_required_toggle"
      />
      {consentRequired ? (
        <>
          <div className="divider" />
          <ToggleRow
            label="Privacy Consent"
            description="Consent given for data collection"
            checked={privacyConsentGiven}
            onToggle={onTogglePrivacyConsent}
            testID="privacy_consent_toggle"
          />
        </>
      ) : null}
    </div>
  </SectionCard>
);

export default AppSection;
