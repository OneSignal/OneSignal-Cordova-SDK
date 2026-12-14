import { beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { mockCordova, mockExec } from '../mocks/cordova';
import PushSubscription from './PushSubscriptionNamespace';
import User, { type UserChangedState, type UserJwtInvalidatedEvent } from './UserNamespace';

const USER_CHANGED_STATE: UserChangedState = {
  current: { onesignalId: 'test-onesignal-id', externalId: 'test-external-id' },
};

const JWT_INVALIDATED_EVENT: UserJwtInvalidatedEvent = { externalId: 'test-external-id' };

const LABEL = 'user_id';
const EMAIL = 'test@example.com';
const SMS_NUMBER = '+1234567890';
const ONESIGNAL_ID = 'test-onesignal-id';
const EXTERNAL_ID = 'test-external-id';

describe('User', () => {
  let user: User;

  beforeEach(() => {
    user = new User();
    mockCordova();
  });

  test('should instantiate User class', () => {
    expect(user).toBeInstanceOf(User);
  });

  test('should have pushSubscription property', () => {
    expect(user.pushSubscription).toBeInstanceOf(PushSubscription);
  });

  describe('setLanguage', () => {
    test('should call cordova.exec with correct parameters', () => {
      const language = 'en';

      user.setLanguage(language);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'setLanguage',
        [language],
      );
    });
  });

  describe('addAlias', () => {
    test('should call cordova.exec with correct parameters', () => {
      const id = '12345';

      user.addAlias(LABEL, id);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addAliases',
        [{ [LABEL]: id }],
      );
    });
  });

  describe('addAliases', () => {
    test('should call cordova.exec with correct parameters', () => {
      const aliases = { [LABEL]: '12345', custom_id: 'abc-123' };

      user.addAliases(aliases);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addAliases',
        [aliases],
      );
    });

    test('should handle empty aliases object', () => {
      const aliases = {};

      user.addAliases(aliases);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addAliases',
        [aliases],
      );
    });
  });

  describe('removeAlias', () => {
    test('should call cordova.exec with correct parameters', () => {
      user.removeAlias(LABEL);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeAliases',
        [LABEL],
      );
    });
  });

  describe('removeAliases', () => {
    test('should call cordova.exec with correct parameters', () => {
      const labels = [LABEL, 'custom_id', 'external_id'];

      user.removeAliases(labels);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeAliases',
        labels,
      );
    });

    test('should handle empty array', () => {
      const labels: string[] = [];

      user.removeAliases(labels);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeAliases',
        labels,
      );
    });
  });

  describe('addEmail', () => {
    test('should call cordova.exec with correct parameters', () => {
      user.addEmail(EMAIL);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addEmail',
        [EMAIL],
      );
    });
  });

  describe('removeEmail', () => {
    test('should call cordova.exec with correct parameters', () => {
      user.removeEmail(EMAIL);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeEmail',
        [EMAIL],
      );
    });
  });

  describe('addSms', () => {
    test('should call cordova.exec with correct parameters', () => {
      user.addSms(SMS_NUMBER);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addSms',
        [SMS_NUMBER],
      );
    });
  });

  describe('removeSms', () => {
    test('should call cordova.exec with correct parameters', () => {
      user.removeSms(SMS_NUMBER);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeSms',
        [SMS_NUMBER],
      );
    });
  });

  describe('addTag', () => {
    test('should call cordova.exec with correct parameters', () => {
      const key = 'level';
      const value = 'premium';

      user.addTag(key, value);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addTags',
        [{ [key]: value }],
      );
    });

    test('should not add a tag with an empty key', () => {
      user.addTag('', 'premium');

      expect(window.cordova.exec).not.toHaveBeenCalled();
    });
  });

  describe('addTags', () => {
    test('should call cordova.exec with correct parameters', () => {
      const tags = { level: 'premium', status: 'active' };

      user.addTags(tags);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addTags',
        [tags],
      );
    });

    test('should convert non-string values to JSON strings', () => {
      const tags = { count: 42, active: true, data: { nested: 'value' } };

      user.addTags(tags);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addTags',
        [{ count: '42', active: 'true', data: '{"nested":"value"}' }],
      );
    });
  });

  describe('removeTag', () => {
    test('should call cordova.exec with correct parameters', () => {
      const key = 'level';

      user.removeTag(key);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeTags',
        [key],
      );
    });
  });

  describe('removeTags', () => {
    test('should call cordova.exec with correct parameters', () => {
      const keys = ['level', 'status', 'premium'];

      user.removeTags(keys);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeTags',
        keys,
      );
    });

    test('should handle empty array', () => {
      const keys: string[] = [];

      user.removeTags(keys);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeTags',
        keys,
      );
    });
  });

  describe('getTags', () => {
    test('should return a Promise and call cordova.exec', () => {
      const promise = user.getTags();

      expect(promise).toBeInstanceOf(Promise);
      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'getTags',
        [],
      );
    });

    test('should resolve with tags object when cordova.exec succeeds', async () => {
      const testTags = { level: 'premium', status: 'active', count: '5' };

      mockExec.mockImplementation((resolve) => {
        resolve(testTags);
      });

      const result = await user.getTags();

      expect(result).toEqual(testTags);
    });

    test('should reject Promise when cordova.exec fails', async () => {
      mockExec.mockImplementation((resolve, reject) => {
        reject(new Error('Failed to get tags'));
      });

      const promise = user.getTags();
      await expect(promise).rejects.toThrow('Failed to get tags');
    });
  });

  describe('addEventListener', () => {
    test('should add listener to observer list and call cordova.exec', () => {
      const mockListener = vi.fn();

      user.addEventListener('change', mockListener);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addUserStateObserver',
        [],
      );
    });

    test('should call all listeners when user state changes', () => {
      const mockListener1 = vi.fn();
      const mockListener2 = vi.fn();
      const mockListener3 = vi.fn();

      user.addEventListener('change', mockListener1);
      user.addEventListener('change', mockListener2);
      user.addEventListener('change', mockListener3);

      mockExec.mock.calls[0][0](USER_CHANGED_STATE);

      expect(mockListener1).toHaveBeenCalledWith(USER_CHANGED_STATE);
      expect(mockListener2).toHaveBeenCalledWith(USER_CHANGED_STATE);
      expect(mockListener3).toHaveBeenCalledWith(USER_CHANGED_STATE);
    });

    test('should only register native handler once for multiple listeners', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      const handler3 = vi.fn();

      // Add first listener - should register native handler
      user.addEventListener('change', handler1);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Add second listener - should NOT register native handler again
      user.addEventListener('change', handler2);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Add third listener - should still be only one registration
      user.addEventListener('change', handler3);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Trigger the event
      mockExec.mock.calls[0][0](USER_CHANGED_STATE);

      // All handlers should execute exactly once
      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler1).toHaveBeenCalledWith(USER_CHANGED_STATE);
      expect(handler2).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledWith(USER_CHANGED_STATE);
      expect(handler3).toHaveBeenCalledTimes(1);
      expect(handler3).toHaveBeenCalledWith(USER_CHANGED_STATE);
    });
    test('should not skip the next listener when a listener removes itself', () => {
      const selfRemoving = vi.fn((): void => {
        user.removeEventListener('change', selfRemoving);
      });
      const next = vi.fn();
      user.addEventListener('change', selfRemoving);
      user.addEventListener('change', next);

      mockExec.mock.calls[0][0](USER_CHANGED_STATE);
      expect(selfRemoving).toHaveBeenCalledTimes(1);
      expect(next).toHaveBeenCalledTimes(1);

      mockExec.mock.calls[0][0](USER_CHANGED_STATE);
      expect(selfRemoving).toHaveBeenCalledTimes(1);
      expect(next).toHaveBeenCalledTimes(2);
    });

    test('should call the remaining listeners when a listener throws', () => {
      const error = new Error('listener failed');
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const next = vi.fn();
      user.addEventListener('change', () => {
        throw error;
      });
      user.addEventListener('change', next);

      mockExec.mock.calls[0][0](USER_CHANGED_STATE);
      expect(next).toHaveBeenCalledWith(USER_CHANGED_STATE);
      expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] Error in event listener:', error);
      consoleSpy.mockRestore();
    });
  });

  describe('removeEventListener', () => {
    test('should remove listener from observer list', () => {
      const mockListener = vi.fn();

      user.addEventListener('change', mockListener);
      user.removeEventListener('change', mockListener);

      mockExec.mock.calls[0][0](USER_CHANGED_STATE);
      expect(mockListener).not.toHaveBeenCalled();
    });

    test('should only remove the specified listener', () => {
      const mockListener1 = vi.fn();
      const mockListener2 = vi.fn();

      user.addEventListener('change', mockListener1);
      user.addEventListener('change', mockListener2);
      user.removeEventListener('change', mockListener1);

      mockExec.mock.calls[0][0](USER_CHANGED_STATE);
      expect(mockListener1).not.toHaveBeenCalled();
      expect(mockListener2).toHaveBeenCalledWith(USER_CHANGED_STATE);
    });
  });

  describe('userJwtInvalidated', () => {
    test('should register the native listener once and deliver to every listener', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();

      user.addEventListener('userJwtInvalidated', listener1);
      user.addEventListener('userJwtInvalidated', listener2);

      expect(window.cordova.exec).toHaveBeenCalledTimes(1);
      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addUserJwtInvalidatedListener',
        [],
      );

      mockExec.mock.calls[0][0](JWT_INVALIDATED_EVENT);
      expect(listener1).toHaveBeenCalledWith(JWT_INVALIDATED_EVENT);
      expect(listener2).toHaveBeenCalledWith(JWT_INVALIDATED_EVENT);
    });

    test('should keep its own native channel separate from change', () => {
      const changeListener = vi.fn();
      const jwtListener = vi.fn();

      user.addEventListener('change', changeListener);
      user.addEventListener('userJwtInvalidated', jwtListener);

      expect(window.cordova.exec).toHaveBeenCalledTimes(2);
      mockExec.mock.calls[1][0](JWT_INVALIDATED_EVENT);
      expect(jwtListener).toHaveBeenCalledWith(JWT_INVALIDATED_EVENT);
      expect(changeListener).not.toHaveBeenCalled();
    });

    test('should stop delivering to a removed listener', () => {
      const removed = vi.fn();
      const kept = vi.fn();

      user.addEventListener('userJwtInvalidated', removed);
      user.addEventListener('userJwtInvalidated', kept);
      user.removeEventListener('userJwtInvalidated', removed);

      mockExec.mock.calls[0][0](JWT_INVALIDATED_EVENT);
      expect(removed).not.toHaveBeenCalled();
      expect(kept).toHaveBeenCalledWith(JWT_INVALIDATED_EVENT);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);
    });

    test('should release the native listener when the last listener is removed', () => {
      const listener = vi.fn();

      user.addEventListener('userJwtInvalidated', listener);
      user.removeEventListener('userJwtInvalidated', listener);

      expect(window.cordova.exec).toHaveBeenCalledTimes(2);
      expect(window.cordova.exec).toHaveBeenLastCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeUserJwtInvalidatedListener',
        [],
      );
    });

    test('should register again on the next add after release', () => {
      const listener = vi.fn();

      user.addEventListener('userJwtInvalidated', listener);
      user.removeEventListener('userJwtInvalidated', listener);
      user.addEventListener('userJwtInvalidated', listener);

      expect(window.cordova.exec).toHaveBeenCalledTimes(3);
      expect(mockExec.mock.calls[2][3]).toBe('addUserJwtInvalidatedListener');
      mockExec.mock.calls[2][0](JWT_INVALIDATED_EVENT);
      expect(listener).toHaveBeenCalledTimes(1);
    });

    test('should not release when removing a listener that was never added', () => {
      user.removeEventListener('userJwtInvalidated', vi.fn());

      expect(window.cordova.exec).not.toHaveBeenCalled();
    });

    test('should retry registration on the next add after a native failure', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      user.addEventListener('userJwtInvalidated', vi.fn());
      mockExec.mock.calls[0][1]('failed');
      user.addEventListener('userJwtInvalidated', vi.fn());

      expect(consoleError).toHaveBeenCalled();
      expect(window.cordova.exec).toHaveBeenCalledTimes(2);
      expect(mockExec.mock.calls[1][3]).toBe('addUserJwtInvalidatedListener');
      consoleError.mockRestore();
    });
  });

  describe('getOnesignalId', () => {
    test('should return a Promise and call cordova.exec', () => {
      const promise = user.getOnesignalId();

      expect(promise).toBeInstanceOf(Promise);
      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'getOnesignalId',
        [],
      );
    });

    test('should resolve with onesignal id when cordova.exec succeeds', async () => {
      mockExec.mockImplementation((resolve) => {
        resolve(ONESIGNAL_ID);
      });

      const result = await user.getOnesignalId();

      expect(result).toBe(ONESIGNAL_ID);
    });

    test('should reject Promise when cordova.exec fails', async () => {
      mockExec.mockImplementation((resolve, reject) => {
        reject(new Error('Failed to get onesignal id'));
      });

      const promise = user.getOnesignalId();
      await expect(promise).rejects.toThrow('Failed to get onesignal id');
    });
  });

  describe('getExternalId', () => {
    test('should return a Promise and call cordova.exec', () => {
      const promise = user.getExternalId();

      expect(promise).toBeInstanceOf(Promise);
      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'getExternalId',
        [],
      );
    });

    test('should resolve with external id when cordova.exec succeeds', async () => {
      mockExec.mockImplementation((resolve) => {
        resolve(EXTERNAL_ID);
      });

      const result = await user.getExternalId();

      expect(result).toBe(EXTERNAL_ID);
    });

    test('should reject Promise when cordova.exec fails', async () => {
      mockExec.mockImplementation((resolve, reject) => {
        reject(new Error('Failed to get external id'));
      });

      const promise = user.getExternalId();
      await expect(promise).rejects.toThrow('Failed to get external id');
    });
  });

  describe('trackEvent', () => {
    test('should call cordova.exec with only event name', () => {
      const eventName = 'purchase';

      user.trackEvent(eventName);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'trackEvent',
        [eventName],
      );
    });

    test('should call cordova.exec with event name and properties', () => {
      const eventName = 'purchase';
      const properties = { amount: 99.99, currency: 'USD' };

      user.trackEvent(eventName, properties);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'trackEvent',
        [eventName, properties],
      );
    });

    test('should not call cordova.exec when properties are not serializable', () => {
      const eventName = 'purchase';
      const circularObj: Record<string, unknown> = { name: 'test' };
      circularObj.self = circularObj;
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      user.trackEvent(eventName, circularObj);

      expect(consoleSpy).toHaveBeenCalledWith(
        '[OneSignal] trackEvent: properties must be a JSON-serializable object',
      );
      expect(window.cordova.exec).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    test('should not call cordova.exec when properties is an array', () => {
      const eventName = 'purchase';
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      user.trackEvent(eventName, ['item1', 'item2'] as unknown as object);

      expect(consoleSpy).toHaveBeenCalledWith(
        '[OneSignal] trackEvent: properties must be a JSON-serializable object',
      );
      expect(window.cordova.exec).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('empty inputs', () => {
    test('does not call native for missing strings', () => {
      user.addAlias('', 'id');
      user.addAlias('label', '');
      user.addAliases({ '': 'id' });
      user.addAliases({ label: '' });
      user.removeAlias('');
      user.removeAliases(['']);
      user.addEmail('');
      user.removeEmail('');
      user.addSms('');
      user.removeSms('');
      user.addTag('', 'value');
      user.addTag('key', null as unknown as string);
      user.addTags({ '': 'value' });
      user.addTags(null as unknown as object);
      user.removeTag('');
      user.removeTags(['']);
      user.trackEvent('');

      expect(window.cordova.exec).not.toHaveBeenCalled();
    });

    test('does not call native for non-object maps', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      user.addTags('abc' as unknown as object);
      user.addTags(['a'] as unknown as object);
      user.addAliases(['x'] as unknown as object);

      expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] addTags: argument must be an object');
      expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] addAliases: argument must be an object');
      expect(window.cordova.exec).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    test('does not call native for non-array removals', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      user.removeAliases(null as unknown as string[]);
      user.removeTags('key' as unknown as string[]);

      expect(consoleSpy).toHaveBeenCalledWith(
        '[OneSignal] removeAliases: labels must be an array of strings',
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        '[OneSignal] removeTags: keys must be an array of strings',
      );
      expect(window.cordova.exec).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    test('allows an empty tag value', () => {
      user.addTags({ level: '' });

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addTags',
        [{ level: '' }],
      );
    });

    test('forwards an empty language so native can reset', () => {
      user.setLanguage('');

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'setLanguage',
        [''],
      );
    });

    test('does not set a null language', () => {
      user.setLanguage(null as unknown as string);

      expect(window.cordova.exec).not.toHaveBeenCalled();
    });
  });
});
