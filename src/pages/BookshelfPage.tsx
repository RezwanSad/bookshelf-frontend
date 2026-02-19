import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'
import { booksAPI } from '@/lib/api'
import { Bookshelf } from '@/components/Bookshelf'
import { AddBookDialog } from '@/components/AddBookDialog'
import { BookDetailsDialog } from '@/components/BookDetailsDialog'
import { Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function BookshelfPage() {
  const { user, logout } = useAuth()
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<string | null>(null)
  const [selectedBook, setSelectedBook] = useState<any>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  const fetchBooks = async () => {
    setIsLoading(true)
    try {
      const response = await booksAPI.getBooks()
      setBooks(response.data)
    } catch (error) {
      console.error('Error fetching books:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBooks()
  }, [])

  const handleBookClick = (book: any) => {
    setSelectedBook(book)
    setIsSheetOpen(true)
  }

  const handleBookUpdated = () => {
    fetchBooks()
  }

  const handleBookDeleted = () => {
    fetchBooks()
    setIsSheetOpen(false)
  }
  
  const navigate = useNavigate()

  const filteredBooks = filter
    ? books.filter((book: any) => book.status === filter)
    : books

  const counts = {
    want_to_read: books.filter((b: any) => b.status === 'want_to_read').length,
    reading: books.filter((b: any) => b.status === 'reading').length,
    read: books.filter((b: any) => b.status === 'read').length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-slate-50">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 px-3 sm:px-4 py-3 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">📚 My Bookshelf</h1>
            {user && <p className="text-xs sm:text-sm text-slate-600">Welcome, {user.name}!</p>}
          </div>
          <div className="flex gap-2 flex-wrap w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => navigate('/recommendations')}
              className="gap-1 text-xs sm:text-sm flex-1 sm:flex-none"
              size="sm"
            >
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Get </span>Recs
            </Button>
            <AddBookDialog onBookAdded={fetchBooks} />
            <Button variant="outline" onClick={logout} size="sm" className="text-xs sm:text-sm">
              Logout
            </Button>
          </div>
        </div>
      </nav>

      {/* Filters */}
      <div className="bg-white border-b border-slate-200 px-3 sm:px-4 py-3">
        <div className="max-w-7xl mx-auto">
          <div className="flex gap-2 items-center overflow-x-auto pb-1 -mb-1 scrollbar-hide">
            <span className="text-xs sm:text-sm font-medium text-slate-700 shrink-0">Filter:</span>
            <Button
              variant={filter === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(null)}
              className="shrink-0 text-xs"
            >
              All ({books.length})
            </Button>
            <Button
              variant={filter === 'want_to_read' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('want_to_read')}
              className="shrink-0 text-xs"
            >
              <div className="w-2 h-2 rounded-full bg-blue-300 mr-1.5" />
              <span className="hidden sm:inline">Want to Read </span>({counts.want_to_read})
            </Button>
            <Button
              variant={filter === 'reading' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('reading')}
              className="shrink-0 text-xs"
            >
              <div className="w-2 h-2 rounded-full bg-yellow-300 mr-1.5" />
              <span className="hidden sm:inline">Reading </span>({counts.reading})
            </Button>
            <Button
              variant={filter === 'read' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('read')}
              className="shrink-0 text-xs"
            >
              <div className="w-2 h-2 rounded-full bg-green-300 mr-1.5" />
              <span className="hidden sm:inline">Read </span>({counts.read})
            </Button>
          </div>
        </div>
      </div>

      {/* Bookshelf */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 md:p-8">
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-slate-500">Loading your bookshelf...</p>
          </div>
        ) : (
          <Bookshelf books={filteredBooks} onBookClick={handleBookClick} />
        )}
      </main>

      {/* Book Details Sheet */}
      <BookDetailsDialog
        book={selectedBook}
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        onBookUpdated={handleBookUpdated}
        onBookDeleted={handleBookDeleted}
      />
    </div>
  )
}