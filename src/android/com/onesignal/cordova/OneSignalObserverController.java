package com.onesignal.cordova;

import com.onesignal.IUserJwtInvalidatedListener;
import com.onesignal.OneSignal;
import com.onesignal.UserJwtInvalidatedEvent;
import com.onesignal.notifications.IPermissionObserver;
import com.onesignal.user.state.IUserStateObserver;
import com.onesignal.user.state.UserChangedState;
import com.onesignal.user.state.UserState;
import com.onesignal.user.subscriptions.IPushSubscriptionObserver;
import com.onesignal.user.subscriptions.PushSubscriptionChangedState;
import com.onesignal.user.subscriptions.PushSubscriptionState;
import java.util.LinkedHashMap;
import java.util.Map;
import org.apache.cordova.CallbackContext;
import org.apache.cordova.PluginResult;
import org.json.JSONException;
import org.json.JSONObject;

public class OneSignalObserverController {
    private static CallbackContext jsPermissionObserverCallBack;
    private static CallbackContext jsSubscriptionObserverCallBack;
    private static CallbackContext jsUserObserverCallBack;

    private static IPermissionObserver permissionObserver;
    private static IPushSubscriptionObserver pushSubscriptionObserver;
    private static IUserStateObserver userStateObserver;

    private static CallbackContext jsUserJwtInvalidatedCallBack;
    private static Object jsUserJwtInvalidatedOwner;
    private static IUserJwtInvalidatedListener userJwtInvalidatedListener;
    // Android only delivers to listeners registered when the 401 lands, unlike iOS which replays.
    // Hold the latest event per user until JS subscribes so both platforms behave the same.
    private static final Map<String, UserJwtInvalidatedEvent> pendingJwtInvalidated = new LinkedHashMap<>();

    public static boolean addPermissionObserver(CallbackContext callbackContext) {
        jsPermissionObserverCallBack = callbackContext;
        if (permissionObserver == null) {
            permissionObserver = new IPermissionObserver() {
                @Override
                public void onNotificationPermissionChange(boolean permission) {
                    CallbackHelper.callbackSuccessBoolean(jsPermissionObserverCallBack, permission);
                }
            };
            OneSignal.getNotifications().addPermissionObserver(permissionObserver);
        }
        return true;
    }

