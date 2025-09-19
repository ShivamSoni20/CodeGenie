import { ChatInterface } from '@/components/chat/chat-interface'

export default function Chat() {
  return (
    <div className="h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] -m-4 md:-m-8">
      <ChatInterface 
        className="h-full"
        title="Code Genie Assistant"
        placeholder="Message Code Genie..."
        onContractGenerated={(code, description) => {
          // Save contract to localStorage
          const savedContracts = JSON.parse(localStorage.getItem('savedContracts') || '[]')
          const newContract = {
            id: Date.now().toString(),
            name: `AI Chat Generated - ${new Date().toLocaleDateString()}`,
            type: 'AI Chat Generated',
            description: description,
            sourceCode: code,
            createdAt: new Date().toISOString()
          }
          
          savedContracts.push(newContract)
          localStorage.setItem('savedContracts', JSON.stringify(savedContracts))
          
          // Dispatch event for contracts list to pick up
          window.dispatchEvent(new CustomEvent('contractGenerated', {
            detail: newContract
          }))
        }}
      />
    </div>
  )
}
