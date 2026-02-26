"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Zap, Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const { login, user } = useAuth()
  const router = useRouter()

  // ✅ Redirect after login based on role
  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        router.push("/admin")
      } else {
        router.push("/customer")
      }
    }
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const success = await login(email.trim(), password)

    if (success) {
      toast.success("Login successful", {
        description: "Welcome to SmartGrid AI",
      })
    } else {
      toast.error("Login failed", {
        description:
          "Invalid email or password. Try admin@smartgrid.ai or customer@smartgrid.ai",
      })
    }

    setLoading(false)
  }

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
          <Zap className="h-6 w-6 text-primary-foreground" />
        </div>
        <CardTitle className="text-xl text-foreground">SmartGrid AI</CardTitle>
        <CardDescription>
          Sign in to the Smart Outage Management System
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="admin@smartgrid.ai"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Demo Credentials */}
          <div className="rounded-lg border border-border/50 bg-muted/50 p-3">
            <p className="text-xs font-medium text-muted-foreground">
              Demo Credentials
            </p>

            <div className="mt-1.5 space-y-1.5">
              <div>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Admin:</span>
                </p>
                <p className="text-xs ml-0.5">admin@smartgrid.ai</p>
                <p className="text-xs ml-0.5">admin123</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Customer:</span>
                </p>
                <p className="text-xs ml-0.5">customer@smartgrid.ai</p>
                <p className="text-xs ml-0.5">customer123</p>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Signing in..." : "Sign In"}
          </Button>

          <p className="text-sm text-muted-foreground">
            {"Don't have an account? "}
            <Link href="/register" className="text-primary hover:underline">
              Register
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}