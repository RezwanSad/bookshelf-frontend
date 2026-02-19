import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { booksAPI } from '@/lib/api'
import { Trash2, ExternalLink } from 'lucide-react'
import { StarRating } from './StarRating'

interface BookDetailsDialogProps {
  book: any
  open: boolean
  onOpenChange: (open: boolean) => void
  onBookUpdated: () => void
  onBookDeleted: () => void
}

export function BookDetailsDialog({
  book,
  open,
  onOpenChange,
  onBookUpdated,
  onBookDeleted,
}: BookDetailsDialogProps) {
  const [status, setStatus] = useState(book?.status || 'want_to_read')
  const [isUpdating, setIsUpdating] = useState(false)
  const [rating, setRating] = useState(book?.rating || 0)
  const [notes, setNotes] = useState(book?.notes || '') 
  const [isDeleting, setIsDeleting] = useState(false)

  // Sync state when a different book is opened
  useEffect(() => {
    if (book) {
      setStatus(book.status || 'want_to_read')
      setRating(book.rating || 0)
      setNotes(book.notes || '')
    }
  }, [book?.id])

  if (!book) return null

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus)
    setIsUpdating(true)
    try {
      await booksAPI.updateBook(book.id, { status: newStatus })
      onBookUpdated()
    } catch (error) {
      console.error('Failed to update status:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleRatingChange = async (newRating: number) => {
    setRating(newRating)
    setIsUpdating(true)
    try {
      await booksAPI.updateBook(book.id, { rating: newRating })
      onBookUpdated()
    } catch (error) {
      console.error('Failed to update rating:', error)
    } finally {
      setIsUpdating(false)
    }
  }

const handleNotesChange = async (newNotes: string) => {
  setNotes(newNotes)
  // Debounce the save to avoid too many API calls
}

const handleNotesSave = async () => {
  setIsUpdating(true)
  try {
    await booksAPI.updateBook(book.id, { notes })
    onBookUpdated()
  } catch (error) {
    console.error('Failed to update notes:', error)
  } finally {
    setIsUpdating(false)
  }
}

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to remove this book from your shelf?')) {
      return
    }

    setIsDeleting(true)
    try {
      await booksAPI.deleteBook(book.id)
      onBookDeleted()
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to delete book:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl pr-8">{book.title}</DialogTitle>
          <DialogDescription className="text-base">
            {book.author || 'Unknown Author'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-[200px,1fr] gap-6 mt-4">
          {/* Left Column - Book Cover */}
          <div className="flex flex-col items-center space-y-4">
            {book.cover_image ? (
              <img
                src={book.cover_image}
                alt={book.title}
                className="w-full h-auto rounded-lg shadow-lg"
              />
            ) : (
              <div className="w-full aspect-[2/3] bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg shadow-lg flex items-center justify-center p-4">
                <p className="text-center text-slate-600 text-sm font-medium">
                  No cover available
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Book Details */}
          <div className="space-y-6">
            {/* Status Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Reading Status
              </label>
              <Select value={status} onValueChange={handleStatusChange} disabled={isUpdating}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="want_to_read">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                      Want to Read
                    </div>
                  </SelectItem>
                  <SelectItem value="reading">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      Currently Reading
                    </div>
                  </SelectItem>
                  <SelectItem value="read">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      Already Read
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              {isUpdating && (
                <p className="text-xs text-slate-500">Updating...</p>
              )}
            </div>

            {/* Rating Section */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Your Rating
              </label>
              <StarRating 
                rating={rating} 
                onRatingChange={handleRatingChange}
                size="lg"
              />
              {rating === 0 && (
                <p className="text-xs text-slate-500">Click to rate this book</p>
              )}
            </div>

            {/* Notes Section */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Your Notes
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={handleNotesSave}
                placeholder="Write your thoughts, review, or notes about this book..."
                className="min-h-[120px] resize-none"
              />
              <p className="text-xs text-slate-500">
                Notes save automatically when you click outside
              </p>
            </div>

            {/* ISBN */}
            {book.isbn && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-1">ISBN</h3>
                <p className="text-sm text-slate-600">{book.isbn}</p>
              </div>
            )}

            {/* Description */}
            {book.description && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-1">Description</h3>
                <p className="text-sm text-slate-600 leading-relaxed max-h-48 overflow-y-auto">
                  {book.description}
                </p>
              </div>
            )}

            {/* Google Books Link */}
            {book.google_volume_id && (
              <div>
                <a
                  href={`https://books.google.com/books?id=${book.google_volume_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  View on Google Books
                </a>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 border-t space-y-2">
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {isDeleting ? 'Removing...' : 'Remove from Shelf'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
