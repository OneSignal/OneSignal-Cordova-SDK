import {
  invokeListeners,
  isObjectSerializable,
  noop,
  isMissing,
  hasMissingEntries,
  hasMissingItems,
  removeListener,
} from './helpers';
import PushSubscription from './PushSubscriptionNamespace';

// Represents the current user state
export interface UserState {
  onesignalId?: string;
  externalId?: string;
}

export interface UserChangedState {
  current: UserState;
}

export interface UserJwtInvalidatedEvent {
  externalId: string;
}

export type UserEventName = 'change' | 'userJwtInvalidated';

export type UserEventTypeMap = {
  change: UserChangedState;
  userJwtInvalidated: UserJwtInvalidatedEvent;
};

export default class User {
  // The push subscription associated to the current user.
  pushSubscription: PushSubscription = new PushSubscription();

  private _userStateObserverList: ((event: UserChangedState) => void)[] = [];
  private _hasRegisteredChangeListener = false;
  private _jwtInvalidatedListeners: ((event: UserJwtInvalidatedEvent) => void)[] = [];
  private _hasRegisteredJwtInvalidatedListener = false;

  /**
   * Explicitly set a 2-character language code for the user.
   * @param  {string} language
   * @returns void
   */
  setLanguage(language: string): void {
    // Empty string is the reset to the device language. Null is not.
    if (typeof language !== 'string') {
      console.error('[OneSignal] setLanguage: language is required');
      return;
    }
    window.cordova.exec(noop, noop, 'OneSignalPush', 'setLanguage', [language]);
  }

  /**
   * Aliases
   */

  /**
   * Set an alias for the current user. If this alias label already exists on this user, it will be overwritten with the new alias id.
   * @param  {string} label
   * @param  {string} id
   * @returns void
   */
  addAlias(label: string, id: string): void {
    this.addAliases({ [label]: id });
  }

  /**
   * Set aliases for the current user. If any alias already exists, it will be overwritten to the new values.
   * @param {object} aliases
   * @returns void
   */
  addAliases(aliases: object): void {
    if (hasMissingEntries(aliases as Record<string, unknown>, 'addAliases')) return;
    window.cordova.exec(noop, noop, 'OneSignalPush', 'addAliases', [aliases]);
  }

  /**
   * Remove an alias from the current user.
   * @param  {string} label
   * @returns void
   */
  removeAlias(label: string): void {
    this.removeAliases([label]);
  }

  /**
   * Remove aliases from the current user.
   * @param  {string[]} labels
   * @returns void
   */
  removeAliases(labels: string[]): void {
    if (hasMissingItems(labels, 'removeAliases', 'label')) return;
    window.cordova.exec(noop, noop, 'OneSignalPush', 'removeAliases', labels);
  }

  /**
   * Email
   */

  /**
   * Add a new email subscription to the current user.
   * @param  {string} email
   * @returns void
   */
  addEmail(email: string): void {
    if (isMissing(email, 'addEmail: email')) return;
    window.cordova.exec(noop, noop, 'OneSignalPush', 'addEmail', [email]);
  }

  /**
   * Remove an email subscription from the current user. Returns false if the specified email does not exist on the user within the SDK, and no request will be made.
   * @param {string} email
   * @returns void
   */
  removeEmail(email: string): void {
    if (isMissing(email, 'removeEmail: email')) return;
    window.cordova.exec(noop, noop, 'OneSignalPush', 'removeEmail', [email]);
  }

  /**
   * SMS
   */

  /**
   * Add a new SMS subscription to the current user.
   * @param  {string} smsNumber
   * @returns void
   */
  addSms(smsNumber: string): void {
    if (isMissing(smsNumber, 'addSms: smsNumber')) return;
    window.cordova.exec(noop, noop, 'OneSignalPush', 'addSms', [smsNumber]);
  }

  /**
   * Remove an SMS subscription from the current user. Returns false if the specified SMS number does not exist on the user within the SDK, and no request will be made.
   * @param {string} smsNumber
   * @returns void
   */
  removeSms(smsNumber: string): void {
    if (isMissing(smsNumber, 'removeSms: smsNumber')) return;
    window.cordova.exec(noop, noop, 'OneSignalPush', 'removeSms', [smsNumber]);
  }

  /**
   * Tags
   */

  /**
   * Add a tag for the current user. Tags are key:value string pairs used as building blocks for targeting specific users and/or personalizing messages. If the tag key already exists, it will be replaced with the value provided here.
   * @param  {string} key
   * @param  {string} value
   * @returns void
   */
  addTag(key: string, value: string): void {
    this.addTags({ [key]: value });
  }

  /**
   * Add multiple tags for the current user. Tags are key:value string pairs used as building blocks for targeting specific users and/or personalizing messages. If the tag key already exists, it will be replaced with the value provided here.
   * @param  {object} tags
   * @returns void
   */
  addTags(tags: object): void {
    const convertedTags = tags as { [key: string]: unknown };
    if (hasMissingEntries(convertedTags, 'addTags', true)) return;
    Object.keys(tags).forEach(function (key) {
      // forces values to be string types
      if (typeof convertedTags[key] !== 'string') {
        convertedTags[key] = JSON.stringify(convertedTags[key]);
      }
    });
    window.cordova.exec(noop, noop, 'OneSignalPush', 'addTags', [convertedTags]);
  }

