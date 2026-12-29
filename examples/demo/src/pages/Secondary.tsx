import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';

import Icon from '../components/Icon';

import './Secondary.css';

interface Props {
  onBack: () => void;
}

const Secondary: React.FC<Props> = ({ onBack }) => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonButton className="back-button" aria-label="Back" onClick={onBack}>
            <Icon name="arrow-back" />
          </IonButton>
        </IonButtons>
        <IonTitle>Secondary Screen</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent>
      <div className="secondary-body">Secondary Screen</div>
    </IonContent>
  </IonPage>
);

export default Secondary;
