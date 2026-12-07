package com.onesignal.cordova;

import com.onesignal.OneSignal;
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
    private static final boolean AVAILABLE =
            OneSignalUtils.moduleAvailable("com.onesignal.inAppMessages.InAppMessagesModule");

    static boolean isAvailable() {
        return AVAILABLE;
    }

    private static boolean usable() {
        return OneSignalUtils.usable(AVAILABLE, "OneSignal.InAppMessages", "ONESIGNAL_DISABLE_IN_APP_MESSAGES");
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

            if (usable()) OneSignal.getInAppMessages().addTriggers(triggers);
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

            if (usable()) OneSignal.getInAppMessages().removeTriggers(triggerKeys);
            return true;
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        }
    }

    public static boolean clearTriggers() {
        try {
            if (usable()) OneSignal.getInAppMessages().clearTriggers();
            return true;
        } catch (Throwable t) {
            t.printStackTrace();
            return false;
        }
    }

    public static boolean setPaused(JSONArray data) {
        try {
            boolean pause = data.getBoolean(0);
            if (usable()) OneSignal.getInAppMessages().setPaused(pause);
            return true;
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        }
    }

    public static boolean isPaused(CallbackContext callbackContext) {
        // Excluded module means no in-app messages can show, matching the iOS SDK stub.
        boolean inAppMessagingPaused = !usable() || OneSignal.getInAppMessages().getPaused();
        CallbackHelper.callbackSuccessBoolean(callbackContext, inAppMessagingPaused);
        return true;
    }
}
