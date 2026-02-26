"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import type { UserRole } from "@/lib/types"
import { ShieldAlert, Lock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface RequireAuthProps {
  children: React.ReactNode
  role?: UserRole
}

export function RequireAuth({ children, role }: RequireAuthProps) {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, router])

  if (!isAuthenticated) {
    return null
  }

  if (role && user?.role !== role) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Card className="max-w-md border-destructive-foreground/20 bg-destructive-foreground/5">
          <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive-foreground/10">
              <ShieldAlert className="h-7 w-7 text-destructive-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Access Denied</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                This section requires <span className="font-medium text-foreground">{role}</span> privileges.
                You are logged in as <span className="font-medium text-foreground">{user?.role}</span>.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-muted/50 px-4 py-2">
              <Lock className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Confidential data is restricted to authorized personnel</span>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="sm" onClick={() => router.push("/customer")}>
                Go to Customer Portal
              </Button>
              <Button size="sm" onClick={() => router.push("/login")}>
                Switch Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
