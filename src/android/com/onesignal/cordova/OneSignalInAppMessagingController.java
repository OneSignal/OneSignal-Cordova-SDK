package com.onesignal.cordova;

import com.onesignal.OneSignal;
import com.onesignal.debug.internal.logging.Logging;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import org.apache.cordova.CallbackContext;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public class OneSignalInAppMessagingController {
    // The SDK loads its modules by this class name, so it is stable and kept by R8.
    private static final boolean AVAILABLE = classExists("com.onesignal.inAppMessages.InAppMessagesModule");

    private static boolean classExists(String name) {
        try {
            Class.forName(name);
            return true;
        } catch (ClassNotFoundException e) {
            return false;
        }
    }

    static boolean isAvailable() {
        return AVAILABLE;
    }

    private static boolean warnIfExcluded() {
        if (!AVAILABLE) {
            Logging.warn(
                    "OneSignal.InAppMessages call ignored: the in-app-messages module is excluded "
                            + "(ONESIGNAL_DISABLE_IN_APP_MESSAGES).",
                    null);
        }
        return !AVAILABLE;
    }

    public static boolean addTriggers(JSONArray data) {
        try {
            JSONObject triggersObject = data.getJSONObject(0);
            Map<String, String> triggers = new HashMap<>();
            Iterator<String> keys = triggersObject.keys();

            while (keys.hasNext()) {
                String key = keys.next();
                triggers.put(key, (String) triggersObject.get(key));
            }

            if (!warnIfExcluded()) OneSignal.getInAppMessages().addTriggers(triggers);
            return true;
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        }
    }

    public static boolean removeTriggers(JSONArray data) {
        try {
            JSONArray triggerKeysArray = data.getJSONArray(0);
            List<String> triggerKeys = new ArrayList<>();

            for (int i = 0; i < triggerKeysArray.length(); i++) {
                triggerKeys.add(triggerKeysArray.getString(i));
            }

            if (!warnIfExcluded()) OneSignal.getInAppMessages().removeTriggers(triggerKeys);
            return true;
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        }
    }

    public static boolean clearTriggers() {
        try {
            if (!warnIfExcluded()) OneSignal.getInAppMessages().clearTriggers();
            return true;
        } catch (Throwable t) {
            t.printStackTrace();
            return false;
        }
    }

    public static boolean setPaused(JSONArray data) {
        try {
            boolean pause = data.getBoolean(0);
            if (!warnIfExcluded()) OneSignal.getInAppMessages().setPaused(pause);
            return true;
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        }
    }

    public static boolean isPaused(CallbackContext callbackContext) {
        // Excluded module means no in-app messages can show, matching the iOS SDK stub.
        boolean inAppMessagingPaused =
                warnIfExcluded() || OneSignal.getInAppMessages().getPaused();
        CallbackHelper.callbackSuccessBoolean(callbackContext, inAppMessagingPaused);
        return true;
    }
}
