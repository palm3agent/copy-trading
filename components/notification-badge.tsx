'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { notifications } from '@/lib/notifications';

export function NotificationBadge() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Load unread count
    const count = notifications.getUnreadCount();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUnreadCount(count);

    // Poll for updates every 5 seconds
    const interval = setInterval(() => {
      const newCount = notifications.getUnreadCount();
      setUnreadCount(newCount);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Link
      href="/notifications"
      className="relative inline-flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-1 text-sm font-medium text-green-800 transition-colors hover:bg-green-100 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300 dark:hover:bg-green-900/30"
    >
      <span>🔔</span>
      <span>Notifications</span>
      {unreadCount > 0 && (
        <span className="absolute -right-1 -top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
