import { invokeListeners, noop, removeListener } from './helpers';

// Represents the current user's push notification subscription state with OneSignal
export interface PushSubscriptionState {
  id?: string;
  token?: string;
  optedIn: boolean;
}

export interface PushSubscriptionChangedState {
  previous: PushSubscriptionState;
  current: PushSubscriptionState;
}

export default class PushSubscription {
  private _subscriptionObserverList: ((event: PushSubscriptionChangedState) => void)[] = [];
  private _hasRegisteredChangeListener = false;

  /**
   * The readonly push subscription ID.
   * @returns {Promise<string | null>}
   */
  getId(): Promise<string | null> {
    return new Promise<string | null>((resolve, reject) => {
      window.cordova.exec(resolve, reject, 'OneSignalPush', 'getPushSubscriptionId');
    });
  }

  /**
   * The readonly push token.
   * @returns {Promise<string | null>}
   */
  getToken(): Promise<string | null> {
    return new Promise<string | null>((resolve, reject) => {
      window.cordova.exec(resolve, reject, 'OneSignalPush', 'getPushSubscriptionToken');
    });
  }

  /**
   * Gets a boolean value indicating whether the current user is opted in to push notifications.
   * This returns true when the app has notifications permission and optOut() is NOT called.
   * Note: Does not take into account the existence of the subscription ID and push token.
   * This boolean may return true but push notifications may still not be received by the user.
   * @returns {Promise<boolean>}
   */
  getOptedIn(): Promise<boolean> {
    return new Promise<boolean>((resolve, reject) => {
      window.cordova.exec(resolve, reject, 'OneSignalPush', 'getPushSubscriptionOptedIn');
    });
  }

  /** @deprecated Use {@link getId} instead. */
  getIdAsync(): Promise<string | null> {
    return this.getId();
  }

  /** @deprecated Use {@link getToken} instead. */
  getTokenAsync(): Promise<string | null> {
    return this.getToken();
  }

  /** @deprecated Use {@link getOptedIn} instead. */
  getOptedInAsync(): Promise<boolean> {
    return this.getOptedIn();
  }

  /**
   * Add a callback that fires when the OneSignal push subscription state changes.
   * The native bridge subscription is registered once per namespace instance;
   * subsequent subscribers append to the local list to avoid orphaned handlers.
   */
  addEventListener(event: 'change', listener: (event: PushSubscriptionChangedState) => void) {
    this._subscriptionObserverList.push(listener as (event: PushSubscriptionChangedState) => void);
    if (!this._hasRegisteredChangeListener) {
      this._hasRegisteredChangeListener = true;
      const subscriptionCallBackProcessor = (state: PushSubscriptionChangedState) => {
        invokeListeners(this._subscriptionObserverList, state);
      };
      window.cordova.exec(
        subscriptionCallBackProcessor,
        noop,
        'OneSignalPush',
        'addPushSubscriptionObserver',
        [],
      );
    }
  }

  /**
   * Remove a push subscription observer that has been previously added.
   * @param  {(event: PushSubscriptionChangedState)=>void} listener
   * @returns void
   */
  removeEventListener(event: 'change', listener: (event: PushSubscriptionChangedState) => void) {
    removeListener(this._subscriptionObserverList, listener);
  }

  /**
   * Call this method to receive push notifications on the device or to resume receiving of push notifications after calling optOut. If needed, this method will prompt the user for push notifications permission.
   * @returns void
   */
  optIn(): void {
    window.cordova.exec(noop, noop, 'OneSignalPush', 'optInPushSubscription');
  }

  /**
   * If at any point you want the user to stop receiving push notifications on the current device (regardless of system-level permission status), you can call this method to opt out.
   * @returns void
   */
  optOut(): void {
    window.cordova.exec(noop, noop, 'OneSignalPush', 'optOutPushSubscription');
  }
}
