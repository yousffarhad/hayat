package com.hayat.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

// Local reminders (watering, weather, animals). The page sends the whole upcoming list; it replaces the old one.
public class Reminders extends BroadcastReceiver {
    private static final int MAX = 60;

    static void schedule(Context c, String json) {
        SharedPreferences p = c.getSharedPreferences("reminders", Context.MODE_PRIVATE);
        p.edit().putString("list", json).apply();
        AlarmManager am = c.getSystemService(AlarmManager.class);
        for (int i = 0; i < MAX; i++) am.cancel(intent(c, i, null, null));
        try {
            JSONArray list = new JSONArray(json);
            for (int i = 0; i < list.length() && i < MAX; i++) {
                JSONObject o = list.getJSONObject(i);
                long at = o.getLong("at");
                if (at > System.currentTimeMillis())
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent(c, i, o.optString("title"), o.optString("body")));
            }
        } catch (org.json.JSONException ignored) {
        }
    }

    private static PendingIntent intent(Context c, int id, String title, String body) {
        Intent i = new Intent(c, Reminders.class).setAction("com.hayat.app.REMIND").putExtra("id", id).putExtra("title", title).putExtra("body", body);
        return PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())) {
            schedule(c, c.getSharedPreferences("reminders", Context.MODE_PRIVATE).getString("list", "[]"));
            return;
        }
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("hayat", "HAYAT", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(c, "hayat").setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle(i.getStringExtra("title")).setContentText(i.getStringExtra("body"))
                .setStyle(new Notification.BigTextStyle().bigText(i.getStringExtra("body"))).setContentIntent(open).setAutoCancel(true).build();
        try {
            nm.notify(i.getIntExtra("id", 0), n);
        } catch (SecurityException ignored) {
        }
    }
}
