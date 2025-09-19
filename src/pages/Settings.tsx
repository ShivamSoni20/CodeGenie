import { usePrivy } from '@privy-io/react-auth'
import { User, Wallet, Settings as SettingsIcon } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/ui/theme-toggle'

export default function Settings() {
  const { user, logout } = usePrivy()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Settings
        </h1>
        <p className="text-gray-600 mt-2">
          Manage your account and preferences
        </p>
      </div>

      <div className="grid gap-6">
        {/* Account Information */}
        <Card className="bg-gradient-card shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Account Information
            </CardTitle>
            <CardDescription>
              Your account details and connection status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {user?.email && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Email</span>
                <Badge variant="secondary">{user.email.address}</Badge>
              </div>
            )}
            
            {user?.wallet && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Wallet Address</span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {`${user.wallet.address.slice(0, 6)}...${user.wallet.address.slice(-4)}`}
                </Badge>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Network</span>
              <Badge variant="outline">Somnia Testnet</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="bg-gradient-card shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              Preferences
            </CardTitle>
            <CardDescription>
              Customize your experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Theme</p>
                <p className="text-xs text-muted-foreground">Toggle between light and dark mode</p>
              </div>
              <ThemeToggle />
            </div>
          </CardContent>
        </Card>

        {/* Blockchain Information */}
        <Card className="bg-gradient-card shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Blockchain Configuration
            </CardTitle>
            <CardDescription>
              Network and contract details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium">Network Name</p>
                <p className="text-muted-foreground">Somnia Testnet</p>
              </div>
              <div>
                <p className="font-medium">Chain ID</p>
                <p className="text-muted-foreground">50311</p>
              </div>
              <div>
                <p className="font-medium">RPC URL</p>
                <p className="text-muted-foreground text-xs break-all">
                  https://dream-rpc.somnia.network
                </p>
              </div>
              <div>
                <p className="font-medium">Explorer</p>
                <a 
                  href="https://somnia-testnet.socialscan.io" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline text-xs break-all"
                >
                  somnia-testnet.socialscan.io
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card className="bg-gradient-card shadow-card border-border/50">
          <CardHeader>
            <CardTitle>Account Actions</CardTitle>
            <CardDescription>
              Manage your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={logout}
              variant="destructive"
              className="w-full md:w-auto"
            >
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}