import { IonSelect, IonSelectOption } from '@ionic/react';
import type { FC } from 'react';
import { useState } from 'react';

import ActionButton from '../ActionButton';
import ButtonGrid from '../ButtonGrid';
import CardKvRow from '../CardKvRow';
import { iconDataUrl } from '../Icon';
import UserJwtModal from '../modals/UserJwtModal';
import SectionCard from '../SectionCard';

const LANGUAGE_OPTIONS = [
  { name: 'Device Default', code: '' },
  { name: 'English', code: 'en' },
  { name: 'Arabic', code: 'ar' },
  { name: 'Azerbaijani', code: 'az' },
  { name: 'Bosnian', code: 'bs' },
  { name: 'Catalan', code: 'ca' },
  { name: 'Chinese (Simplified)', code: 'zh-Hans' },
  { name: 'Chinese (Traditional)', code: 'zh-Hant' },
  { name: 'Croatian', code: 'hr' },
  { name: 'Czech', code: 'cs' },
  { name: 'Danish', code: 'da' },
  { name: 'Dutch', code: 'nl' },
  { name: 'Estonian', code: 'et' },
  { name: 'Finnish', code: 'fi' },
  { name: 'French', code: 'fr' },
  { name: 'Georgian', code: 'ka' },
  { name: 'Bulgarian', code: 'bg' },
  { name: 'German', code: 'de' },
  { name: 'Greek', code: 'el' },
  { name: 'Hindi', code: 'hi' },
  { name: 'Hebrew', code: 'he' },
  { name: 'Hungarian', code: 'hu' },
  { name: 'Indonesian', code: 'id' },
  { name: 'Italian', code: 'it' },
  { name: 'Japanese', code: 'ja' },
  { name: 'Korean', code: 'ko' },
  { name: 'Latvian', code: 'lv' },
  { name: 'Lithuanian', code: 'lt' },
  { name: 'Malay', code: 'ms' },
  { name: 'Norwegian', code: 'nb' },
  { name: 'Persian', code: 'fa' },
  { name: 'Polish', code: 'pl' },
  { name: 'Portuguese', code: 'pt' },
  { name: 'Punjabi', code: 'pa' },
  { name: 'Romanian', code: 'ro' },
  { name: 'Russian', code: 'ru' },
  { name: 'Serbian', code: 'sr' },
  { name: 'Slovak', code: 'sk' },
  { name: 'Spanish', code: 'es' },
  { name: 'Swedish', code: 'sv' },
  { name: 'Thai', code: 'th' },
  { name: 'Turkish', code: 'tr' },
  { name: 'Ukrainian', code: 'uk' },
  { name: 'Vietnamese', code: 'vi' },
];

interface UserSectionProps {
  externalUserId: string | undefined;
  language: string;
  onLanguageChange: (language: string) => void;
  onLogin: (externalUserId: string, jwt?: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onUpdateUserJwt: (externalUserId: string, token: string) => Promise<void>;
}

const UserSection: FC<UserSectionProps> = ({
  externalUserId,
  language,
  onLanguageChange,
  onLogin,
  onLogout,
  onUpdateUserJwt,
}) => {
  const [loginOpen, setLoginOpen] = useState(false);
  const [updateJwtOpen, setUpdateJwtOpen] = useState(false);
  const isLoggedIn = Boolean(externalUserId);

  const handleLogin = async (value: string, jwt: string | undefined) => {
    try {
      await onLogin(value, jwt);
    } finally {
      setLoginOpen(false);
    }
  };

  const handleUpdateJwt = async (value: string, token: string | undefined) => {
    try {
      if (token) await onUpdateUserJwt(value, token);
    } finally {
      setUpdateJwtOpen(false);
    }
  };

  const handleLogout = async () => {
    await onLogout();
  };

  return (
    <SectionCard title="User" sectionKey="user">
      <div className="card">
        <CardKvRow
          label="External ID"
          value={externalUserId}
          testID="user_external_id_value"
          copyable
        />
        <div className="divider" />
        <div className="kv-row">
          <span className="kv-label">Language</span>
          <IonSelect
            className="language-select"
            interface="popover"
            toggleIcon={iconDataUrl('arrow-drop-down')}
            justify="end"
            interfaceOptions={{ cssClass: 'language-popover' }}
            value={language}
            onIonChange={(event) => onLanguageChange(String(event.detail.value ?? ''))}
            aria-label="Language"
            data-testid="user_language_dropdown"
          >
            {LANGUAGE_OPTIONS.map((option) => (
              <IonSelectOption key={option.code} value={option.code}>
                {option.name}
              </IonSelectOption>
            ))}
          </IonSelect>
        </div>
      </div>
      <ButtonGrid>
        <ActionButton
          type="button"
          onClick={() => setLoginOpen(true)}
          data-testid="login_user_button"
        >
          {isLoggedIn ? 'Switch User' : 'Login User'}
        </ActionButton>
        {isLoggedIn ? (
          <ActionButton
            variant="secondary"
            type="button"
            onClick={handleLogout}
            data-testid="logout_user_button"
          >
            Logout User
          </ActionButton>
        ) : null}
        {isLoggedIn ? (
          <ActionButton
            variant="secondary"
            type="button"
            onClick={() => setUpdateJwtOpen(true)}
            data-testid="update_user_jwt_button"
          >
            Update User JWT
          </ActionButton>
        ) : null}
      </ButtonGrid>
      <UserJwtModal
        open={loginOpen}
        title="Login User"
        confirmLabel="Login"
        tokenPlaceholder="JWT Token (optional)"
        tokenRequired={false}
        onClose={() => setLoginOpen(false)}
        onSubmit={handleLogin}
        externalIdTestId="login_user_id_input"
        tokenTestId="login_user_jwt_input"
        confirmTestId="singleinput_confirm_button"
      />
      <UserJwtModal
        open={updateJwtOpen}
        title="Update User JWT"
        confirmLabel="Update"
        tokenPlaceholder="JWT Token"
        tokenRequired
        initialExternalId={externalUserId}
        onClose={() => setUpdateJwtOpen(false)}
        onSubmit={handleUpdateJwt}
        externalIdTestId="update_jwt_external_id_input"
        tokenTestId="update_jwt_token_input"
        confirmTestId="update_jwt_confirm_button"
      />
    </SectionCard>
  );
};

export default UserSection;
