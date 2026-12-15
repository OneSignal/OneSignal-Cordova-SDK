import { beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { APP_ID } from '../mocks/constants';
import { mockCordova, mockExec } from '../mocks/cordova';
import { OneSignalPlugin } from './index';

describe('OneSignalPlugin', () => {
  let plugin: OneSignalPlugin;

  beforeEach(() => {
    plugin = new OneSignalPlugin();
    mockCordova();
  });

  test('should instantiate OneSignalPlugin', () => {
    expect(plugin).toBeInstanceOf(OneSignalPlugin);
  });

  test('should have all required namespaces', () => {
    expect(plugin.User).toBeDefined();
    expect(plugin.Debug).toBeDefined();
    expect(plugin.Session).toBeDefined();
    expect(plugin.Location).toBeDefined();
    expect(plugin.InAppMessages).toBeDefined();
    expect(plugin.Notifications).toBeDefined();
    expect(plugin.LiveActivities).toBeDefined();
  });

  test('should initialize with appId', () => {
    plugin.initialize(APP_ID);

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'init',
      [APP_ID],
    );
    const observerCallback = mockExec.mock.calls[0][0];
    observerCallback();

    // should call getPushSubscriptionId
    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'getPushSubscriptionId',
    );
  });

  test('should forward an empty appId to native', () => {
    plugin.initialize('');

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'init',
      [''],
    );
  });

  test('should forward a null appId to native', () => {
    plugin.initialize(null as unknown as string);

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'init',
      [null],
    );
  });

  test('should call cordova.exec for login', () => {
    const externalId = 'test-user-123';
    plugin.login(externalId);

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'login',
      [externalId],
    );
  });

  test('should forward an empty externalId to native', () => {
    plugin.login('');

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'login',
      [''],
    );
  });

  test('should forward a null externalId to native', () => {
    plugin.login(null as unknown as string);

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'login',
      [null],
    );
  });

  test('should pass the JWT to native login when provided', () => {
    plugin.login('test-user-123', 'test-jwt');

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'login',
      ['test-user-123', 'test-jwt'],
    );
  });

  test('should omit a JWT containing a NUL from native login', () => {
    plugin.login('test-user-123', 'a\u0000b');

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'login',
      ['test-user-123'],
    );
  });

  test('should omit an empty JWT from native login', () => {
    plugin.login('test-user-123', '');

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'login',
      ['test-user-123'],
    );
  });

  test('should call cordova.exec for updateUserJwt', () => {
    plugin.updateUserJwt('test-user-123', 'test-jwt');

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'updateUserJwt',
      ['test-user-123', 'test-jwt'],
    );
  });

  test('should forward blank updateUserJwt arguments to native', () => {
    plugin.updateUserJwt('', null as unknown as string);

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'updateUserJwt',
      ['', null],
    );
  });

  test.each(['login', 'updateUserJwt'] as const)('should log a native %s error', (api) => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    if (api === 'login') plugin.login('test-user-123', 'test-jwt');
    else plugin.updateUserJwt('test-user-123', 'test-jwt');
    const onError = vi.mocked(window.cordova.exec).mock.lastCall?.[1];
    onError?.('not initialized');

    expect(errorSpy).toHaveBeenCalledWith(`[OneSignal] ${api} failed`, 'not initialized');
    errorSpy.mockRestore();
  });

  test('should call cordova.exec for logout', () => {
    plugin.logout();

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'logout',
    );
  });

  test('should call cordova.exec for setConsentRequired', () => {
    plugin.setConsentRequired(true);

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'setPrivacyConsentRequired',
      [true],
    );
  });

  test('should call cordova.exec for setConsentGiven', () => {
    plugin.setConsentGiven(true);

    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      'setPrivacyConsentGiven',
      [true],
    );
  });

  test.each([null, undefined, 'true', 1, {}])(
    'should not call cordova.exec for consent setters with %s',
    (value) => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      plugin.setConsentRequired(value as unknown as boolean);
      plugin.setConsentGiven(value as unknown as boolean);

      expect(consoleSpy).toHaveBeenCalledWith(
        '[OneSignal] setConsentRequired: required must be a boolean',
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        '[OneSignal] setConsentGiven: granted must be a boolean',
      );
      expect(window.cordova.exec).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    },
  );
});
