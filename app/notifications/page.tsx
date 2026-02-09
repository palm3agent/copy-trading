'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { notifications, type NotificationSettings, type Notification } from '@/lib/notifications';

export default function NotificationsPage() {
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [notificationList, setNotificationList] = useState<Notification[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [localSettings, setLocalSettings] = useState<NotificationSettings | null>(null);

  const loadNotifications = () => {
    const notifs = notifications.getNotifications();
    setNotificationList(notifs);
  };

  // Load settings and notifications on mount
  useEffect(() => {
    const currentSettings = notifications.getSettings();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings(currentSettings);
    setLocalSettings(currentSettings);
    loadNotifications();
  }, []);

  const handleSaveSettings = () => {
    if (!localSettings) return;

    notifications.updateSettings(localSettings);
    setSettings(localSettings);
    setShowSettings(false);
  };

  const handleToggleChannel = (channel: 'email' | 'telegram' | 'in-app') => {
    if (!localSettings) return;

    const channels = localSettings.channels.includes(channel)
      ? localSettings.channels.filter((c) => c !== channel)
      : [...localSettings.channels, channel];

    setLocalSettings({ ...localSettings, channels });
  };

  const handleToggleEvent = (event: NotificationSettings['events'][number]) => {
    if (!localSettings) return;

    const events = localSettings.events.includes(event)
      ? localSettings.events.filter((e) => e !== event)
      : [...localSettings.events, event];

    setLocalSettings({ ...localSettings, events });
  };

  const handleMarkAsRead = (notificationId: string) => {
    notifications.markAsRead(notificationId);
    loadNotifications();
  };

  const handleMarkAllAsRead = () => {
    notifications.markAllAsRead();
    loadNotifications();
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all notifications?')) {
      notifications.clearAll();
      loadNotifications();
    }
  };

  const handleDelete = (notificationId: string) => {
    notifications.deleteNotification(notificationId);
    loadNotifications();
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date().getTime();
    const diff = now - timestamp;

    // Less than 1 minute
    if (diff < 60000) return 'Just now';

    // Less than 1 hour
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return `${minutes}m ago`;
    }

    // Less than 24 hours
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours}h ago`;
    }

    // More than 24 hours
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'copy_started':
        return '🎯';
      case 'copy_stopped':
        return '⏹️';
      case 'position_mirrored':
        return '📊';
      case 'position_closed':
        return '✅';
      case 'stop_loss_triggered':
        return '⚠️';
      case 'fee_applied':
        return '💰';
      case 'allocation_limit_reached':
        return '🚫';
      default:
        return '🔔';
    }
  };

  if (!settings || !localSettings) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-300 border-t-blue-600" />
      </div>
    );
  }

  const unreadCount = notificationList.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <div className="mx-auto max-w-5xl p-6">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              Notifications
              {unreadCount > 0 && (
                <span className="ml-3 inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                  {unreadCount} unread
                </span>
              )}
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Manage your copy trading alerts and notifications
            </p>
          </div>
          <Link
            href="/"
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Action Buttons */}
        <div className="mb-6 flex gap-3">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            {showSettings ? 'Hide Settings' : 'Notification Settings'}
          </button>
          {notificationList.length > 0 && (
            <>
              <button
                onClick={handleMarkAllAsRead}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                Mark All as Read
              </button>
              <button
                onClick={handleClearAll}
                className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-zinc-800 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                Clear All
              </button>
            </>
          )}
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mb-6 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-700 dark:bg-zinc-800">
            <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Notification Settings
            </h2>

            {/* Enable/Disable */}
            <div className="mb-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={localSettings.enabled}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, enabled: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Enable notifications
                </span>
              </label>
            </div>

            {/* Channels */}
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Notification Channels
              </h3>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.channels.includes('in-app')}
                    onChange={() => handleToggleChannel('in-app')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    In-App Notifications
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.channels.includes('email')}
                    onChange={() => handleToggleChannel('email')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Email (coming soon)
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.channels.includes('telegram')}
                    onChange={() => handleToggleChannel('telegram')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Telegram (webhook integration)
                  </span>
                </label>
              </div>

              {/* Telegram/Email Config */}
              {localSettings.channels.includes('telegram') && (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Telegram Chat ID
                    </label>
                    <input
                      type="text"
                      value={localSettings.telegramChatId || ''}
                      onChange={(e) =>
                        setLocalSettings({ ...localSettings, telegramChatId: e.target.value })
                      }
                      placeholder="123456789"
                      className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Webhook URL (optional - uses env var if empty)
                    </label>
                    <input
                      type="text"
                      value={localSettings.webhookUrl || ''}
                      onChange={(e) =>
                        setLocalSettings({ ...localSettings, webhookUrl: e.target.value })
                      }
                      placeholder="https://your-webhook-url"
                      className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100"
                    />
                  </div>
                </div>
              )}

              {localSettings.channels.includes('email') && (
                <div className="mt-4">
                  <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={localSettings.emailAddress || ''}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, emailAddress: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-700 dark:text-zinc-100"
                  />
                </div>
              )}
            </div>

            {/* Event Types */}
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Alert Types
              </h3>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.events.includes('copy_started')}
                    onChange={() => handleToggleEvent('copy_started')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Copy Started - When you start copying a trader
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.events.includes('copy_stopped')}
                    onChange={() => handleToggleEvent('copy_stopped')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Copy Stopped - When you stop copying a trader
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.events.includes('position_mirrored')}
                    onChange={() => handleToggleEvent('position_mirrored')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Position Mirrored - When a new position is copied
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.events.includes('position_closed')}
                    onChange={() => handleToggleEvent('position_closed')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Position Closed - When a copied position is closed
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.events.includes('stop_loss_triggered')}
                    onChange={() => handleToggleEvent('stop_loss_triggered')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Stop Loss Triggered - When stop loss is hit
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.events.includes('fee_applied')}
                    onChange={() => handleToggleEvent('fee_applied')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Fee Applied - When performance fees are calculated
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localSettings.events.includes('allocation_limit_reached')}
                    onChange={() => handleToggleEvent('allocation_limit_reached')}
                    className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-zinc-700 dark:text-zinc-300">
                    Allocation Limit Reached - When you hit your copy slot limit
                  </span>
                </label>
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveSettings}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Save Settings
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="space-y-3">
          {notificationList.length === 0 ? (
            <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-800">
              <p className="text-zinc-600 dark:text-zinc-400">No notifications yet</p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
                You&apos;ll see alerts here when copy trading events occur
              </p>
            </div>
          ) : (
            notificationList.map((notif) => (
              <div
                key={notif.id}
                className={`rounded-lg border p-4 ${
                  notif.read
                    ? 'border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800'
                    : 'border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-900/20'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getNotificationIcon(notif.type)}</span>
                      <div>
                        <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                          {notif.title}
                        </h3>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                          {notif.message}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                          {formatTimestamp(notif.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!notif.read && (
                      <button
                        onClick={() => handleMarkAsRead(notif.id)}
                        className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        Mark as Read
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notif.id)}
                      className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
