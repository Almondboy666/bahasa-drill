package nl.almondboy.bahasadrill;

import android.app.Activity;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;

/** Shows the drill page that is packed inside the app. */
public class MainActivity extends Activity {
    // Progress is stored per address: never change this one, or progress is lost.
    private static final String HOST = "appassets.androidplatform.net";

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean canSpeak;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.background));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String path = request.getUrl().getPath();
                if (HOST.equals(request.getUrl().getHost()) && path != null && path.length() > 1) {
                    try {
                        return new WebResourceResponse(mime(path), "utf-8", getAssets().open(path.substring(1)));
                    } catch (IOException missing) {
                        // Falls through to an empty 404.
                    }
                }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                        new ByteArrayInputStream(new byte[0]));
            }
        });
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS || tts == null) return;
            canSpeak = tts.setLanguage(new Locale("id", "ID")) >= TextToSpeech.LANG_AVAILABLE;
            tts.setSpeechRate(0.85f);
        });
        // Only the packed page can reach this: every other address gets a 404 above.
        web.addJavascriptInterface(new Voice(), "AndroidVoice");
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    /** The phone's own Indonesian voice; a WebView has none of its own. */
    private class Voice {
        @JavascriptInterface
        public boolean ready() {
            return canSpeak;
        }

        @JavascriptInterface
        public void say(String text) {
            if (canSpeak) tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "say");
        }
    }

    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".ttf")) return "font/ttf";
        return "application/octet-stream";
    }

    @Override
    protected void onDestroy() {
        tts.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
