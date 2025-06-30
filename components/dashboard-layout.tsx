"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Vote, LogOut, Calendar, FileCheck, Users, CheckCircle } from "lucide-react"
import Link from "next/link"

interface DashboardUser {
  epic: string
  name: string
  role: "voter" | "admin"
  verificationStatus?: string
}

interface DashboardLayoutProps {
  children: React.ReactNode
  user: DashboardUser
}

export function DashboardLayout({ children, user }: DashboardLayoutProps) {
  const handleLogout = () => {
    localStorage.removeItem("user")
    window.location.href = "/"
  }

  const getNavItems = () => {
    if (user.role === "admin") {
      return [
        { href: "/dashboard", icon: Calendar, label: "Polling Events" },
        { href: "/dashboard/candidate-approvals", icon: Users, label: "Candidate Approvals" },
        { href: "/dashboard/voter-verification", icon: FileCheck, label: "Voter Verification" },
        { href: "/dashboard/results", icon: CheckCircle, label: "Results" },
      ]
    } else {
      return [
        { href: "/dashboard", icon: Calendar, label: "Active Polls" },
        { href: "/dashboard/verification", icon: FileCheck, label: "Verification" },
        { href: "/dashboard/candidate-application", icon: Users, label: "Candidate Application" },
        { href: "/dashboard/my-votes", icon: Vote, label: "My Votes" },
      ]
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50">
      {/* Header */}
      <div className="w-full h-2 bg-gradient-to-r from-orange-500 via-white to-green-600"></div>

      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-orange-500 to-green-600 rounded-full">
                <Vote className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-orange-600 via-gray-800 to-green-600 bg-clip-text text-transparent">
                  Voteseva Dashboard
                </h1>
                <p className="text-sm text-gray-600">{user.role === "admin" ? "Admin Panel" : "Voter Portal"}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="font-medium text-gray-800">{user.name}</p>
                <p className="text-sm text-gray-600">
                  {user.epic} • {user.role === "admin" ? "Administrator" : "Voter"}
                  {user.verificationStatus && (
                    <span
                      className={`ml-2 px-2 py-1 rounded-full text-xs ${
                        user.verificationStatus === "verified"
                          ? "bg-green-100 text-green-800"
                          : user.verificationStatus === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {user.verificationStatus}
                    </span>
                  )}
                </p>
              </div>
              <Button onClick={handleLogout} variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Navigation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {getNavItems().map((item) => (
                  <Link key={item.href} href={item.href}>
                    <Button variant="ghost" className="w-full justify-start hover:bg-orange-50">
                      <item.icon className="h-4 w-4 mr-2" />
                      {item.label}
                    </Button>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">{children}</div>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full h-2 bg-gradient-to-r from-orange-500 via-white to-green-600"></div>
    </div>
  )
}
