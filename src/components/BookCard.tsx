import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Star } from 'lucide-react'

interface BookCardProps {
  id: number
  title: string
  author: string
  cover_image?: string
  status?: string
  rating?: number  
  notes?: string
  onClick?: () => void
}

export function BookCard({ id, title, author, cover_image, status, rating, notes, onClick }: BookCardProps) {  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'read':
        return 'bg-green-500'
      case 'reading':
        return 'bg-yellow-500'
      case 'want_to_read':
        return 'bg-blue-500'
      default:
        return 'bg-slate-500'
    }
  }

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'read':
        return 'Read'
      case 'reading':
        return 'Reading'
      case 'want_to_read':
        return 'Want to Read'
      default:
        return 'Unknown'
    }
  }

  return (
    <div
      className="group cursor-pointer transition-all duration-300 hover:scale-105"
      onClick={onClick}
    >
      {/* Book Cover */}
      <div className="relative w-40 h-60 rounded-lg shadow-lg overflow-hidden bg-gradient-to-br from-slate-200 to-slate-300">
        {cover_image ? (
          <img
            src={cover_image}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4">
            <div className="text-center">
              <p className="font-bold text-slate-700 text-sm line-clamp-3">{title}</p>
              <p className="text-xs text-slate-500 mt-2">{author}</p>
            </div>
          </div>
        )}
        
        {/* Status Badge */}
        {status && (
          <div className="absolute top-2 right-2">
            <Badge className={cn("text-white text-xs", getStatusColor(status))}>
              {getStatusText(status)}
            </Badge>
          </div>
        )}

        {/* Rating Pill */}
        {rating && rating > 0 && (
          <div className="absolute bottom-2 left-2">
            <span className="flex items-center gap-1 bg-black/70 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              {rating}
            </span>
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <p className="text-white text-sm font-medium px-4 text-center">
            Click for details
          </p>
        </div>
      </div>

      {/* Book Info Below Cover */}
      <div className="mt-2 w-40">
        <p className="font-semibold text-sm text-slate-900 line-clamp-2">{title}</p>
        <p className="text-xs text-slate-600 line-clamp-1">{author}</p>
        {notes && (
          <div className="mt-1">
            <p className="text-xs text-slate-500 line-clamp-2 italic">
              "{notes}"
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
