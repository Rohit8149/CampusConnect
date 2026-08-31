import React from 'react';
import { Card } from '../components/ui/Card';
import Navbar from '../components/Navbar';
import { UserPlus, Briefcase, ThumbsUp, MessageCircle } from 'lucide-react';

const notifications = [
  { type: 'connection', icon: UserPlus, message: 'Sarah Johnson accepted your connection request', time: '1 hour ago', unread: true },
  { type: 'job', icon: Briefcase, message: 'New internship opportunity matches your profile: Software Engineer at Google', time: '3 hours ago', unread: true },
  { type: 'like', icon: ThumbsUp, message: 'Michael Chen and 12 others liked your post', time: '5 hours ago', unread: true },
  { type: 'comment', icon: MessageCircle, message: 'Emma Wilson commented on your post', time: '1 day ago', unread: false },
];

export default function NotificationsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Notifications</h1>
          <p className="text-muted-foreground">Stay updated with your network</p>
        </div>

        <Card>
          <div className="divide-y divide-border">
            {notifications.map((notification, index) => {
              const Icon = notification.icon;
              return (
                <div key={index} className={`p-4 flex items-start gap-4 hover:bg-secondary/50 cursor-pointer transition-colors ${notification.unread ? 'bg-secondary/30' : ''}`}>
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Icon className="size-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-foreground">{notification.message}</p>
                    <p className="text-sm text-muted-foreground mt-1">{notification.time}</p>
                  </div>
                  {notification.unread && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2"></div>}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
