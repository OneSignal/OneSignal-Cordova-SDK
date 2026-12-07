package com.onesignal.cordova;

import org.json.JSONObject;

public class OneSignalUtils {
    // The SDK loads its modules by these class names, so they are stable and kept by R8.
    static boolean moduleAvailable(String className) {
        try {
            Class.forName(className, false, OneSignalUtils.class.getClassLoader());
            return true;
        } catch (ClassNotFoundException e) {
            return false;
        }
    }

    /** Helper method to return null if string is empty **/
    public static String getStringOrNull(String str) {
        return str.isEmpty() ? null : str;
    }

    /** Helper method to return JSONObject.NULL if string is empty or nil **/
    public static Object getStringOrJSONObjectNull(String str) {
        if (str != null && !str.isEmpty()) {
            return str;
        } else {
            return JSONObject.NULL;
        }
    }
}
