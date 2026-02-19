import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { booksAPI } from '@/lib/api'
import { Plus } from 'lucide-react'

interface AddBookDialogProps {
  onBookAdded: () => void
}

export function AddBookDialog({ onBookAdded }: AddBookDialogProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isAdding, setIsAdding] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    setIsSearching(true)
    try {
      const response = await booksAPI.searchGoogleBooks(searchQuery)
      setSearchResults(response.data.books || [])
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleAddBook = async (book: any) => {
    setIsAdding(true)
    try {
      await booksAPI.addBook({
        title: book.title,
        author: book.authors?.join(', ') || 'Unknown',
        isbn: book.isbn,
        cover_image: book.cover_image,
        description: book.description,
        google_volume_id: book.volume_id,
        status: 'want_to_read'
      })
      
      onBookAdded()
      setOpen(false)
      setSearchQuery('')
      setSearchResults([])
    } catch (error) {
      console.error('Add book error:', error)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          Add Book
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add a Book</DialogTitle>
          <DialogDescription>
            Search for books using Google Books API
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search by title, author, or ISBN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={isSearching}>
              {isSearching ? 'Searching...' : 'Search'}
            </Button>
          </div>

          {searchResults.length > 0 && (
            <div className="space-y-3">
              {searchResults.map((book, index) => (
                <div
                  key={index}
                  className="flex gap-4 p-3 border rounded-lg hover:bg-slate-50"
                >
                  {book.cover_image && (
                    <img
                      src={book.cover_image}
                      alt={book.title}
                      className="w-16 h-24 object-cover rounded"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold">{book.title}</h4>
                    <p className="text-sm text-slate-600">
                      {book.authors?.join(', ') || 'Unknown Author'}
                    </p>
                    {book.published_date && (
                      <p className="text-xs text-slate-500 mt-1">
                        Published: {book.published_date}
                      </p>
                    )}
                  </div>
                  <Button
                    onClick={() => handleAddBook(book)}
                    disabled={isAdding}
                    size="sm"
                  >
                    Add
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
