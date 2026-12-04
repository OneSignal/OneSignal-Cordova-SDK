import { beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { mockCordova, mockExec } from '../mocks/cordova';
import * as helpers from './helpers';
import InAppMessages from './InAppMessagesNamespace';
import type {
  InAppMessageClickEvent,
  InAppMessageDidDismissEvent,
  InAppMessageDidDisplayEvent,
  InAppMessageWillDisplayEvent,
} from './types/InAppMessage';

describe('InAppMessages', () => {
  let inAppMessages: InAppMessages;

  beforeEach(() => {
    inAppMessages = new InAppMessages();
    mockCordova();
  });

  test('should instantiate InAppMessages class', () => {
    expect(inAppMessages).toBeInstanceOf(InAppMessages);
  });

  describe('addEventListener', () => {
    const messageData = {
      click: {
        message: { messageId: 'test' },
        result: { closingMessage: true, actionId: 'test' },
      } satisfies InAppMessageClickEvent,
      willDisplay: {
        message: { messageId: 'test' },
      } satisfies InAppMessageWillDisplayEvent,
      didDisplay: {
        message: { messageId: 'test' },
      } satisfies InAppMessageDidDisplayEvent,
      willDismiss: {
        message: { messageId: 'test' },
      } satisfies InAppMessageDidDismissEvent,
      didDismiss: {
        message: { messageId: 'test' },
      } satisfies InAppMessageDidDismissEvent,
    };

    test.each([
      ['click', 'setInAppMessageClickHandler', messageData.click],
      ['willDisplay', 'setOnWillDisplayInAppMessageHandler', messageData.willDisplay],
      ['didDisplay', 'setOnDidDisplayInAppMessageHandler', messageData.didDisplay],
      ['willDismiss', 'setOnWillDismissInAppMessageHandler', messageData.willDismiss],
      ['didDismiss', 'setOnDidDismissInAppMessageHandler', messageData.didDismiss],
    ] as const)('should call cordova.exec for %s event', (eventType, methodName, data) => {
      const mockListener = vi.fn();
      inAppMessages.addEventListener(eventType, mockListener);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        methodName,
        [],
      );

      // call to process listener
      mockExec.mock.calls[0][0](data);

      expect(mockListener).toHaveBeenCalledWith(data);
    });

    describe.each([
      ['click', 'setInAppMessageClickHandler', messageData.click],
      ['willDisplay', 'setOnWillDisplayInAppMessageHandler', messageData.willDisplay],
      ['didDisplay', 'setOnDidDisplayInAppMessageHandler', messageData.didDisplay],
      ['willDismiss', 'setOnWillDismissInAppMessageHandler', messageData.willDismiss],
      ['didDismiss', 'setOnDidDismissInAppMessageHandler', messageData.didDismiss],
    ] as const)('%s dispatch', (eventType, methodName, data) => {
      const fire = () => {
        const callback = mockExec.mock.calls.find((call) => call[3] === methodName)?.[0];
        callback(data);
      };

      test('should not skip the next listener when a listener removes itself', () => {
        const selfRemoving = vi.fn((): void => {
          inAppMessages.removeEventListener(eventType, selfRemoving);
        });
        const next = vi.fn();
        inAppMessages.addEventListener(eventType, selfRemoving);
        inAppMessages.addEventListener(eventType, next);

        fire();
        expect(selfRemoving).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledTimes(1);

        fire();
        expect(selfRemoving).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledTimes(2);
      });

      test('should call the remaining listeners when a listener throws', () => {
        const error = new Error('listener failed');
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const next = vi.fn();
        inAppMessages.addEventListener(eventType, () => {
          throw error;
        });
        inAppMessages.addEventListener(eventType, next);

        fire();
        expect(next).toHaveBeenCalledWith(data);
        expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] Error in event listener:', error);
        consoleSpy.mockRestore();
      });
    });

    test('should not add listener for unknown event type', () => {
      const mockListener = vi.fn();
      // @ts-expect-error - we want to test the addition of an unknown event type
      inAppMessages.addEventListener('unknown', mockListener);

      expect(window.cordova.exec).not.toHaveBeenCalled();
    });

    test('should only register native handler once for multiple listeners of same event type', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      const handler3 = vi.fn();

      // Add first listener - should register native handler
      inAppMessages.addEventListener('click', handler1);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Add second listener - should NOT register native handler again
      inAppMessages.addEventListener('click', handler2);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Add third listener - should still be only one registration
      inAppMessages.addEventListener('click', handler3);
      expect(window.cordova.exec).toHaveBeenCalledTimes(1);

      // Trigger the event with click data
      const clickData = {
        message: { messageId: 'test' },
        result: { closingMessage: true, actionId: 'test' },
      };
      mockExec.mock.calls[0][0](clickData);

      // All handlers should execute exactly once
      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler1).toHaveBeenCalledWith(clickData);
      expect(handler2).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledWith(clickData);
      expect(handler3).toHaveBeenCalledTimes(1);
      expect(handler3).toHaveBeenCalledWith(clickData);
    });

    test('should only register native handler once for willDisplay event', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      inAppMessages.addEventListener('willDisplay', handler1);
      inAppMessages.addEventListener('willDisplay', handler2);

      expect(window.cordova.exec).toHaveBeenCalledTimes(1);
    });

    test('should only register native handler once for didDisplay event', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      inAppMessages.addEventListener('didDisplay', handler1);
      inAppMessages.addEventListener('didDisplay', handler2);

      expect(window.cordova.exec).toHaveBeenCalledTimes(1);
    });

    test('should only register native handler once for willDismiss event', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      inAppMessages.addEventListener('willDismiss', handler1);
      inAppMessages.addEventListener('willDismiss', handler2);

      expect(window.cordova.exec).toHaveBeenCalledTimes(1);
    });

    test('should only register native handler once for didDismiss event', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      inAppMessages.addEventListener('didDismiss', handler1);
      inAppMessages.addEventListener('didDismiss', handler2);

      expect(window.cordova.exec).toHaveBeenCalledTimes(1);
    });
  });

  describe('removeEventListener', () => {
    test.each([
      ['click'],
      ['willDisplay'],
      ['didDisplay'],
      ['willDismiss'],
      ['didDismiss'],
    ] as const)('should remove %s event listener', (eventType) => {
      const mockListener = vi.fn();
      inAppMessages.addEventListener(eventType, mockListener);
      inAppMessages.removeEventListener(eventType, mockListener);

      // No cordova.exec call for removeEventListener, just internal array manipulation
      expect(window.cordova.exec).toHaveBeenCalledTimes(1); // Only the addEventListener call

      mockExec.mock.calls[0][0]('some-data');
      expect(mockListener).not.toHaveBeenCalled();
    });

    test('should not remove listener for unknown event type', () => {
      vi.spyOn(helpers, 'removeListener').mockImplementation(() => {});
      const mockListener = vi.fn();

      // @ts-expect-error - we want to test the removal of an unknown event type
      inAppMessages.removeEventListener('unknown', mockListener);
      expect(helpers.removeListener).not.toHaveBeenCalled();
    });
  });

  describe('addTrigger', () => {
    test('should call cordova.exec for addTrigger', () => {
      inAppMessages.addTrigger('key', 'value');

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addTriggers',
        [{ key: 'value' }],
      );
    });

    test('should not add a trigger with an empty key', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      inAppMessages.addTrigger('', 'value');

      expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] addTriggers: key is required');
      expect(window.cordova.exec).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    test.each([null, undefined])('should not add a trigger with a %s value', (value) => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      inAppMessages.addTrigger('key', value as unknown as string);

      expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] addTriggers: value is required');
      expect(window.cordova.exec).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    test('should allow an empty value', () => {
      inAppMessages.addTrigger('key', '');

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addTriggers',
        [{ key: '' }],
      );
    });
  });

  describe('addTriggers', () => {
    test('should call cordova.exec for addTriggers with string values', () => {
      const triggers = { key1: 'value1', key2: 'value2' };
      inAppMessages.addTriggers(triggers);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addTriggers',
        [triggers],
      );
    });

    test('should convert non-string values to JSON strings', () => {
      const triggers = { key1: 'value1', key2: 123, key3: true };

      // @ts-expect-error - we want to test the conversion of non-string values to JSON strings
      inAppMessages.addTriggers(triggers);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'addTriggers',
        [{ key1: 'value1', key2: '123', key3: 'true' }],
      );
    });

    test('should not add triggers with an empty key', () => {
      inAppMessages.addTriggers({ '': 'value' });

      expect(window.cordova.exec).not.toHaveBeenCalled();
    });
  });

  describe('removeTrigger', () => {
    test('should call cordova.exec for removeTrigger', () => {
      inAppMessages.removeTrigger('key');

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeTriggers',
        [['key']],
      );
    });

    test('should not remove a trigger with an empty key', () => {
      inAppMessages.removeTrigger('');

      expect(window.cordova.exec).not.toHaveBeenCalled();
    });
  });

  describe('removeTriggers', () => {
    test('should call cordova.exec for removeTriggers with valid array', () => {
      const keys = ['key1', 'key2'];
      inAppMessages.removeTriggers(keys);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'removeTriggers',
        [keys],
      );
    });

    test('should not remove triggers with an empty key', () => {
      inAppMessages.removeTriggers(['']);

      expect(window.cordova.exec).not.toHaveBeenCalled();
    });

    test('should handle non-array input gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      inAppMessages.removeTriggers('not-an-array' as any);

      expect(consoleSpy).toHaveBeenCalledWith(
        '[OneSignal] removeTriggers: keys must be an array of strings',
      );
      expect(window.cordova.exec).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('clearTriggers', () => {
    test('should call cordova.exec for clearTriggers', () => {
      inAppMessages.clearTriggers();

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'clearTriggers',
      );
    });
  });

  describe('setPaused', () => {
    test.each([[true], [false]])('should call cordova.exec for setPaused with %s', (pauseValue) => {
      inAppMessages.setPaused(pauseValue);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'setPaused',
        [pauseValue],
      );
    });

    test.each([null, undefined, 'true', 1, {}, []])(
      'should not call cordova.exec for setPaused with %s',
      (pauseValue) => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        inAppMessages.setPaused(pauseValue as unknown as boolean);

        expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] setPaused: pause must be a boolean');
        expect(window.cordova.exec).not.toHaveBeenCalled();

        consoleSpy.mockRestore();
      },
    );
  });

  describe('getPaused', () => {
    test('should return a Promise and call cordova.exec for getPaused', async () => {
      const promise = inAppMessages.getPaused();
      expect(promise).toBeInstanceOf(Promise);

      expect(window.cordova.exec).toHaveBeenCalledWith(
        expect.any(Function),
        expect.any(Function),
        'OneSignalPush',
        'isPaused',
        [],
      );
    });

    test('should resolve Promise when cordova.exec succeeds', async () => {
      mockExec.mockImplementation((resolve) => {
        resolve(true);
      });

      const result = await inAppMessages.getPaused();
      expect(result).toBe(true);
    });

    test('should reject Promise when cordova.exec fails', async () => {
      const mockError = new Error('Test error');
      mockExec.mockImplementation((resolve, reject) => {
        reject(mockError);
      });

      await expect(inAppMessages.getPaused()).rejects.toThrow('Test error');
    });
  });
});
