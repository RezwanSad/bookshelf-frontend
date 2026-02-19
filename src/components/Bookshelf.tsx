import { BookCard } from './BookCard'

interface Book {
  id: number
  title: string
  author: string
  status: string
  cover_image?: string
  rating?: number
  notes?: string 
}

interface BookshelfProps {
  books: Book[]
  onBookClick: (book: Book) => void
}

export function Bookshelf({ books, onBookClick }: BookshelfProps) {
  return (
    <div>
      {books.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📚</div>
          <p className="text-slate-500 text-xl font-medium">Your bookshelf is empty</p>
          <p className="text-slate-400 text-sm mt-2">Add some books to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {books.map((book) => (
            <BookCard
              key={book.id}
              id={book.id}
              title={book.title}
              author={book.author || 'Unknown'}
              cover_image={book.cover_image}
              status={book.status}
              rating={book.rating}
              notes={book.notes}
              onClick={() => onBookClick(book)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
