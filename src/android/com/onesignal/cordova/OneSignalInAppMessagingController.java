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
    private static final String IN_APP_MESSAGES_EXCLUDED = "OneSignal.InAppMessages call ignored: the "
            + "in-app-messages module is excluded (ONESIGNAL_DISABLE_IN_APP_MESSAGES).";

    // The SDK loads its modules by this class name, so it is stable and kept by R8.
    private static final boolean IN_APP_MESSAGES_AVAILABLE =
            isClassAvailable("com.onesignal.inAppMessages.InAppMessagesModule");

    private interface InAppMessagesCall<T> {
        T run();
    }

    private static boolean isClassAvailable(String className) {
        try {
            Class.forName(className);
            return true;
        } catch (ClassNotFoundException e) {
            return false;
        }
    }

    static boolean isAvailable() {
        return IN_APP_MESSAGES_AVAILABLE;
    }

    // Only a missing module falls back; other SDK errors, like calling before init, still surface.
    private static <T> T withInAppMessages(T fallback, InAppMessagesCall<T> call) {
        if (!IN_APP_MESSAGES_AVAILABLE) {
            Logging.warn(IN_APP_MESSAGES_EXCLUDED, null);
            return fallback;
        }
        return call.run();
    }

    public static boolean addTriggers(JSONArray data) {
        Map<String, String> triggers = new HashMap<>();
        try {
            JSONObject triggersObject = data.getJSONObject(0);
            Iterator<String> keys = triggersObject.keys();

            while (keys.hasNext()) {
                String key = keys.next();
                triggers.put(key, (String) triggersObject.get(key));
            }
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        }

        withInAppMessages(null, () -> {
            OneSignal.getInAppMessages().addTriggers(triggers);
            return null;
        });
        return true;
    }

    public static boolean removeTriggers(JSONArray data) {
        List<String> triggerKeys = new ArrayList<>();
        try {
            JSONArray triggerKeysArray = data.getJSONArray(0);

            for (int i = 0; i < triggerKeysArray.length(); i++) {
                triggerKeys.add(triggerKeysArray.getString(i));
            }
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        }

        withInAppMessages(null, () -> {
            OneSignal.getInAppMessages().removeTriggers(triggerKeys);
            return null;
        });
        return true;
    }

    public static boolean clearTriggers() {
        withInAppMessages(null, () -> {
            OneSignal.getInAppMessages().clearTriggers();
            return null;
        });
        return true;
    }

    public static boolean setPaused(JSONArray data) {
        boolean pause;
        try {
            pause = data.getBoolean(0);
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        }

        withInAppMessages(null, () -> {
            OneSignal.getInAppMessages().setPaused(pause);
            return null;
        });
        return true;
    }

    public static boolean isPaused(CallbackContext callbackContext) {
        boolean inAppMessagingPaused =
                withInAppMessages(true, () -> OneSignal.getInAppMessages().getPaused());
        CallbackHelper.callbackSuccessBoolean(callbackContext, inAppMessagingPaused);
        return true;
    }
}
