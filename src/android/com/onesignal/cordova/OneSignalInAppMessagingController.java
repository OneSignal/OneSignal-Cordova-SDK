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
    private static final String IN_APP_MESSAGES_CALL_FAILED =
            "OneSignal.InAppMessages call failed. The in-app-messages module may be excluded "
                    + "(ONESIGNAL_DISABLE_IN_APP_MESSAGES), or OneSignal may not be initialized.";

    private interface InAppMessagesCall<T> {
        T run();
    }

    static void logListenersUnavailable(Throwable throwable) {
        Logging.debug(
                "OneSignal in-app message listeners unavailable, the module may be excluded: " + throwable.getMessage(),
                null);
    }

    // Without the in-app-messages module, OneSignal.getInAppMessages() throws on every call.
    private static <T> T withInAppMessages(T fallback, InAppMessagesCall<T> call) {
        try {
            return call.run();
        } catch (Throwable t) {
            Logging.error(IN_APP_MESSAGES_CALL_FAILED, t);
            return fallback;
        }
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
