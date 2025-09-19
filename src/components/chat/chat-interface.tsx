import { useState, useRef, useEffect } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { Send, Bot, User, Code, Loader2, Copy, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { AIMLService } from '@/lib/aiml-service'
import { walletService } from '@/lib/blockchain'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  type?: 'contract' | 'blockchain' | 'general'
  contractCode?: string
}

interface ChatInterfaceProps {
  className?: string
  title?: string
  placeholder?: string
  onContractGenerated?: (code: string, description: string) => void
}

export function ChatInterface({ 
  className = '', 
  title = 'AI Assistant',
  placeholder = 'Ask about smart contracts or Somnia blockchain...',
  onContractGenerated 
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hi! I\'m Code Genie, your AI assistant for smart contracts and Somnia blockchain. I can help you generate contracts, answer blockchain questions, and provide deployment guidance. What would you like to know?',
      timestamp: new Date(),
      type: 'general'
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { user } = usePrivy()
  const { toast } = useToast()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const determineMessageType = (userMessage: string): 'contract' | 'blockchain' | 'general' => {
    const contractKeywords = ['contract', 'solidity', 'deploy', 'token', 'escrow', 'voting', 'staking', 'generate']
    const blockchainKeywords = ['somnia', 'blockchain', 'transaction', 'wallet', 'gas', 'block', 'explorer']
    
    const lowerMessage = userMessage.toLowerCase()
    
    if (contractKeywords.some(keyword => lowerMessage.includes(keyword))) {
      return 'contract'
    }
    if (blockchainKeywords.some(keyword => lowerMessage.includes(keyword))) {
      return 'blockchain'
    }
    return 'general'
  }

  const generateResponse = async (userMessage: string, messageType: 'contract' | 'blockchain' | 'general'): Promise<string> => {
    const apiKey = AIMLService.getApiKey()
    if (!apiKey) {
      return 'Please set your AIML API key in Settings to use the AI assistant.'
    }

    let systemPrompt = ''
    let enhancedPrompt = userMessage

    switch (messageType) {
      case 'contract':
        systemPrompt = `You are a senior Solidity smart contract developer and expert on Somnia blockchain. 
        Provide concise, practical answers about smart contracts and Solidity development.
        Format responses in short paragraphs without headers or markdown formatting.
        If generating a contract, provide complete, secure Solidity code.
        Keep explanations brief and focused on implementation.`
        enhancedPrompt = `${userMessage}\n\nContext: User is working on Somnia blockchain (Chain ID: 50311, RPC: https://dream-rpc.somnia.network)`
        break
      
      case 'blockchain':
        systemPrompt = `You are a blockchain expert specializing in Somnia blockchain. 
        Provide brief, practical information about Somnia network operations.
        Format responses in short paragraphs without headers or markdown formatting.
        Focus on actionable guidance for developers and users.`
        enhancedPrompt = `${userMessage}\n\nContext: Focus on Somnia blockchain (Testnet Explorer: https://somnia-testnet.socialscan.io)`
        break
        
      default:
        systemPrompt = `You are a helpful AI assistant for blockchain and smart contract development.
        Provide clear, concise responses about Web3, blockchain, and smart contracts.
        Format responses in short paragraphs without headers or markdown formatting.
        Keep answers practical and focused.`
        break
    }

    try {
      const response = await fetch('https://api.aimlapi.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: enhancedPrompt }
          ],
          temperature: 0.3,
          max_tokens: 1500,
        }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      return data.choices[0]?.message?.content || 'Sorry, I couldn\'t generate a response. Please try again.'
    } catch (error) {
      console.error('Chat error:', error)
      return 'Sorry, I encountered an error. Please check your API key and try again.'
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const messageType = determineMessageType(userMessage.content)
      const response = await generateResponse(userMessage.content, messageType)
      
      // Check if response contains Solidity code
      const contractCodeMatch = response.match(/```solidity\n([\s\S]*?)\n```/)
      const contractCode = contractCodeMatch ? contractCodeMatch[1] : undefined

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        type: messageType,
        contractCode
      }

      setMessages(prev => [...prev, assistantMessage])

      // If contract code was generated, notify parent component
      if (contractCode && onContractGenerated) {
        onContractGenerated(contractCode, userMessage.content)
      }

    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
        type: 'general'
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast({
      title: "Code Copied",
      description: "Contract code copied to clipboard",
    })
  }

  const handleOpenRemix = (code: string) => {
    const blob = new Blob([code], { type: 'text/plain' })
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
      description: "Contract saved to your device",
    })
  }

  const formatMessage = (content: string) => {
    // Split by code blocks
    const parts = content.split(/```(\w+)?\n([\s\S]*?)\n```/)
    
    return parts.map((part, index) => {
      if (index % 3 === 2) {
        // This is code content
        const language = parts[index - 1] || 'text'
        return (
          <div key={index} className="relative my-4">
            <div className="bg-gray-900 rounded-xl p-4 overflow-x-auto border border-gray-700 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs font-medium">
                  {language === 'solidity' ? '📜 Solidity' : language}
                </Badge>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopyCode(part)}
                    className="h-7 px-2 text-xs text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg"
                  >
                    <Copy className="h-3 w-3" />
                    <span className="ml-1">Copy</span>
                  </Button>
                  {language === 'solidity' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenRemix(part)}
                      className="h-7 px-2 text-xs text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span className="ml-1">Download</span>
                    </Button>
                  )}
                </div>
              </div>
              <pre className="text-sm text-green-400 overflow-x-auto font-mono leading-relaxed">
                <code>{part}</code>
              </pre>
            </div>
          </div>
        )
      } else if (index % 3 === 0) {
        // Regular text content
        return (
          <div key={index} className="whitespace-pre-wrap">
            {part.split('\n').map((line, lineIndex) => {
              if (line.startsWith('• ')) {
                return (
                  <div key={lineIndex} className="flex items-start gap-2 my-1">
                    <span className="text-primary mt-1">•</span>
                    <span>{line.substring(2)}</span>
                  </div>
                )
              }
              return <div key={lineIndex}>{line}</div>
            })}
          </div>
        )
      }
      return null
    })
  }

  return (
    <div className={`flex flex-col h-full bg-white ${className}`}>
      {/* Chat Messages Area - ChatGPT Style */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="max-w-4xl mx-auto">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`border-b border-gray-100 ${message.role === 'assistant' ? 'bg-gray-50' : 'bg-white'}`}
              >
                <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
                  <div className="flex gap-4">
                    {/* Avatar - ChatGPT Style */}
                    <div className="flex-shrink-0">
                      {message.role === 'user' ? (
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-white" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                      )}
                    </div>
                    
                    {/* Message Content */}
                    <div className="flex-1 min-w-0">
                      {/* Message Header */}
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900">
                          {message.role === 'user' ? 'You' : 'Code Genie'}
                        </span>
                        {message.type && message.role === 'assistant' && (
                          <Badge variant="secondary" className={`text-xs ${
                            message.type === 'contract' ? 'bg-green-100 text-green-700' :
                            message.type === 'blockchain' ? 'bg-purple-100 text-purple-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {message.type === 'contract' && <Code className="h-3 w-3 mr-1" />}
                            {message.type === 'blockchain' && <span className="mr-1">⛓️</span>}
                            {message.type === 'general' && <span className="mr-1">💬</span>}
                            {message.type}
                          </Badge>
                        )}
                        <span className="text-xs text-gray-500">
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      {/* Message Text */}
                      <div className="text-gray-700 leading-relaxed">
                        {formatMessage(message.content)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Loading State - ChatGPT Style */}
            {isLoading && (
              <div className="border-b border-gray-100 bg-gray-50">
                <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900 mb-2">Code Genie</div>
                      <div className="flex items-center gap-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                        <span className="text-gray-500">Thinking...</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div ref={messagesEndRef} />
        </ScrollArea>
      </div>
      
      {/* Input Area - ChatGPT Style */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-4">
          <form onSubmit={handleSubmit} className="relative">
            {/* Main Input */}
            <div className="flex items-end gap-3 bg-white border border-gray-300 rounded-xl p-3 shadow-sm focus-within:border-gray-400 transition-colors">
              <div className="flex-1">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={placeholder}
                  disabled={isLoading}
                  className="border-0 bg-transparent p-0 text-gray-900 placeholder-gray-500 focus:ring-0 resize-none"
                  style={{ minHeight: '24px', maxHeight: '120px' }}
                />
              </div>
              <Button 
                type="submit" 
                disabled={isLoading || !input.trim()} 
                size="sm"
                className="bg-gray-900 hover:bg-gray-800 text-white rounded-lg px-3 py-2 disabled:bg-gray-300 disabled:text-gray-500 transition-colors"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2 mt-3">
              <button
                type="button"
                onClick={() => setInput('Generate a simple ERC-20 token contract')}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
              >
                🪙 Generate Token
              </button>
              <button
                type="button"
                onClick={() => setInput('How do I deploy a contract on Somnia?')}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
              >
                🚀 Deploy Guide
              </button>
              <button
                type="button"
                onClick={() => setInput('Explain Somnia blockchain features')}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
              >
                ⛓️ About Somnia
              </button>
            </div>
          </form>
          
          {/* Footer Text */}
          <div className="text-center text-xs text-gray-500 mt-3">
            Code Genie can make mistakes. Consider checking important information.
          </div>
        </div>
      </div>
    </div>
  )
}