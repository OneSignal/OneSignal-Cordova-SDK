import { SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { IonApp, setupIonicReact } from '@ionic/react';
import { useState } from 'react';

import { ToastProvider } from './components/ToastProvider';
import HomeScreen from './pages/HomeScreen';
import Secondary from './pages/Secondary';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';
/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
/* Optional CSS utils that can be commented out */
import '@ionic/react/css/display.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
/* Ionic Dark Mode */
import '@ionic/react/css/palettes/dark.system.css';
/* Theme variables */
import './theme/variables.css';

SystemBars.setStyle({ style: SystemBarsStyle.Dark, bar: SystemBarType.StatusBar }).catch(() => {});

setupIonicReact();

const App: React.FC = () => {
  // Opening the secondary screen unmounts HomeScreen, and useOneSignal with it.
  const [showSecondary, setShowSecondary] = useState(false);

  return (
    <IonApp>
      <ToastProvider>
        {showSecondary ? (
          <Secondary onBack={() => setShowSecondary(false)} />
        ) : (
          <HomeScreen onNextScreen={() => setShowSecondary(true)} />
        )}
      </ToastProvider>
    </IonApp>
  );
};

export default App;
