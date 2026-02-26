"use client"

import { useState } from "react"
import useSWR from "swr"
import { Bell, AlertTriangle, Info, CheckCircle, AlertOctagon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Notification } from "@/lib/types"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const typeIcon = {
  critical: AlertOctagon,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
}

const typeColor = {
  critical: "text-destructive-foreground",
  warning: "text-chart-3",
  info: "text-primary",
  success: "text-chart-4",
}

export function NotificationBell() {
  const { data: notifications } = useSWR<Notification[]>("/api/notifications", fetcher)
  const [readIds, setReadIds] = useState<Set<string>>(new Set())

  const unreadCount = notifications?.filter((n) => !n.read && !readIds.has(n.id)).length ?? 0

  const markAsRead = (id: string) => {
    setReadIds((prev) => new Set(prev).add(id))
  }

  const markAllRead = () => {
    if (notifications) {
      setReadIds(new Set(notifications.map((n) => n.id)))
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive-foreground px-1 text-[10px] font-bold text-background">
              {unreadCount}
            </span>
          )}
          <span className="sr-only">{unreadCount} unread notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h4 className="text-sm font-semibold text-foreground">Notifications</h4>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-auto p-0 text-xs text-primary hover:text-primary/80" onClick={markAllRead}>
              Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="h-72">
          {notifications?.map((notification) => {
            const Icon = typeIcon[notification.type]
            const isRead = notification.read || readIds.has(notification.id)
            return (
              <button
                key={notification.id}
                className={cn(
                  "flex w-full gap-3 border-b border-border px-4 py-3 text-left transition-colors hover:bg-accent",
                  !isRead && "bg-primary/5"
                )}
                onClick={() => markAsRead(notification.id)}
              >
                <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", typeColor[notification.type])} />
                <div className="flex-1">
                  <p className={cn("text-sm text-foreground", !isRead && "font-medium")}>{notification.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{notification.message}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground/70">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
                {!isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
              </button>
            )
          })}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
