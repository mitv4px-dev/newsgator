'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/Icon';
import styles from './NotificationSystem.module.css';

interface Notification {
  id: string;
  type: 'breaking' | 'trending' | 'update';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export default function NotificationSystem() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Simulate breaking news notifications
  useEffect(() => {
    const generateNotification = (): Notification => {
      const types: Notification['type'][] = ['breaking', 'trending', 'update'];
      const messages = [
        { title: 'Breaking News', message: 'Major development in technology sector', type: 'breaking' as const },
        { title: 'Trending Now', message: 'This story is gaining massive attention', type: 'trending' as const },
        { title: 'News Update', message: 'New information available on ongoing story', type: 'update' as const },
        { title: 'Flash Update', message: 'Important update just came in', type: 'breaking' as const },
        { title: 'Hot Topic', message: 'Everyone is talking about this story', type: 'trending' as const }
      ];

      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      
      return {
        id: Date.now().toString(),
        type: randomMessage.type,
        title: randomMessage.title,
        message: randomMessage.message,
        timestamp: new Date(),
        read: false
      };
    };

    // Generate initial notification after 5 seconds
    const initialTimeout = setTimeout(() => {
      const notification = generateNotification();
      setNotifications([notification]);
      setUnreadCount(1);
    }, 5000);

    // Generate periodic notifications
    const interval = setInterval(() => {
      if (Math.random() > 0.6) { // 40% chance every 30 seconds
        const notification = generateNotification();
        setNotifications(prev => [notification, ...prev.slice(0, 4)]);
        setUnreadCount(prev => prev + 1);
      }
    }, 30000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
    setUnreadCount(0);
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'breaking': return 'alert-triangle';
      case 'trending': return 'trending-up';
      case 'update': return 'refresh';
      default: return 'newspaper';
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'breaking': return 'error';
      case 'trending': return 'accent';
      case 'update': return 'primary';
      default: return 'secondary';
    }
  };

  return (
    <div className={styles.notificationSystem}>
      <button 
        className={styles.notificationButton}
        onClick={() => setShowNotifications(!showNotifications)}
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <Icon name="bell" size={20} color="primary" />
        {unreadCount > 0 && (
          <span className={styles.badge}>{unreadCount}</span>
        )}
      </button>

      {showNotifications && (
        <div className={styles.notificationPanel}>
          <div className={styles.panelHeader}>
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button 
                className={styles.markAllRead}
                onClick={markAllAsRead}
              >
                Mark all read
              </button>
            )}
          </div>

          <div className={styles.notificationList}>
            {notifications.length === 0 ? (
              <div className={styles.emptyState}>
                <p>No notifications yet</p>
                <p>We&apos;ll notify you of breaking news</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div 
                  key={notification.id}
                  className={`${styles.notification} ${!notification.read ? styles.unread : ''}`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <Icon 
                    name={getNotificationIcon(notification.type)}
                    size={16}
                    color={getNotificationColor(notification.type)}
                  />
                  <div className={styles.notificationContent}>
                    <h4 className={styles.notificationTitle}>
                      {notification.title}
                    </h4>
                    <p className={styles.notificationMessage}>
                      {notification.message}
                    </p>
                    <span className={styles.notificationTime}>
                      {notification.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  {!notification.read && (
                    <div className={styles.unreadDot} />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}