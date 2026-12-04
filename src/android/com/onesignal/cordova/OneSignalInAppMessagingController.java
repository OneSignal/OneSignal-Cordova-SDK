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

    static void logCallFailed(Throwable throwable) {
        Logging.error(IN_APP_MESSAGES_CALL_FAILED, throwable);
    }

    static void logListenersUnavailable(Throwable throwable) {
        Logging.debug(
                "OneSignal in-app message listeners unavailable, the module may be excluded: " + throwable.getMessage(),
                null);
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

            OneSignal.getInAppMessages().addTriggers(triggers);
            return true;
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        } catch (Throwable t) {
            logCallFailed(t);
            return true;
        }
    }

    public static boolean removeTriggers(JSONArray data) {
        try {
            JSONArray triggerKeysArray = data.getJSONArray(0);
            List<String> triggerKeys = new ArrayList<>();

            for (int i = 0; i < triggerKeysArray.length(); i++) {
                triggerKeys.add(triggerKeysArray.getString(i));
            }

            OneSignal.getInAppMessages().removeTriggers(triggerKeys);
            return true;
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        } catch (Throwable t) {
            logCallFailed(t);
            return true;
        }
    }

    public static boolean clearTriggers() {
        try {
            OneSignal.getInAppMessages().clearTriggers();
        } catch (Throwable t) {
            logCallFailed(t);
        }
        return true;
    }

    public static boolean setPaused(JSONArray data) {
        try {
            OneSignal.getInAppMessages().setPaused(data.getBoolean(0));
            return true;
        } catch (JSONException e) {
            e.printStackTrace();
            return false;
        } catch (Throwable t) {
            logCallFailed(t);
            return true;
        }
    }

    public static boolean isPaused(CallbackContext callbackContext) {
        boolean inAppMessagingPaused = false;
        try {
            inAppMessagingPaused = OneSignal.getInAppMessages().getPaused();
        } catch (Throwable t) {
            logCallFailed(t);
        }
        CallbackHelper.callbackSuccessBoolean(callbackContext, inAppMessagingPaused);
        return true;
    }
}
