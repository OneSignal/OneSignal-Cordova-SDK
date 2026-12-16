import { CapacitorHttp } from '@capacitor/core';

import { NotificationType } from '../models/NotificationType';
import { userDataFromJson } from '../models/UserData';
import type { UserData } from '../models/UserData';
import { log } from './LogService';
import { getNotificationResponseDisposition } from './NotificationResponse';

export type UserLookup = { onesignalId: string } | { externalId: string; jwt: string };

const describeLookup = (lookup: UserLookup) =>
  'jwt' in lookup ? `external_id ${lookup.externalId}` : `onesignal_id ${lookup.onesignalId}`;

export const API_KEY = import.meta.env.VITE_ONESIGNAL_API_KEY?.trim();
const ANDROID_CHANNEL_ID = import.meta.env.VITE_ONESIGNAL_ANDROID_CHANNEL_ID as string | undefined;
const DEFAULT_ANDROID_CHANNEL_ID = 'b3b015d9-c050-4042-8548-dcc34aa44aa4';

class OneSignalApiService {
  private static instance: OneSignalApiService;

  private appId = '';

  static getInstance(): OneSignalApiService {
    if (!OneSignalApiService.instance) {
      OneSignalApiService.instance = new OneSignalApiService();
    }
    return OneSignalApiService.instance;
  }

  setAppId(appId: string): void {
    this.appId = appId;
  }

  getAppId(): string {
    return this.appId;
  }

  async sendNotification(type: NotificationType, subscriptionId: string): Promise<boolean> {
    let headings: Record<string, string>;
    let contents: Record<string, string>;
    const extra: Record<string, unknown> = {};

    switch (type) {
      case NotificationType.Simple:
        headings = { en: 'Simple Notification' };
        contents = { en: 'This is a simple push notification' };
        break;
      case NotificationType.WithImage:
        headings = { en: 'Image Notification' };
        contents = { en: 'This notification includes an image' };
        extra.big_picture =
          'https://media.onesignal.com/automated_push_templates/ratings_template.png';
        extra.ios_attachments = {
          image: 'https://media.onesignal.com/automated_push_templates/ratings_template.png',
        };
        break;
      case NotificationType.WithSound:
        headings = { en: 'Sound Notification' };
        contents = { en: 'This notification plays a custom sound' };
        extra.ios_sound = 'vine_boom.wav';
        extra.android_channel_id = ANDROID_CHANNEL_ID?.trim() || DEFAULT_ANDROID_CHANNEL_ID;
        break;
      default:
        return false;
    }

    return this.postNotification(headings, contents, subscriptionId, extra);
  }

  async sendCustomNotification(
    title: string,
    body: string,
    subscriptionId: string,
  ): Promise<boolean> {
    return this.postNotification({ en: title }, { en: body }, subscriptionId, {});
  }

  private async postNotification(
    headings: Record<string, string>,
    contents: Record<string, string>,
    subscriptionId: string,
    extra: Record<string, unknown>,
  ): Promise<boolean> {
    const body = {
      app_id: this.appId,
      include_subscription_ids: [subscriptionId],
      android_group: 'demo-group',
      headings,
      contents,
      ...extra,
    };

    const maxAttempts = 5;
    const backoffMs = (n: number) => 2_000 * 2 ** (n - 1);

    // Retry while the OneSignal backend hasn't yet indexed the freshly
    // created subscription. The /notifications endpoint reports this race in
    // a few different shapes, all of which return HTTP 200:
    //   {"id":"...","recipients":0}                       (user just switched, push token not yet attached)
    //   {"id":"...","errors":{"invalid_player_ids":[...]}}
    //   {"id":"","errors":["All included players are not subscribed"]}
    //   {"id":"","errors":[...]}
    // Treat any 200 response with no real id, populated errors, or recipients=0 as transient.
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await CapacitorHttp.post({
          url: 'https://onesignal.com/api/v1/notifications',
          headers: {
            Accept: 'application/vnd.onesignal.v1+json',
            'Content-Type': 'application/json',
          },
          data: body,
        });

        if (response.status < 200 || response.status >= 300) {
          console.error(`Send notification failed: ${JSON.stringify(response.data)}`);
          return false;
        }

        const disposition = getNotificationResponseDisposition(response.data);
        if (disposition === 'retry') {
          if (attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, backoffMs(attempt)));
            continue;
          }
          console.error(`Send notification failed: ${JSON.stringify(response.data)}`);
          return false;
        }

        if (disposition === 'success') return true;

        console.error(`Send notification failed: ${JSON.stringify(response.data)}`);
        return false;
      } catch (err) {
        console.error(`Send notification error: ${String(err)}`);
        return false;
      }
    }

    return false;
  }

  async updateLiveActivity(
    activityId: string,
    event: 'update' | 'end',
    eventUpdates: Record<string, unknown> = {},
  ): Promise<boolean> {
    try {
      const url = `https://api.onesignal.com/apps/${this.appId}/live_activities/${encodeURIComponent(activityId)}/notifications`;
      const payload: Record<string, unknown> = {
        event,
        event_updates: eventUpdates,
        name: event === 'end' ? 'End Live Activity' : 'Live Activity Update',
        priority: 10,
      };

      if (event === 'end') {
        payload.dismissal_date = Math.floor(Date.now() / 1000);
      }

      const response = await CapacitorHttp.post({
        url,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Key ${API_KEY}`,
        },
        data: payload,
      });

      if (response.status < 200 || response.status >= 300) {
        console.error(`${event} live activity failed: ${JSON.stringify(response.data)}`);
        return false;
      }

      return true;
    } catch (err) {
      console.error(`${event} live activity error: ${String(err)}`);
      return false;
    }
  }

  /** A JWT selects the signed external_id lookup that Identity Verification apps require. */
  async fetchUser(lookup: UserLookup): Promise<UserData | null> {
    try {
      const base = `https://api.onesignal.com/apps/${this.appId}/users/by`;
      const { url, headers } =
        'jwt' in lookup
          ? {
              url: `${base}/external_id/${encodeURIComponent(lookup.externalId)}`,
              headers: { Authorization: `Bearer ${lookup.jwt}` },
            }
          : { url: `${base}/onesignal_id/${lookup.onesignalId}`, headers: {} };
      const response = await CapacitorHttp.get({ url, headers });
      if (response.status === 404 && 'jwt' in lookup) {
        // Create User is still held; the user change listener fetches once it lands.
        log.info(`Fetch user by ${describeLookup(lookup)}: not created yet`);
        return null;
      }
      if (response.status < 200 || response.status >= 300) {
        log.error(`Fetch user by ${describeLookup(lookup)} failed: ${response.status}`);
        return null;
      }
      return userDataFromJson(response.data as Record<string, unknown>);
    } catch (err) {
      log.error(`Fetch user by ${describeLookup(lookup)} error: ${String(err)}`);
      return null;
    }
  }
}

export default OneSignalApiService;