  /**
   * Remove the data tag with the provided key from the current user.
   * @param  {string} key
   * @returns void
   */
  removeTag(key: string): void {
    this.removeTags([key]);
  }

  /**
   * Remove multiple tags with the provided keys from the current user.
   * @param  {string[]} keys
   * @returns void
   */
  removeTags(keys: string[]): void {
    if (hasMissingItems(keys, 'removeTags', 'key')) return;
    window.cordova.exec(noop, noop, 'OneSignalPush', 'removeTags', keys);
  }

  /** Returns the local tags for the current user.
   * @returns Promise<{ [key: string]: string }>
   */
  getTags(): Promise<{ [key: string]: string }> {
    return new Promise<{ [key: string]: string }>((resolve, reject) => {
      window.cordova.exec(resolve, reject, 'OneSignalPush', 'getTags', []);
    });
  }

  /**
   * Add a callback for a User event.
   * - `change`: the OneSignal User state changed.
   * - `userJwtInvalidated`: the SDK needs a JWT for `externalId`, because the current one was rejected or expired, or on iOS because a login gave none. Fetch a fresh one from your backend and pass it to `OneSignal.updateUserJwt`.
   *   Each `externalId` stays pending until a token is stored for it, and every new native
   *   subscription (the first add, after a reload, or after the last listener was removed)
   *   replays all pending ones, so handlers should tolerate the same `externalId` again.
   * Later subscribers share one native bridge subscription per event.
   */
  addEventListener<K extends UserEventName>(
    event: K,
    listener: (event: UserEventTypeMap[K]) => void,
  ): void {
    if (event === 'change') {
      this._userStateObserverList.push(listener as (event: UserChangedState) => void);
      if (!this._hasRegisteredChangeListener) {
        this._hasRegisteredChangeListener = true;
        const userCallBackProcessor = (state: UserChangedState) => {
          invokeListeners(this._userStateObserverList, state);
        };
        window.cordova.exec(
          userCallBackProcessor,
          noop,
          'OneSignalPush',
          'addUserStateObserver',
          [],
        );
      }
    } else if (event === 'userJwtInvalidated') {
      this._jwtInvalidatedListeners.push(listener as (event: UserJwtInvalidatedEvent) => void);
      if (!this._hasRegisteredJwtInvalidatedListener) {
        this._hasRegisteredJwtInvalidatedListener = true;
        const jwtInvalidatedProcessor = (payload: UserJwtInvalidatedEvent) => {
          invokeListeners(this._jwtInvalidatedListeners, payload);
        };
        // A failed registration lets a later add retry.
        const onRegisterError = (error: unknown) => {
          console.error(
            '[OneSignal] userJwtInvalidated: native listener registration failed',
            error,
          );
          this._hasRegisteredJwtInvalidatedListener = false;
        };
        window.cordova.exec(
          jwtInvalidatedProcessor,
          onRegisterError,
          'OneSignalPush',
          'addUserJwtInvalidatedListener',
          [],
        );
      }
    }
  }

  /**
   * Remove a User event listener that has been previously added.
   */
  removeEventListener<K extends UserEventName>(
    event: K,
    listener: (event: UserEventTypeMap[K]) => void,
  ): void {
    if (event === 'change') {
      removeListener(this._userStateObserverList, listener as (event: UserChangedState) => void);
    } else if (event === 'userJwtInvalidated') {
      removeListener(
        this._jwtInvalidatedListeners,
        listener as (event: UserJwtInvalidatedEvent) => void,
      );
      // Asks stay pending natively and the next add replays them. An event already posted to JS
      // reaches only the listeners present when it arrives.
      if (this._jwtInvalidatedListeners.length === 0 && this._hasRegisteredJwtInvalidatedListener) {
        this._hasRegisteredJwtInvalidatedListener = false;
        window.cordova.exec(noop, noop, 'OneSignalPush', 'removeUserJwtInvalidatedListener', []);
      }
    }
  }

  /**
   * Get the nullable OneSignal Id associated with the current user.
   * @returns {Promise<string | null>}
   */
  getOnesignalId(): Promise<string | null> {
    return new Promise<string | null>((resolve, reject) => {
      window.cordova.exec(resolve, reject, 'OneSignalPush', 'getOnesignalId', []);
    });
  }

  /**
   * Get the nullable External Id associated with the current user.
   * @returns {Promise<string | null>}
   */
  getExternalId(): Promise<string | null> {
    return new Promise<string | null>((resolve, reject) => {
      window.cordova.exec(resolve, reject, 'OneSignalPush', 'getExternalId', []);
    });
  }

  /**
   * Track a custom event with the provided name and optional properties.
   * @param  {string} name - The name of the custom event
   * @param  {object} [properties] - Optional properties to associate with the event
   * @returns void
   */
  trackEvent(name: string, properties?: object): void {
    if (isMissing(name, 'trackEvent: name')) return;
    if (properties !== undefined && !isObjectSerializable(properties)) {
      console.error('[OneSignal] trackEvent: properties must be a JSON-serializable object');
      return;
    }
    const args = properties ? [name, properties] : [name];
    window.cordova.exec(noop, noop, 'OneSignalPush', 'trackEvent', args);
  }
}
