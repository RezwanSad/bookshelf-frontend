import { BookSpine } from './BookSpine'

interface Book {
  id: number
  title: string
  author: string
  status: string
  cover_image?: string
}

interface BookshelfProps {
  books: Book[]
  onBookClick: (book: Book) => void
}

export function Bookshelf({ books, onBookClick }: BookshelfProps) {
  // Group books into shelves (8 books per shelf)
  const booksPerShelf = 8
  const shelves: Book[][] = []
  
  for (let i = 0; i < books.length; i += booksPerShelf) {
    shelves.push(books.slice(i, i + booksPerShelf))
  }

  return (
    <div className="space-y-12">
      {shelves.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500 text-lg">Your bookshelf is empty</p>
          <p className="text-slate-400 text-sm mt-2">Add some books to get started!</p>
        </div>
      ) : (
        shelves.map((shelf, shelfIndex) => (
          <div key={shelfIndex} className="relative">
            {/* Books */}
            <div className="flex gap-1 items-end justify-start px-8 pb-4">
              {shelf.map((book) => (
                <BookSpine
                  key={book.id}
                  id={book.id}
                  title={book.title}
                  author={book.author || 'Unknown'}
                  status={book.status}
                  onClick={() => onBookClick(book)}
                />
              ))}
            </div>
            
            {/* Shelf wood */}
            <div className="h-3 bg-gradient-to-b from-amber-700 to-amber-900 rounded-sm shadow-md" />
            <div className="h-1 bg-amber-950 rounded-sm" />
          </div>
        ))
      )}
    </div>
  )
}
