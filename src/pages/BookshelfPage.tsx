import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'
import { booksAPI } from '@/lib/api'
import { Bookshelf } from '@/components/Bookshelf'
import { AddBookDialog } from '@/components/AddBookDialog'
import { Badge } from '@/components/ui/badge'

export default function BookshelfPage() {
  const { user, logout } = useAuth()
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<string | null>(null)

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
    // TODO: Open book details sheet
    console.log('Book clicked:', book)
  }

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
      <nav className="bg-white border-b border-slate-200 px-4 py-3 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">📚 My Bookshelf</h1>
            {user && <p className="text-sm text-slate-600">Welcome back, {user.name}!</p>}
          </div>
          <div className="flex gap-3">
            <AddBookDialog onBookAdded={fetchBooks} />
            <Button variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </nav>

      {/* Filters */}
      <div className="bg-white border-b border-slate-200 px-4 py-4">
        <div className="max-w-7xl mx-auto flex gap-3 items-center">
          <span className="text-sm font-medium text-slate-700">Filter:</span>
          <Button
            variant={filter === null ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(null)}
          >
            All ({books.length})
          </Button>
          <Button
            variant={filter === 'want_to_read' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('want_to_read')}
          >
            Want to Read ({counts.want_to_read})
          </Button>
          <Button
            variant={filter === 'reading' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('reading')}
          >
            Reading ({counts.reading})
          </Button>
          <Button
            variant={filter === 'read' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('read')}
          >
            Read ({counts.read})
          </Button>
        </div>
      </div>

      {/* Bookshelf */}
      <main className="max-w-7xl mx-auto p-8">
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-slate-500">Loading your bookshelf...</p>
          </div>
        ) : (
          <Bookshelf books={filteredBooks} onBookClick={handleBookClick} />
        )}
      </main>
    </div>
  )
}