import { usePrivy } from '@privy-io/react-auth'
import { Sparkles, Mail, Chrome, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function LoginPage() {
  const { login } = usePrivy()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero p-4">
      <div className="w-full max-w-md">
        <Card className="bg-gradient-card shadow-elevated border-border/50 backdrop-blur-sm">
          <CardHeader className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="rounded-2xl bg-gradient-primary p-4 shadow-glow">
                <Sparkles className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>
            <div>
              <CardTitle className="text-2xl bg-gradient-primary bg-clip-text text-transparent">
                AI Smart Contract Generator
              </CardTitle>
              <CardDescription className="text-base mt-2">
                Generate smart contracts with AI on Somnia Testnet
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => login()}
              className="w-full"
              variant="gradient"
              size="lg"
            >
              <Mail className="h-4 w-4 mr-2" />
              Login with Email
            </Button>
            
            <Button
              onClick={() => login()}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Chrome className="h-4 w-4 mr-2" />
              Login with Google
            </Button>

            <Button
              onClick={() => login()}
              variant="outline"
              className="w-full"
              size="lg"
            >
              <Wallet className="h-4 w-4 mr-2" />
              Connect Wallet
            </Button>

            <div className="text-center text-xs text-muted-foreground mt-6">
              <p>Powered by Privy • Somnia Testnet</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}