    public static boolean addPushSubscriptionObserver(CallbackContext callbackContext) {
        jsSubscriptionObserverCallBack = callbackContext;
        if (pushSubscriptionObserver == null) {
            pushSubscriptionObserver = new IPushSubscriptionObserver() {
                @Override
                public void onPushSubscriptionChange(PushSubscriptionChangedState state) {
                    PushSubscriptionState pushSubscription = state.getCurrent();

                    if (!(pushSubscription instanceof PushSubscriptionState)) {
                        return;
                    }

                    try {
                        JSONObject hash = new JSONObject();
                        hash.put("current", createPushSubscriptionProperties(state.getCurrent()));
                        hash.put("previous", createPushSubscriptionProperties(state.getPrevious()));

                        CallbackHelper.callbackSuccess(jsSubscriptionObserverCallBack, hash);

                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                }
            };
            OneSignal.getUser().getPushSubscription().addObserver(pushSubscriptionObserver);
        }
        return true;
    }

    public static boolean addUserStateObserver(CallbackContext callbackContext) {
        jsUserObserverCallBack = callbackContext;
        if (userStateObserver == null) {
            userStateObserver = new IUserStateObserver() {
                @Override
                public void onUserStateChange(UserChangedState state) {
                    UserState current = state.getCurrent();

                    if (!(current instanceof UserState)) {
                        return;
                    }

                    try {
                        JSONObject hash = new JSONObject();
                        hash.put("current", createUserIds(current));

                        CallbackHelper.callbackSuccess(jsUserObserverCallBack, hash);

                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                }
            };
            OneSignal.getUser().addObserver(userStateObserver);
        }
        return true;
    }

    public static synchronized void registerUserJwtInvalidatedListener() {
        if (userJwtInvalidatedListener != null) return;
        IUserJwtInvalidatedListener listener = new IUserJwtInvalidatedListener() {
            @Override
            public void onUserJwtInvalidated(UserJwtInvalidatedEvent event) {
                synchronized (pendingJwtInvalidated) {
                    if (jsUserJwtInvalidatedCallBack == null) {
                        pendingJwtInvalidated.put(event.getExternalId(), event);
                        return;
                    }
                    sendUserJwtInvalidated(jsUserJwtInvalidatedCallBack, event);
                }
            }
        };
        try {
            OneSignal.addUserJwtInvalidatedListener(listener);
        } catch (IllegalStateException e) {
            // Native throws before init has started; init registers once it runs.
            return;
        }
        userJwtInvalidatedListener = listener;
    }

    // Detaching makes new events wait for the next subscribe. The native listener and held events
    // outlive the plugin instance: native does not replay, and init is a no-op after the first one,
    // so a new instance could not re-register. Only the owner detaches, since on a configuration
    // change the new page subscribes before the old one is destroyed.
    public static void detachUserJwtInvalidatedCallback(Object owner) {
        synchronized (pendingJwtInvalidated) {
            if (jsUserJwtInvalidatedOwner != owner) return;
            jsUserJwtInvalidatedCallBack = null;
            jsUserJwtInvalidatedOwner = null;
        }
    }

    // Unlike a reload or destroy, the page is still alive here, so close its callback: a final
    // NO_RESULT without keepCallback makes cordova.js drop it.
    public static void removeUserJwtInvalidatedListener(Object owner) {
        synchronized (pendingJwtInvalidated) {
            if (jsUserJwtInvalidatedOwner != owner) return;
            PluginResult result = new PluginResult(PluginResult.Status.NO_RESULT);
            result.setKeepCallback(false);
            jsUserJwtInvalidatedCallBack.sendPluginResult(result);
            jsUserJwtInvalidatedCallBack = null;
            jsUserJwtInvalidatedOwner = null;
        }
    }

    public static boolean addUserJwtInvalidatedListener(Object owner, CallbackContext callbackContext) {
        registerUserJwtInvalidatedListener();
        synchronized (pendingJwtInvalidated) {
            jsUserJwtInvalidatedCallBack = callbackContext;
            jsUserJwtInvalidatedOwner = owner;
            for (UserJwtInvalidatedEvent event : pendingJwtInvalidated.values()) {
                sendUserJwtInvalidated(callbackContext, event);
            }
            pendingJwtInvalidated.clear();
        }
        return true;
    }

    public static void clearPendingJwtInvalidated(String externalId) {
        if (externalId == null) return;
        synchronized (pendingJwtInvalidated) {
            pendingJwtInvalidated.remove(externalId);
        }
    }

    private static void sendUserJwtInvalidated(CallbackContext callbackContext, UserJwtInvalidatedEvent event) {
        try {
            JSONObject hash = new JSONObject();
            hash.put("externalId", event.getExternalId());
            CallbackHelper.callbackSuccess(callbackContext, hash);
        } catch (JSONException e) {
            e.printStackTrace();
        }
    }

    private static JSONObject createUserIds(UserState user) {
        JSONObject userIds = new JSONObject();
        try {
            String externalId = user.getExternalId();
            String onesignalId = user.getOnesignalId();

            userIds.put("externalId", OneSignalUtils.getStringOrJSONObjectNull(externalId));
            userIds.put("onesignalId", OneSignalUtils.getStringOrJSONObjectNull(onesignalId));
        } catch (JSONException e) {
            e.printStackTrace();
        }
        return userIds;
    }

    private static JSONObject createPushSubscriptionProperties(PushSubscriptionState pushSubscription) {
        JSONObject pushSubscriptionProperties = new JSONObject();
        try {
            String id = pushSubscription.getId();
            String token = pushSubscription.getToken();

            pushSubscriptionProperties.put("id", OneSignalUtils.getStringOrJSONObjectNull(id));
            pushSubscriptionProperties.put("token", OneSignalUtils.getStringOrJSONObjectNull(token));
            pushSubscriptionProperties.put("optedIn", pushSubscription.getOptedIn());
        } catch (JSONException e) {
            e.printStackTrace();
        }
        return pushSubscriptionProperties;
    }
}
