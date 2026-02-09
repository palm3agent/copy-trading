/**
 * Notification system for copy trading alerts
 *
 * Supports multiple notification channels:
 * - Email (placeholder for future SMTP/SendGrid integration)
 * - Telegram (via webhook to OpenClaw bot)
 * - In-app (localStorage-based notification queue)
 */

export type NotificationChannel = 'email' | 'telegram' | 'in-app';
export type NotificationEventType =
  | 'copy_started'
  | 'copy_stopped'
  | 'position_mirrored'
  | 'position_closed'
  | 'stop_loss_triggered'
  | 'fee_applied'
  | 'allocation_limit_reached';

export interface NotificationSettings {
  enabled: boolean;
  channels: NotificationChannel[];
  emailAddress?: string;
  telegramChatId?: string;
  webhookUrl?: string;
  events: NotificationEventType[];
}

export interface Notification {
  id: string;
  timestamp: number;
  type: NotificationEventType;
  title: string;
  message: string;
  channel: NotificationChannel;
  read: boolean;
  metadata?: Record<string, unknown>;
}

const STORAGE_KEY_SETTINGS = 'notification_settings';
const STORAGE_KEY_NOTIFICATIONS = 'notifications';

class NotificationManager {
  private settings: NotificationSettings;

  constructor() {
    this.settings = this.loadSettings();
  }

  /**
   * Load notification settings from localStorage
   */
  private loadSettings(): NotificationSettings {
    if (typeof window === 'undefined') {
      return this.getDefaultSettings();
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load notification settings:', error);
    }

    return this.getDefaultSettings();
  }

  /**
   * Save notification settings to localStorage
   */
  private saveSettings(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(this.settings));
    } catch (error) {
      console.error('Failed to save notification settings:', error);
    }
  }

  /**
   * Get default notification settings
   */
  private getDefaultSettings(): NotificationSettings {
    return {
      enabled: true,
      channels: ['in-app'],
      events: [
        'copy_started',
        'copy_stopped',
        'position_mirrored',
        'stop_loss_triggered',
        'fee_applied',
      ],
    };
  }

  /**
   * Get current notification settings
   */
  getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  /**
   * Update notification settings
   */
  updateSettings(updates: Partial<NotificationSettings>): void {
    this.settings = { ...this.settings, ...updates };
    this.saveSettings();
  }

  /**
   * Send a notification through configured channels
   */
  async sendNotification(
    type: NotificationEventType,
    title: string,
    message: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    // Check if notifications are enabled
    if (!this.settings.enabled) {
      return;
    }

    // Check if this event type is enabled
    if (!this.settings.events.includes(type)) {
      return;
    }

    const notification: Notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      timestamp: Date.now(),
      type,
      title,
      message,
      channel: 'in-app', // Will be set per channel
      read: false,
      metadata,
    };

    // Send through each enabled channel
    const promises = this.settings.channels.map((channel) => {
      const channelNotif = { ...notification, channel };

      switch (channel) {
        case 'in-app':
          return this.sendInAppNotification(channelNotif);
        case 'email':
          return this.sendEmailNotification(channelNotif);
        case 'telegram':
          return this.sendTelegramNotification(channelNotif);
        default:
          return Promise.resolve();
      }
    });

    await Promise.allSettled(promises);
  }

  /**
   * Send in-app notification (store in localStorage)
   */
  private async sendInAppNotification(notification: Notification): Promise<void> {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(STORAGE_KEY_NOTIFICATIONS);
      const notifications: Notification[] = stored ? JSON.parse(stored) : [];

      // Add new notification at the beginning
      notifications.unshift(notification);

      // Keep only last 50 notifications
      const trimmed = notifications.slice(0, 50);

      localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(trimmed));
    } catch (error) {
      console.error('Failed to save in-app notification:', error);
    }
  }

  /**
   * Send email notification (placeholder for SMTP/SendGrid integration)
   */
  private async sendEmailNotification(notification: Notification): Promise<void> {
    // TODO: Implement email sending via SMTP or SendGrid
    // For now, just log
    console.log('[Email Notification]', {
      to: this.settings.emailAddress,
      subject: notification.title,
      body: notification.message,
    });
  }

  /**
   * Send Telegram notification via webhook
   */
  private async sendTelegramNotification(notification: Notification): Promise<void> {
    const webhookUrl = this.settings.webhookUrl || process.env.NEXT_PUBLIC_TELEGRAM_WEBHOOK;

    if (!webhookUrl) {
      console.warn('Telegram webhook URL not configured');
      return;
    }

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'copy_trading_notification',
          notification: {
            title: notification.title,
            message: notification.message,
            type: notification.type,
            timestamp: notification.timestamp,
            metadata: notification.metadata,
          },
          chatId: this.settings.telegramChatId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Webhook returned ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to send Telegram notification:', error);
    }
  }

  /**
   * Get all in-app notifications
   */
  getNotifications(): Notification[] {
    if (typeof window === 'undefined') return [];

    try {
      const stored = localStorage.getItem(STORAGE_KEY_NOTIFICATIONS);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load notifications:', error);
      return [];
    }
  }

  /**
   * Get unread notifications count
   */
  getUnreadCount(): number {
    return this.getNotifications().filter((n) => !n.read).length;
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId: string): void {
    if (typeof window === 'undefined') return;

    try {
      const notifications = this.getNotifications();
      const updated = notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      );
      localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): void {
    if (typeof window === 'undefined') return;

    try {
      const notifications = this.getNotifications();
      const updated = notifications.map((n) => ({ ...n, read: true }));
      localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  }

  /**
   * Clear all notifications
   */
  clearAll(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify([]));
    } catch (error) {
      console.error('Failed to clear notifications:', error);
    }
  }

  /**
   * Delete a specific notification
   */
  deleteNotification(notificationId: string): void {
    if (typeof window === 'undefined') return;

    try {
      const notifications = this.getNotifications();
      const filtered = notifications.filter((n) => n.id !== notificationId);
      localStorage.setItem(STORAGE_KEY_NOTIFICATIONS, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  }
}

// Export singleton instance
export const notifications = new NotificationManager();
