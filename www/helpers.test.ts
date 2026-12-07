import { describe, expect, test, vi } from 'vite-plus/test';

import {
  hasMissingEntries,
  hasMissingItems,
  invokeListeners,
  isMissing,
  removeListener,
} from './helpers';

describe('isMissing', () => {
  test('rejects null, empty, and non-strings', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(isMissing(null, 'login: externalId')).toBe(true);
    expect(isMissing(undefined, 'login: externalId')).toBe(true);
    expect(isMissing('', 'login: externalId')).toBe(true);
    expect(isMissing(1, 'login: externalId')).toBe(true);
    expect(isMissing('user', 'login: externalId')).toBe(false);
    expect(isMissing(' ', 'login: externalId')).toBe(false);

    error.mockRestore();
  });
});

describe('hasMissingEntries', () => {
  test('rejects a missing map, an empty key, and an empty value', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(hasMissingEntries(null, 'addAliases')).toBe(true);
    expect(hasMissingEntries(undefined, 'addAliases')).toBe(true);
    expect(hasMissingEntries('abc' as unknown as Record<string, unknown>, 'addTags')).toBe(true);
    expect(hasMissingEntries(['x'] as unknown as Record<string, unknown>, 'addAliases')).toBe(true);
    expect(hasMissingEntries({ '': 'id' }, 'addAliases')).toBe(true);
    expect(hasMissingEntries({ label: '' }, 'addAliases')).toBe(true);
    expect(hasMissingEntries({ label: 5 }, 'addAliases')).toBe(true);
    expect(hasMissingEntries({ label: 5 }, 'addTags', true)).toBe(false);
    expect(hasMissingEntries({ label: null }, 'addAliases', true)).toBe(true);
    expect(hasMissingEntries({ label: '' }, 'addTags', true)).toBe(false);
    expect(hasMissingEntries({ label: 'id' }, 'addAliases')).toBe(false);

    error.mockRestore();
  });
});

describe('hasMissingItems', () => {
  test('rejects a non-array and a missing item', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(hasMissingItems(null, 'removeTags', 'key')).toBe(true);
    expect(hasMissingItems('key', 'removeTags', 'key')).toBe(true);
    expect(error).toHaveBeenCalledWith('[OneSignal] removeTags: keys must be an array of strings');

    expect(hasMissingItems(['a', ''], 'removeTags', 'key')).toBe(true);
    expect(hasMissingItems(['a', 1], 'removeTags', 'key')).toBe(true);
    expect(error).toHaveBeenCalledWith('[OneSignal] removeTags: key is required');

    expect(hasMissingItems(['a', 'b'], 'removeTags', 'key')).toBe(false);
    expect(hasMissingItems([], 'removeTags', 'key')).toBe(false);

    error.mockRestore();
  });
});

describe('invokeListeners', () => {
  test('should call every listener with the event', () => {
    const a = vi.fn();
    const b = vi.fn();
    invokeListeners([a, b], 'event');
    expect(a).toHaveBeenCalledWith('event');
    expect(b).toHaveBeenCalledWith('event');
  });

  test('should not skip listeners when one removes itself from the array', () => {
    const listeners: ((event: string) => void)[] = [];
    const selfRemoving = vi.fn(() => removeListener(listeners, selfRemoving));
    const next = vi.fn();
    listeners.push(selfRemoving, next);

    invokeListeners(listeners, 'event');
    expect(next).toHaveBeenCalledTimes(1);
    expect(listeners).toEqual([next]);
  });

  test('should keep calling listeners after one throws and log the error', () => {
    const error = new Error('boom');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const next = vi.fn();

    invokeListeners(
      [
        () => {
          throw error;
        },
        next,
      ],
      'event',
    );

    expect(next).toHaveBeenCalledWith('event');
    expect(consoleSpy).toHaveBeenCalledWith('[OneSignal] Error in event listener:', error);
    consoleSpy.mockRestore();
  });
});
