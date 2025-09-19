import { usePrivy } from '@privy-io/react-auth'
import { Sparkles, Zap, Shield, Code, ArrowRight, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const features = [
  {
    icon: Code,
    title: 'AI-Powered Generation',
    description: 'Generate secure smart contracts using advanced AI with real-world examples from the web.'
  },
  {
    icon: Zap,
    title: 'Somnia Blockchain',
    description: 'Deploy directly on Somnia testnet with built-in wallet integration and explorer links.'
  },
  {
    icon: Shield,
    title: 'Security First',
    description: 'All generated contracts follow best practices with comprehensive security measures.'
  }
]

const contractTypes = [
  'Token Contracts (ERC-20)',
  'Escrow Contracts',
  'Voting & Governance',
  'Staking & Rewards',
  'NFT Collections',
  'DeFi Protocols'
]

export function LandingPage() {
  const { login, ready, authenticated } = usePrivy()

  const handleGetStarted = () => {
    if (authenticated) {
      // User is already authenticated, redirect to dashboard
      window.location.href = '/'
    } else {
      // Trigger login
      login()
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-blue-100 bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-blue-100 p-2">
                <Sparkles className="h-6 w-6 text-blue-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">Code Genie</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                className="text-blue-600 hover:bg-blue-50"
                onClick={handleGetStarted}
              >
                {authenticated ? 'Go to Dashboard' : 'Sign In'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl text-center">
          <Badge className="mb-6 bg-blue-100 text-blue-700 border-blue-200">
            Powered by AI • Built for Somnia
          </Badge>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Generate Smart Contracts
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
              with AI Power
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
            Create secure, production-ready smart contracts in seconds using AI. 
            Deploy instantly on Somnia blockchain with built-in best practices.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              onClick={handleGetStarted}
              size="lg"
              className="bg-blue-600 text-white hover:bg-blue-700 font-semibold px-8 py-6 text-lg shadow-lg"
              disabled={!ready}
            >
              {ready ? (
                <>
                  {authenticated ? 'Go to Dashboard' : 'Get Started Free'}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              ) : (
                'Loading...'
              )}
            </Button>
            
            <div className="flex items-center gap-2 text-gray-500">
              <CheckCircle className="h-4 w-4" />
              <span>No credit card required</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-blue-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Code Genie?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The most advanced smart contract generator with AI-powered security and optimization
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-white border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="rounded-lg bg-blue-100 p-3 w-fit mb-4">
                    <feature.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <CardTitle className="text-gray-900 text-xl">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600 text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contract Types Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Generate Any Contract Type
            </h2>
            <p className="text-xl text-gray-600">
              From simple tokens to complex DeFi protocols - AI handles it all
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            {contractTypes.map((type, index) => (
              <div key={index} className="flex items-center gap-3 p-4 rounded-lg bg-blue-50 border border-blue-100">
                <CheckCircle className="h-5 w-5 text-blue-600 shrink-0" />
                <span className="text-gray-900 font-medium">{type}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-blue-50">
        <div className="container mx-auto max-w-4xl text-center">
          <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 p-8 md:p-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Build the Future?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of developers using AI to create secure smart contracts on Somnia blockchain.
            </p>
            
            <Button
              onClick={handleGetStarted}
              size="lg"
              className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-6 text-lg shadow-lg"
              disabled={!ready}
            >
              {ready ? (
                <>
                  {authenticated ? 'Go to Dashboard' : 'Start Building Now'}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              ) : (
                'Loading...'
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-blue-100 py-8 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="rounded-lg bg-blue-100 p-2">
                <Sparkles className="h-5 w-5 text-blue-600" />
              </div>
              <span className="text-gray-900 font-bold">Code Genie</span>
            </div>
            
            <div className="flex items-center gap-6 text-gray-600">
              <span>Built on Somnia Blockchain</span>
              <span>•</span>
              <span>Powered by AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}