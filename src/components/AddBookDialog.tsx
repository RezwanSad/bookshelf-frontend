import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { booksAPI } from '@/lib/api'

interface AddBookDialogProps {
  onBookAdded: () => void
}

export function AddBookDialog({ onBookAdded }: AddBookDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedStatuses, setSelectedStatuses] = useState<{ [key: number]: string }>({})

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    setIsSearching(true)
    try {
      const response = await booksAPI.searchGoogleBooks(searchQuery)
      setSearchResults(response.data.books || [])
      
      // Initialize all statuses to 'want_to_read'
      const initialStatuses: { [key: number]: string } = {}
      response.data.books.forEach((_: any, index: number) => {
        initialStatuses[index] = 'want_to_read'
      })
      setSelectedStatuses(initialStatuses)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleStatusChange = (index: number, status: string) => {
    setSelectedStatuses(prev => ({
      ...prev,
      [index]: status
    }))
  }

  const handleAddBook = async (book: any, index: number) => {
    try {
      await booksAPI.addBook({
        title: book.title,
        author: book.author || book.authors?.join(', ') || 'Unknown',
        isbn: book.isbn,
        cover_image: book.cover_image,
        description: book.description,
        google_volume_id: book.google_volume_id || book.volume_id,
        categories: book.categories || [],
        status: selectedStatuses[index] || 'want_to_read'
      })
      
      onBookAdded()
      setIsOpen(false)
      setSearchQuery('')
      setSearchResults([])
      setSelectedStatuses({})
    } catch (error) {
      console.error('Add book error:', error)
    }
  }

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} size="sm" className="text-xs sm:text-sm flex-1 sm:flex-none">
        + Add
      </Button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] sm:max-h-[80vh] overflow-y-auto">
        <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
          <div className="flex justify-between items-center gap-2">
            <h2 className="text-lg sm:text-2xl font-bold">Add a Book</h2>
            <Button variant="outline" onClick={() => setIsOpen(false)} size="sm">
              Close
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder="Search by title, author, or ISBN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="text-sm"
            />
            <Button onClick={handleSearch} disabled={isSearching} size="sm" className="sm:w-auto">
              {isSearching ? 'Searching...' : 'Search'}
            </Button>
          </div>

          {searchResults.length > 0 && (
            <div className="space-y-3">
              {searchResults.map((book, index) => (
                <div
                  key={index}
                  className="flex gap-4 p-4 border rounded-lg hover:bg-slate-50"
                >
                  {book.cover_image && (
                    <img
                      src={book.cover_image}
                      alt={book.title}
                      className="w-20 h-28 object-cover rounded shadow-sm"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-lg">{book.title}</h4>
                    <p className="text-sm text-slate-600">
                      {book.author || book.authors?.join(', ') || 'Unknown Author'}
                    </p>
                    {book.published_date && (
                      <p className="text-xs text-slate-500 mt-1">
                        Published: {book.published_date}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2 items-end">
                    <Select
                      value={selectedStatuses[index] || 'want_to_read'}
                      onValueChange={(value) => handleStatusChange(index, value)}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="want_to_read">Want to Read</SelectItem>
                        <SelectItem value="reading">Currently Reading</SelectItem>
                        <SelectItem value="read">Already Read</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Button
                      onClick={() => handleAddBook(book, index)}
                      size="sm"
                      className="w-full"
                    >
                      Add to Shelf
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {searchResults.length === 0 && searchQuery && !isSearching && (
            <div className="text-center py-8 text-slate-500">
              No results found. Try a different search term.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}