import { useState, useEffect } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { 
  Copy, 
  ExternalLink, 
  Eye, 
  FileText,
  Code2,
  Loader2,
  Download
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { CONTRACT_TYPE_LABELS, walletService } from '@/lib/blockchain'

interface GeneratedContract {
  id: string;
  name: string;
  description: string;
  contractType: string;
  sourceCode: string;
  createdAt: Date;
}

const STORAGE_KEY = 'savedContracts';

export function ContractsList() {
  const [contracts, setContracts] = useState<GeneratedContract[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = usePrivy()
  const { toast } = useToast()

  const loadContracts = () => {
    try {
      setLoading(true)
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsedContracts = JSON.parse(stored).map((contract: any) => ({
          ...contract,
          createdAt: new Date(contract.createdAt)
        }))
        setContracts(parsedContracts)
      } else {
        setContracts([])
      }
    } catch (error) {
      console.error('Failed to load contracts:', error)
      toast({
        title: "Failed to Load Contracts",
        description: "Please try refreshing the page.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadContracts()
  }, [])

  // Listen for new contracts
  useEffect(() => {
    const handleContractGenerated = (event: any) => {
      const contractData = event.detail
      const newContract: GeneratedContract = {
        id: contractData.id || Date.now().toString(),
        name: contractData.name || `${contractData.type || contractData.contractType} Contract`,
        description: contractData.description,
        contractType: contractData.type || contractData.contractType,
        sourceCode: contractData.sourceCode,
        createdAt: new Date(contractData.createdAt || Date.now())
      }

      // Reload contracts from localStorage to get the most up-to-date list
      loadContracts()
    }
    
    window.addEventListener('contractGenerated', handleContractGenerated)
    return () => window.removeEventListener('contractGenerated', handleContractGenerated)
  }, [])

  const handleCopyCode = async (sourceCode: string) => {
    await navigator.clipboard.writeText(sourceCode)
    toast({
      title: "Code Copied",
      description: "Smart contract code copied to clipboard.",
    })
  }

  const handleOpenRemix = (sourceCode: string) => {
    // Download instead since Remix URL was removed
    const blob = new Blob([sourceCode], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'contract.sol'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast({
      title: "Contract Downloaded",
      description: "Contract saved to your device for Remix IDE.",
    })
  }

  const handleDownload = (contract: GeneratedContract) => {
    const blob = new Blob([contract.sourceCode], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${contract.contractType.replace(' ', '')}.sol`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const deleteContract = (contractId: string) => {
    const updated = contracts.filter(c => c.id !== contractId)
    setContracts(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    toast({
      title: "Contract Deleted",
      description: "Contract removed from your local storage.",
    })
  }

  if (loading) {
    return (
      <Card className="bg-gradient-card shadow-card border-border/50">
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading your contracts...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (contracts.length === 0) {
    return (
      <Card className="bg-gradient-card shadow-card border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Contracts Yet</h3>
          <p className="text-muted-foreground">
            Generate your first smart contract to get started!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">My Generated Contracts</h2>
        <Badge variant="secondary" className="bg-primary/10 text-primary">
          {contracts.length} {contracts.length === 1 ? 'Contract' : 'Contracts'}
        </Badge>
      </div>

      <div className="grid gap-4">
        {contracts.map((contract) => (
          <Card key={contract.id} className="bg-gradient-card shadow-card border-border/50 hover:shadow-elevated transition-all duration-300">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    <Code2 className="h-5 w-5" />
                    {contract.name}
                  </CardTitle>
                  <CardDescription className="text-sm">
                    {contract.description}
                  </CardDescription>
                  <p className="text-xs text-muted-foreground">
                    Created: {contract.createdAt.toLocaleDateString()} at {contract.createdAt.toLocaleTimeString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {contract.contractType}
                  </Badge>
                  <Badge variant="secondary" className="bg-blue-500/10 text-blue-600">
                    AI Generated
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopyCode(contract.sourceCode)}
                  className="flex items-center gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy Code
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(contract)}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenRemix(contract.sourceCode)}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  For Remix
                </Button>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Deploy Guide
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Deploy {contract.name} to Somnia</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="bg-gradient-primary rounded-lg p-4 text-primary-foreground">
                        <h4 className="font-semibold mb-2">Deployment Steps</h4>
                        <ol className="text-sm space-y-2 opacity-90">
                          <li>1. Open contract in Remix IDE</li>
                          <li>2. Compile with Solidity 0.8.0+</li>
                          <li>3. Configure Somnia Testnet in wallet</li>
                          <li>4. Deploy with constructor parameters</li>
                          <li>5. Verify deployment on explorer</li>
                        </ol>
                      </div>
                      <div className="space-y-3">
                        <h4 className="font-medium">Network Configuration:</h4>
                        <div className="bg-muted p-3 rounded text-sm font-mono">
                          <div>Network: Somnia Testnet</div>
                          <div>RPC: https://dream-rpc.somnia.network</div>
                          <div>Chain ID: 50311</div>
                          <div>Symbol: STT</div>
                          <div>Explorer: https://somnia-testnet.socialscan.io</div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => {
                              navigator.clipboard.writeText(`Network: Somnia Testnet
RPC: https://dream-rpc.somnia.network
Chain ID: 50311
Symbol: STT
Explorer: https://somnia-testnet.socialscan.io`)
                              toast({
                                title: "Config Copied",
                                description: "Network settings copied to clipboard"
                              })
                            }}
                            className="flex-1"
                          >
                            Copy Config
                          </Button>
                          <Button
                            onClick={() => handleOpenRemix(contract.sourceCode)}
                            className="flex-1"
                          >
                            Open in Remix
                          </Button>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      View Code
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[80vh]">
                    <DialogHeader>
                      <DialogTitle>{contract.name}</DialogTitle>
                    </DialogHeader>
                    <div className="bg-gray-900 dark:bg-gray-800 rounded-lg p-4 overflow-auto max-h-[60vh]">
                      <pre className="text-sm text-gray-100 dark:text-gray-200">
                        <code>{contract.sourceCode}</code>
                      </pre>
                    </div>
                  </DialogContent>
                </Dialog>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteContract(contract.id)}
                  className="ml-auto"
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}