import { beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { PREV_SUB_ID, PREV_SUB_TOKEN, SUB_ID, SUB_TOKEN } from '../mocks/constants';
import { mockCordova, mockExec } from '../mocks/cordova';
import PushSubscription, { type PushSubscriptionChangedState } from './PushSubscriptionNamespace';

const SUB_CHANGED_STATE: PushSubscriptionChangedState = {
  current: { id: SUB_ID, token: SUB_TOKEN, optedIn: true },
  previous: { id: PREV_SUB_ID, token: PREV_SUB_TOKEN, optedIn: false },
};

describe('PushSubscription', () => {
  let pushSubscription: PushSubscription;

  beforeEach(() => {
    pushSubscription = new PushSubscription();
    mockCordova();
  });

  test('should instantiate PushSubscription class', () => {
    expect(pushSubscription).toBeInstanceOf(PushSubscription);
  });

  describe('getId', () => {
    test('should return a Promise and call cordova.exec', () => {
      mockExec.mockImplementation((resolve) => {
        resolve('test-id-123');
      });

      const promise = pushSubscription.getId();

      expect(promise).toBeInstanceOf(Promise);
      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'getPushSubscriptionId',
      );
    });

    test('should resolve with push subscription ID when cordova.exec succeeds', async () => {
      const testId = 'test-subscription-id-456';

      mockExec.mockImplementation((resolve) => {
        resolve(testId);
      });

      const result = await pushSubscription.getId();

      expect(result).toBe(testId);
    });

    test('should reject Promise when cordova.exec fails', async () => {
      const mockError = new Error('Failed to get subscription ID');

      mockExec.mockImplementation((resolve, reject) => {
        reject(mockError);
      });

      await expect(pushSubscription.getId()).rejects.toThrow(mockError.message);
    });
  });

  test.each([
    ['getIdAsync', 'getPushSubscriptionId', SUB_ID],
    ['getTokenAsync', 'getPushSubscriptionToken', SUB_TOKEN],
    ['getOptedInAsync', 'getPushSubscriptionOptedIn', true],
  ] as const)('deprecated %s delegates to %s', async (method, action, value) => {
    mockExec.mockImplementation((resolve) => resolve(value));

    await expect(pushSubscription[method]()).resolves.toBe(value);
    expect(window.cordova.exec).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      'OneSignalPush',
      action,
    );
  });

  describe('getToken', () => {
    test('should return a Promise and call cordova.exec', () => {
      mockExec.mockImplementation((resolve) => {
        resolve('test-token-abc');
      });

      const promise = pushSubscription.getToken();

      expect(promise).toBeInstanceOf(Promise);
      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'getPushSubscriptionToken',
      );
    });

    test('should resolve with push token when cordova.exec succeeds', async () => {
      const testToken = 'test-push-token-xyz';

      mockExec.mockImplementation((resolve) => {
        resolve(testToken);
      });

      const result = await pushSubscription.getToken();

      expect(result).toBe(testToken);
    });

    test('should reject Promise when cordova.exec fails', async () => {
      const mockError = new Error('Failed to get push token');

      mockExec.mockImplementation((resolve, reject) => {
        reject(mockError);
      });

      await expect(pushSubscription.getToken()).rejects.toThrow(mockError.message);
    });
  });

  describe('getOptedIn', () => {
    test('should return a Promise and call cordova.exec', () => {
      mockExec.mockImplementation((resolve) => {
        resolve(true);
      });

      const promise = pushSubscription.getOptedIn();

      expect(promise).toBeInstanceOf(Promise);
      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'getPushSubscriptionOptedIn',
      );
    });

    test('should resolve with true when user is opted in', async () => {
      mockExec.mockImplementation((resolve) => {
        resolve(true);
      });

      const result = await pushSubscription.getOptedIn();

      expect(result).toBe(true);
    });

    test('should reject Promise when cordova.exec fails', async () => {
      const mockError = new Error('Failed to get opted in status');

      mockExec.mockImplementation((resolve, reject) => {
        reject(mockError);
      });

      await expect(pushSubscription.getOptedIn()).rejects.toThrow(mockError.message);
    });
  });

  describe('addEventListener', () => {
    test('add listener should call cordova.exec', () => {
      const mockListener = vi.fn();

      pushSubscription.addEventListener('change', mockListener);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addPushSubscriptionObserver',
        [],
      );
    });

    test('should call listener when subscription state changes', () => {
      const mockListener = vi.fn();
      pushSubscription.addEventListener('change', mockListener);

      // should call all listeners
      const mockListener2 = vi.fn();
      pushSubscription.addEventListener('change', mockListener2);

      mockExec.mock.calls[0][0](SUB_CHANGED_STATE);
      expect(mockListener).toHaveBeenCalledWith(SUB_CHANGED_STATE);
      expect(mockListener2).toHaveBeenCalledWith(SUB_CHANGED_STATE);
    });

    test('should only register native handler once for multiple listeners', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      const handler3 = vi.fn();

      // Add first listener - should register native handler
      pushSubscription.addEventListener('change', handler1);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Add second listener - should NOT register native handler again
      pushSubscription.addEventListener('change', handler2);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Add third listener - should still be only one registration
      pushSubscription.addEventListener('change', handler3);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Trigger the event
      mockExec.mock.calls[0][0](SUB_CHANGED_STATE);

      // All handlers should execute exactly once
      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler1).toHaveBeenCalledWith(SUB_CHANGED_STATE);
      expect(handler2).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledWith(SUB_CHANGED_STATE);
      expect(handler3).toHaveBeenCalledTimes(1);
      expect(handler3).toHaveBeenCalledWith(SUB_CHANGED_STATE);
    });
    test('should not skip the next listener when a listener removes itself', () => {
      const selfRemoving = vi.fn((): void => {
        pushSubscription.removeEventListener('change', selfRemoving);
      });
      const next = vi.fn();
      pushSubscription.addEventListener('change', selfRemoving);
      pushSubscription.addEventListener('change', next);

      mockExec.mock.calls[0][0](SUB_CHANGED_STATE);
      expect(selfRemoving).toHaveBeenCalledTimes(1);
      expect(next).toHaveBeenCalledTimes(1);

      mockExec.mock.calls[0][0](SUB_CHANGED_STATE);
      expect(selfRemoving).toHaveBeenCalledTimes(1);
      expect(next).toHaveBeenCalledTimes(2);
    });

    test('should call the remaining listeners when a listener throws', () => {
      const error = new Error('listener failed');
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const next = vi.fn();
      pushSubscription.addEventListener('change', () => {
        throw error;
      });
      pushSubscription.addEventListener('change', next);

      mockExec.mock.calls[0][0](SUB_CHANGED_STATE);
      expect(next).toHaveBeenCalledWith(SUB_CHANGED_STATE);
      expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] Error in event listener:', error);
      consoleSpy.mockRestore();
    });
  });

  describe('removeEventListener', () => {
    test('should remove listener from observer list', () => {
      const mockListener = vi.fn();

      pushSubscription.addEventListener('change', mockListener);
      pushSubscription.removeEventListener('change', mockListener);

      mockExec.mock.calls[0][0](SUB_CHANGED_STATE);
      expect(mockListener).not.toHaveBeenCalled();
    });

    test('should only remove the specified listener', () => {
      const mockListener1 = vi.fn();
      const mockListener2 = vi.fn();

      pushSubscription.addEventListener('change', mockListener1);
      pushSubscription.addEventListener('change', mockListener2);
      pushSubscription.removeEventListener('change', mockListener1);
      mockExec.mock.calls[0][0](SUB_CHANGED_STATE);
      expect(mockListener1).not.toHaveBeenCalled();
      expect(mockListener2).toHaveBeenCalledWith(SUB_CHANGED_STATE);
    });
  });

  describe('optIn', () => {
    test('should call cordova.exec with correct parameters', () => {
      pushSubscription.optIn();

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'optInPushSubscription',
      );
    });
  });

  describe('optOut', () => {
    test('should call cordova.exec with correct parameters', () => {
      pushSubscription.optOut();

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'optOutPushSubscription',
      );
    });
  });
});
