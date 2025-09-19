import { ContractGenerator } from '@/components/dashboard/contract-generator'
import { Card, CardContent } from '@/components/ui/card'

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Amazing Centered Header */}
      <div className="text-center py-8 md:py-12 mb-6 md:mb-8 px-4">
        <div className="inline-flex flex-col md:flex-row items-center gap-3 md:gap-4 mb-6">
          <div className="p-2 md:p-3 bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl md:rounded-2xl shadow-lg">
            <div className="w-6 h-6 md:w-8 md:h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-blue-600 font-bold text-lg md:text-xl">✨</span>
            </div>
          </div>
          <div>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 bg-clip-text text-transparent">
              Code Genie
            </h1>
            <div className="h-0.5 md:h-1 w-16 md:w-24 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full mx-auto mt-1 md:mt-2"></div>
          </div>
        </div>
        <h2 className="text-xl md:text-2xl lg:text-3xl font-semibold text-gray-800 mb-3">
          AI Smart Contract Generator
        </h2>
        <p className="text-base md:text-lg text-gray-600 max-w-xl md:max-w-2xl mx-auto leading-relaxed px-4">
          Transform your ideas into production-ready smart contracts using advanced AI technology.
          <br className="hidden md:block" />
          <span className="text-blue-600 font-medium"> Powered by real-world examples and best practices.</span>
        </p>
        
        {/* Stats or badges */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 mt-6 md:mt-8 px-4">
          <div className="bg-white rounded-lg px-3 md:px-4 py-2 shadow-sm border border-blue-100">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs md:text-sm font-medium text-gray-700">AI Ready</span>
            </div>
          </div>
          <div className="bg-white rounded-lg px-3 md:px-4 py-2 shadow-sm border border-blue-100">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-xs md:text-sm font-medium text-gray-700">Somnia Network</span>
            </div>
          </div>
          <div className="bg-white rounded-lg px-3 md:px-4 py-2 shadow-sm border border-blue-100">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-xs md:text-sm font-medium text-gray-700">Secure & Fast</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Contract Generator */}
      <div className="pb-12">
        <ContractGenerator />
      </div>
    </div>
  )
}
