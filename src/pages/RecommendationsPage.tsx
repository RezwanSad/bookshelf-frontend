import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/lib/auth-context'
import { useNavigate } from 'react-router-dom'
import { recommendationsAPI, booksAPI } from '@/lib/api'
import { BookOpen, TrendingUp, Plus, ArrowLeft, Star } from 'lucide-react'

export default function RecommendationsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [clusterAnalysis, setClusterAnalysis] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [basedOnCount, setBasedOnCount] = useState(0)
  const [addingBook, setAddingBook] = useState<number | null>(null)

  useEffect(() => {
    fetchRecommendations()
    fetchClusterAnalysis()
  }, [])

  const fetchRecommendations = async () => {
    setIsLoading(true)
    try {
      const response = await recommendationsAPI.getPersonalizedRecommendations(12)
      setRecommendations(response.data.recommendations || [])
      setBasedOnCount(response.data.based_on || 0)
    } catch (error) {
      console.error('Error fetching recommendations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchClusterAnalysis = async () => {
    try {
      const response = await recommendationsAPI.getClusterAnalysis()
      setClusterAnalysis(response.data)
    } catch (error) {
      console.error('Error fetching cluster analysis:', error)
    }
  }

  const handleAddBook = async (book: any, index: number) => {
    setAddingBook(index)
    try {
      await booksAPI.addBook({
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        cover_image: book.cover_image,
        description: book.description,
        google_volume_id: book.google_volume_id,
        categories: book.categories || [],
        status: 'want_to_read'
      })
      setRecommendations(prev => prev.filter((_, i) => i !== index))
    } catch (error) {
      console.error('Error adding book:', error)
    } finally {
      setAddingBook(null)
    }
  }

  const statusLabel: Record<string, string> = {
    read: 'Read',
    reading: 'Reading',
    want_to_read: 'Want to Read',
  }

  const statusColor: Record<string, string> = {
    read: 'bg-green-500',
    reading: 'bg-yellow-500',
    want_to_read: 'bg-blue-500',
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-slate-50">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 px-3 sm:px-4 py-3 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
            <Button variant="ghost" size="sm" onClick={() => navigate('/bookshelf')} className="shrink-0">
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="text-xs sm:text-sm">Back</span>
            </Button>
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">📚 Recommendations</h1>
              {user && <p className="text-xs sm:text-sm text-slate-600">Personalized for you</p>}
            </div>
          </div>
          <Button variant="outline" onClick={logout} size="sm" className="text-xs sm:text-sm self-end sm:self-auto">Logout</Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">

        {/* Reading Patterns */}
        {clusterAnalysis && clusterAnalysis.total_books > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Your Reading Patterns
              </CardTitle>
              <CardDescription>
                {clusterAnalysis.total_books} books · avg rating{' '}
                {clusterAnalysis.average_rating
                  ? <><Star className="w-3 h-3 inline fill-yellow-400 text-yellow-400" /> {clusterAnalysis.average_rating}</>
                  : 'not rated yet'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* By Status */}
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">By reading status</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(clusterAnalysis.by_status || {}).map(([status, data]: [string, any]) => (
                      <span
                        key={status}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-sm font-medium ${statusColor[status] || 'bg-slate-500'}`}
                      >
                        {statusLabel[status] || status}
                        <span className="bg-white/30 rounded-full px-1.5 text-xs">{data.count}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* By Author */}
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">Authors you read</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(clusterAnalysis.by_author || {}).map(([author, data]: [string, any]) => (
                      <span
                        key={author}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-sm"
                      >
                        {author}
                        {data.count > 1 && (
                          <span className="bg-slate-300 rounded-full px-1.5 text-xs">{data.count}</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Recommended For You
            </CardTitle>
            <CardDescription>
              {basedOnCount > 0
                ? `Based on ${basedOnCount} books you've rated highly or finished reading`
                : 'Rate some books or mark them as read to get personalized recommendations'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-slate-500">Finding the perfect books for you...</p>
              </div>
            ) : recommendations.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg font-medium">No recommendations yet</p>
                <p className="text-slate-400 text-sm mt-2">
                  Add books to your shelf, rate them, and mark some as read to get personalized recommendations!
                </p>
                <Button onClick={() => navigate('/bookshelf')} className="mt-4">
                  Go to Bookshelf
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recommendations.map((book, index) => (
                  <div
                    key={index}
                    className="border rounded-lg p-4 hover:shadow-lg transition-shadow flex gap-3"
                  >
                    {book.cover_image && (
                      <img
                        src={book.cover_image}
                        alt={book.title}
                        className="w-14 h-20 object-cover rounded shrink-0"
                      />
                    )}
                    <div className="flex-1 flex flex-col gap-2">
                      <div>
                        <h3 className="font-semibold line-clamp-2 leading-snug">{book.title}</h3>
                        <p className="text-sm text-slate-600 line-clamp-1">{book.author || 'Unknown Author'}</p>
                      </div>
                      {book.published_date && (
                        <Badge variant="outline" className="text-xs w-fit">
                          {book.published_date}
                        </Badge>
                      )}
                      <Button
                        onClick={() => handleAddBook(book, index)}
                        disabled={addingBook === index}
                        size="sm"
                        className="w-full mt-auto"
                      >
                        {addingBook === index ? 'Adding...' : (
                          <><Plus className="w-4 h-4 mr-2" />Add to Shelf</>
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
