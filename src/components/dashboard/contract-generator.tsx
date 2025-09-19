import { useState, useEffect } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { Sparkles, Copy, ExternalLink, Code, Download, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { CONTRACT_TYPE_LABELS, walletService } from '@/lib/blockchain'
import { AIMLService } from '@/lib/aiml-service'
import { WebCrawler } from '@/lib/web-crawler'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

const EXAMPLE_DESCRIPTIONS = [
  {
    type: 'Token Contract',
    text: "Create an ERC-20 token called 'MyToken' with symbol 'MTK', total supply of 1 million tokens, and include burn functionality."
  },
  {
    type: 'Escrow Contract',
    text: "Build an escrow contract where buyer deposits funds, seller delivers goods, and funds are released after buyer confirms receipt."
  },
  {
    type: 'Voting Contract',
    text: "Design a voting contract for community proposals where each address can vote once, voting lasts 7 days, and requires minimum quorum of 10%."
  },
  {
    type: 'Staking Contract',
    text: "Create a staking contract where users can stake tokens for 30 days and earn 5% APY rewards paid in the same token."
  },
]

export function ContractGenerator() {
  const [description, setDescription] = useState('')
  const [contractType, setContractType] = useState<string>('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedCode, setGeneratedCode] = useState<string>('')
  const { toast } = useToast()
  const { user, ready } = usePrivy()


  const handleGenerate = async () => {
    if (!description.trim() || !contractType) {
      toast({
        title: "Missing Information",
        description: "Please select a contract type and provide a description.",
        variant: "destructive",
      })
      return
    }

    // Check if API key is available
    const apiKey = AIMLService.getApiKey()
    if (!apiKey) {
      toast({
        title: "AIML API Key Required",
        description: "Please set VITE_AIML_API_KEY in your .env file. Check .env.example for reference.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    
    try {
      // Get contract examples from web crawling
      const examples = await WebCrawler.crawlContractExamples(contractType)
      
      // Generate contract using AIML API
      const result = await AIMLService.generateSmartContract(
        description, 
        contractType,
        examples
      )
      
      if (result.success && result.code) {
        setGeneratedCode(result.code)
        toast({
          title: "Contract Generated Successfully!",
          description: "Your smart contract has been generated. You can now view, copy, or download it.",
        })

        // Dispatch event for contracts list to pick up
        window.dispatchEvent(new CustomEvent('contractGenerated', {
          detail: { description, contractType, sourceCode: result.code }
        }))
        
        // Clear form
        setDescription('')
        setContractType('')
      } else {
        throw new Error(result.error || 'Failed to generate contract')
      }
      
    } catch (error) {
      console.error('Generation failed:', error)
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Please try again later.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleExampleClick = (example: string) => {
    setDescription(example)
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode)
    toast({
      title: "Copied to Clipboard",
      description: "Smart contract code copied to clipboard",
    })
  }

  const handleDownload = () => {
    const blob = new Blob([generatedCode], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${contractType.replace(' ', '')}.sol`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleSaveContract = () => {
    // Save contract to localStorage for persistence
    const savedContracts = JSON.parse(localStorage.getItem('savedContracts') || '[]')
    const newContract = {
      id: Date.now().toString(),
      name: `${contractType} - ${new Date().toLocaleDateString()}`,
      type: contractType,
      description: description,
      sourceCode: generatedCode,
      createdAt: new Date().toISOString()
    }
    
    savedContracts.push(newContract)
    localStorage.setItem('savedContracts', JSON.stringify(savedContracts))
    
    // Dispatch event for contracts list to pick up
    window.dispatchEvent(new CustomEvent('contractGenerated', {
      detail: newContract
    }))
    
    toast({
      title: "Contract Saved Successfully!",
      description: "Your contract has been saved and can be viewed in the Contracts page.",
    })
  }


  return (
    <div className="space-y-4 md:space-y-6">

      <Card className="bg-gradient-card shadow-card border-border/50">
        <CardHeader className="pb-4 md:pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="rounded-lg bg-gradient-primary p-2 w-fit">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg md:text-xl">AI Smart Contract Generator</CardTitle>
              <CardDescription className="text-sm md:text-base mt-1">
                Describe your contract requirements and let AI generate Solidity code using web examples.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            {/* Contract Type Selection */}
            <div className="space-y-2">
              <Label htmlFor="contract-type" className="text-sm font-medium">Contract Type</Label>
              <Select value={contractType} onValueChange={setContractType}>
                <SelectTrigger className="bg-background/50 h-10">
                  <SelectValue placeholder="Select a contract type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(CONTRACT_TYPE_LABELS).map((label) => (
                    <SelectItem key={label} value={label}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Generate Button - Mobile positioning */}
            <div className="flex items-end lg:hidden">
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !description.trim() || !contractType}
                variant="gradient"
                className="w-full h-10"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Code className="h-4 w-4 mr-2" />
                    Generate
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Description Input */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">Contract Description</Label>
            <Textarea
              id="description"
              placeholder="Describe what you want your smart contract to do..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px] md:min-h-[120px] bg-background/50 resize-none text-sm md:text-base"
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              {description.length}/500 characters
            </p>
          </div>

          {/* Generate Button - Desktop positioning */}
          <div className="hidden lg:block">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !description.trim() || !contractType}
              variant="gradient"
              className="w-full"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Generating Smart Contract...
                </>
              ) : (
                <>
                  <Code className="h-4 w-4 mr-2" />
                  Generate Smart Contract
                </>
              )}
            </Button>
          </div>

          {/* Generated Contract Display */}
          {generatedCode && (
              <div className="space-y-4 pt-4 border-t border-border/50">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Generated Contract</Label>
                  <div className="flex gap-2">
                    <Button onClick={handleSaveContract} variant="default" size="sm" className="bg-green-600 hover:bg-green-700">
                      <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                      </svg>
                      Save
                    </Button>
                    <Button onClick={handleCopyCode} variant="outline" size="sm">
                      <Copy className="h-4 w-4 mr-1" />
                      Copy
                    </Button>
                    <Button onClick={handleDownload} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              
              <div className="relative">
                <Dialog>
                  <DialogTrigger asChild>
                    <div className="bg-gray-900 dark:bg-gray-800 rounded-lg p-4 max-h-48 overflow-hidden cursor-pointer group">
                      <pre className="text-sm text-gray-100 dark:text-gray-200 overflow-hidden">
                        <code>{generatedCode.slice(0, 300)}...</code>
                      </pre>
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="secondary" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          View Full Code
                        </Button>
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[80vh]">
                    <DialogHeader>
                      <DialogTitle>Generated Smart Contract</DialogTitle>
                    </DialogHeader>
                    <div className="bg-gray-900 dark:bg-gray-800 rounded-lg p-4 overflow-auto max-h-[60vh]">
                      <pre className="text-sm text-gray-100 dark:text-gray-200">
                        <code>{generatedCode}</code>
                      </pre>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Example Descriptions */}
      <Card className="bg-gradient-card shadow-card border-border/50">
        <CardHeader className="pb-4 md:pb-6">
          <CardTitle className="text-base md:text-lg">Example Descriptions</CardTitle>
          <CardDescription className="text-sm">
            Click on any example to auto-fill the description field
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {EXAMPLE_DESCRIPTIONS.map((example, index) => (
              <div
                key={index}
                onClick={() => handleExampleClick(example.text)}
                className="p-3 md:p-4 rounded-lg border border-border/50 bg-background/30 hover:bg-accent/50 cursor-pointer transition-all duration-200 group"
              >
                <div className="flex items-start justify-between gap-2 md:gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {example.type}
                    </p>
                    <p className="text-xs md:text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      {example.text}
                    </p>
                  </div>
                  <Copy className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0 mt-0.5" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}