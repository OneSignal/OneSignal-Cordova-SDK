package com.onesignal.sdkdemo;

import android.graphics.Canvas;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final int HEADER_COLOR = 0xFFE54B4D;
    private static final int PAGE_COLOR = 0xFFF7F7F7;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // On WebView < 140 Capacitor pads the window by the system bar insets instead of
        // drawing the page behind them, so the padding shows this background. The splash
        // screen's theme swap resets the window background, so it's reapplied on layout.
        SystemBarsBackground background = new SystemBarsBackground();
        getWindow()
                .getDecorView()
                .addOnLayoutChangeListener((view, left, top, right, bottom, oldLeft, oldTop, oldRight, oldBottom) -> {
                    WindowInsetsCompat insets = ViewCompat.getRootWindowInsets(view);
                    if (insets == null) return;
                    background.setStatusBarHeight(insets.getInsets(
                                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout())
                            .top);
                    if (view.getBackground() != background) view.setBackground(background);
                });
    }

    /** Header color behind the status bar, page color everywhere else. */
    private static final class SystemBarsBackground extends Drawable {

        private final Paint paint = new Paint();
        private int statusBarHeight;

        void setStatusBarHeight(int height) {
            if (height == statusBarHeight) return;
            statusBarHeight = height;
            invalidateSelf();
        }

        @Override
        public void draw(@NonNull Canvas canvas) {
            int width = getBounds().width();
            paint.setColor(PAGE_COLOR);
            canvas.drawRect(0, 0, width, getBounds().height(), paint);
            paint.setColor(HEADER_COLOR);
            canvas.drawRect(0, 0, width, statusBarHeight, paint);
        }

        @Override
        public void setAlpha(int alpha) {}

        @Override
        public void setColorFilter(@Nullable ColorFilter colorFilter) {}

        @Override
        public int getOpacity() {
            return PixelFormat.OPAQUE;
        }
    }
}
