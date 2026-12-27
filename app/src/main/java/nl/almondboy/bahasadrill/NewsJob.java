package nl.almondboy.bahasadrill;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

/** Asks the scoreboard about once an hour whether someone overtook you. */
public class NewsJob extends JobService {
    private static final int JOB = 7;
    private static final String CHANNEL = "crew";

    private static SharedPreferences store(Context c) {
        return c.getSharedPreferences("crew", MODE_PRIVATE);
    }

    static void account(Context c, String code, String token) {
        SharedPreferences p = store(c);
        JobScheduler jobs = c.getSystemService(JobScheduler.class);
        if (token == null || token.isEmpty()) {
            p.edit().clear().apply();
            jobs.cancel(JOB);
            return;
        }
        if (!token.equals(p.getString("token", ""))) {
            p.edit().putString("code", code).putString("token", token).putLong("after", System.currentTimeMillis()).apply();
        }
        if (jobs.getPendingJob(JOB) == null) {
            jobs.schedule(new JobInfo.Builder(JOB, new ComponentName(c, NewsJob.class))
                    .setPeriodic(60 * 60 * 1000L)
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setPersisted(true)
                    .build());
        }
    }

    @Override
    public boolean onStartJob(JobParameters params) {
        new Thread(() -> {
            try {
                check();
            } catch (Exception e) {
                Log.w("NewsJob", "No news this time", e);
            }
            jobFinished(params, false);
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return false;
    }

    private void check() throws Exception {
        SharedPreferences p = store(this);
        String token = p.getString("token", "");
        if (token.isEmpty()) return;
        long after = p.getLong("after", 0);
        HttpURLConnection c = (HttpURLConnection) new URL(MainActivity.API + "/news").openConnection();
        try {
            c.setConnectTimeout(15000);
            c.setReadTimeout(15000);
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            JSONObject ask = new JSONObject().put("code", p.getString("code", "")).put("token", token).put("after", after);
            try (OutputStream o = c.getOutputStream()) {
                o.write(ask.toString().getBytes(StandardCharsets.UTF_8));
            }
            if (c.getResponseCode() != 200) return;
            JSONArray news;
            try (InputStream in = c.getInputStream(); Scanner s = new Scanner(in, "UTF-8").useDelimiter("\\A")) {
                news = new JSONObject(s.next()).getJSONArray("news");
            }
            if (news.length() == 0) return;
            JSONObject last = news.getJSONObject(news.length() - 1);
            p.edit().putLong("after", last.getLong("t")).apply();
            show(last.getString("msg"));
        } finally {
            c.disconnect();
        }
    }

    private void show(String text) {
        NotificationManager m = getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel(CHANNEL, "Crew news", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        m.notify(1, new Notification.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.icon_note)
                .setContentTitle(getString(R.string.app_name))
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(open)
                .setAutoCancel(true)
                .build());
    }
}
