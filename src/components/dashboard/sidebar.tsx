import { useState } from "react"
import { usePrivy } from '@privy-io/react-auth'
import { Code, FileText, Settings, LogOut, Sparkles, Wallet, MessageCircle } from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

const navigation = [
  { title: "Generator", url: "/", icon: Code },
  { title: "My Contracts", url: "/contracts", icon: FileText },
  { title: "AI Chat", url: "/chat", icon: MessageCircle },
  { title: "Settings", url: "/settings", icon: Settings },
]

export function AppSidebar() {
  const { user, logout } = usePrivy()
  const location = useLocation()
  const currentPath = location.pathname

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/'
    return currentPath.startsWith(path)
  }

  const getNavClass = (path: string) => cn(
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
    "hover:bg-blue-50 hover:text-blue-700",
    isActive(path) 
      ? "bg-blue-100 text-blue-700 border border-blue-200"
      : "text-gray-600 hover:text-blue-700"
  )

  return (
    <Sidebar className="border-r border-blue-100 bg-white w-60">
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex h-16 items-center border-b border-blue-100 px-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-100 p-2">
              <Sparkles className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                Code Genie
              </h1>
            </div>
          </div>
        </div>

        <SidebarContent className="flex-1 px-3 py-4">
          <SidebarGroup>
            <SidebarGroupLabel className="mb-2 text-xs font-semibold text-gray-500">
              Navigation
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {navigation.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild className="h-10">
                      <NavLink 
                        to={item.url}
                        className={getNavClass(item.url)}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* Footer */}
        <div className="border-t border-blue-100 p-3">
          {user && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 px-2 py-1">
                <Wallet className="h-4 w-4 text-gray-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate text-gray-700">
                    {user.wallet?.address ? 
                      `${user.wallet.address.slice(0, 6)}...${user.wallet.address.slice(-4)}` :
                      user.email?.address || 'Connected'
                    }
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <ThemeToggle />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="h-8 w-8 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Sidebar>
  )
}