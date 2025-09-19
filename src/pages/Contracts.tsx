import { ContractsList } from '@/components/dashboard/contracts-list'

export default function Contracts() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Generated Contracts
        </h1>
        <p className="text-gray-600 mt-2">
          View and manage your AI-generated smart contracts
        </p>
      </div>
      
      <ContractsList />
    </div>
  )
}