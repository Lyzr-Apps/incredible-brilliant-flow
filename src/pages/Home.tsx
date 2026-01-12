import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import {
  Search,
  Copy,
  CheckCircle2,
  XCircle,
  Loader2,
  MapPin,
  Building2,
  Mail,
  Linkedin,
  Users,
  AlertCircle
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// =============================================================================
// TypeScript Interfaces (from REAL test response)
// =============================================================================

interface Lead {
  name: string
  job_title: string
  company: string
  email: string
  linkedin_url: string
  location: string
  email_verified: boolean
}

interface LeadFinderResult {
  leads: Lead[]
  total_count: number
  search_query: string
  error_message?: string
}

interface LeadFinderResponse extends NormalizedAgentResponse {
  result: LeadFinderResult
}

// =============================================================================
// Agent Configuration
// =============================================================================

const AGENT_ID = '6964a7acc57d451439d55eb1'

// =============================================================================
// Header Component
// =============================================================================

function AppHeader() {
  return (
    <header className="border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center gap-3">
          <Users className="h-8 w-8" />
          <div>
            <h1 className="text-2xl font-bold">Apollo Lead Finder</h1>
            <p className="text-sm text-blue-100">Discover verified leads instantly</p>
          </div>
        </div>
      </div>
    </header>
  )
}

// =============================================================================
// Empty State Component
// =============================================================================

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="bg-blue-50 rounded-full p-6 mb-6">
        <Search className="h-16 w-16 text-blue-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Search for Companies to Discover Leads
      </h2>
      <p className="text-gray-600 max-w-md mb-8">
        Enter a company name or domain to find verified contact information for decision makers
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl w-full">
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-700">Sample Lead</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm font-semibold text-gray-900">Sarah Chen</p>
            <p className="text-xs text-gray-600">VP of Sales</p>
            <p className="text-xs text-gray-600">TechCorp</p>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Mail className="h-3 w-3" />
              <span>sarah.chen@techcorp.com</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-700">Sample Lead</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm font-semibold text-gray-900">Michael Rodriguez</p>
            <p className="text-xs text-gray-600">Head of Marketing</p>
            <p className="text-xs text-gray-600">Acme Inc</p>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Mail className="h-3 w-3" />
              <span>m.rodriguez@acme.com</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// =============================================================================
// Loading Skeleton Component
// =============================================================================

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="overflow-hidden">
          <CardHeader className="space-y-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-9 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// =============================================================================
// Lead Card Component
// =============================================================================

function LeadCard({ lead }: { lead: Lead }) {
  const [copied, setCopied] = useState(false)

  const copyEmail = () => {
    navigator.clipboard.writeText(lead.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200 border-gray-200">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-bold text-gray-900 mb-1">
              {lead.name}
            </CardTitle>
            <p className="text-sm text-gray-600 font-medium">{lead.job_title}</p>
          </div>
          {lead.email_verified ? (
            <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Verified
            </Badge>
          ) : (
            <Badge variant="secondary" className="bg-gray-100 text-gray-600">
              <XCircle className="h-3 w-3 mr-1" />
              Unverified
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <Building2 className="h-4 w-4 text-blue-600 flex-shrink-0" />
          <span className="font-medium">{lead.company}</span>
        </div>

        {lead.location && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <span>{lead.location}</span>
          </div>
        )}

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Mail className="h-4 w-4 text-blue-600 flex-shrink-0" />
              <span className="text-sm text-gray-700 truncate">{lead.email}</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={copyEmail}
              className="flex-shrink-0 h-8 px-3"
            >
              {copied ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>

          {lead.linkedin_url && (
            <a
              href={lead.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Linkedin className="h-4 w-4 text-blue-600 flex-shrink-0" />
              <span className="text-sm text-blue-700 font-medium">View LinkedIn Profile</span>
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// =============================================================================
// Main Home Component
// =============================================================================

export default function Home() {
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<LeadFinderResponse | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()

    if (!searchInput.trim()) return

    setLoading(true)
    setHasSearched(true)

    try {
      const result = await callAIAgent(searchInput.trim(), AGENT_ID)

      if (result.success) {
        setResponse(result.response as LeadFinderResponse)
      } else {
        setResponse({
          status: 'error',
          result: {
            leads: [],
            total_count: 0,
            search_query: searchInput.trim(),
            error_message: result.error || 'Failed to fetch leads'
          }
        } as LeadFinderResponse)
      }
    } catch (error) {
      setResponse({
        status: 'error',
        result: {
          leads: [],
          total_count: 0,
          search_query: searchInput.trim(),
          error_message: 'Network error occurred'
        }
      } as LeadFinderResponse)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <AppHeader />

      <main className="container mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="max-w-3xl mx-auto mb-12">
          <Card className="shadow-xl border-blue-100">
            <CardContent className="pt-6">
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Enter company name or domain..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={loading}
                    className="pl-10 h-12 text-base border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={loading || !searchInput.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="h-5 w-5 mr-2" />
                      Find Leads
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        <div className="max-w-6xl mx-auto">
          {loading && <LoadingSkeleton />}

          {!loading && !hasSearched && <EmptyState />}

          {!loading && hasSearched && response && (
            <>
              {response.status === 'error' || response.result.error_message ? (
                <Alert variant="destructive" className="max-w-2xl mx-auto">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {response.result.error_message || 'An error occurred while fetching leads'}
                  </AlertDescription>
                </Alert>
              ) : response.result.leads.length > 0 ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        Search Results
                      </h2>
                      <p className="text-sm text-gray-600 mt-1">
                        Found {response.result.total_count} lead{response.result.total_count !== 1 ? 's' : ''} for "{response.result.search_query}"
                      </p>
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 px-3 py-1">
                      {response.result.total_count} Total
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {response.result.leads.map((lead, index) => (
                      <LeadCard key={index} lead={lead} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-16">
                  <div className="bg-gray-100 rounded-full p-6 inline-flex mb-4">
                    <Search className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Leads Found
                  </h3>
                  <p className="text-gray-600 max-w-md mx-auto">
                    No leads were found for "{response.result.search_query}". Try searching for a different company.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
