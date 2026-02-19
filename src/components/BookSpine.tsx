import { useState } from 'react'
import { cn } from '@/lib/utils'

interface BookSpineProps {
  id: number
  title: string
  author: string
  coverColor?: string
  status?: string
  onClick?: () => void
}

export function BookSpine({ id, title, author, coverColor, status, onClick }: BookSpineProps) {
  const [isHovered, setIsHovered] = useState(false)
  
  // Generate color based on title if no cover color provided
  const getBookColor = () => {
    if (coverColor) return coverColor
    
    const colors = [
      'from-red-500 to-red-700',
      'from-blue-500 to-blue-700',
      'from-green-500 to-green-700',
      'from-purple-500 to-purple-700',
      'from-orange-500 to-orange-700',
      'from-pink-500 to-pink-700',
      'from-indigo-500 to-indigo-700',
      'from-teal-500 to-teal-700',
    ]
    
    const index = title.charCodeAt(0) % colors.length
    return colors[index]
  }

  // Random book width for variety
  const width = 40 + (title.length % 30)

  return (
    <div
      className={cn(
        "relative cursor-pointer transition-all duration-300",
        "hover:-translate-y-2 hover:shadow-2xl"
      )}
      style={{ width: `${width}px` }}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Book spine */}
      <div
        className={cn(
          "h-64 rounded-sm shadow-lg",
          "bg-gradient-to-br",
          getBookColor(),
          "border-l-2 border-r-2 border-black/20",
          "relative overflow-hidden"
        )}
      >
        {/* Spine texture */}
        <div className="absolute inset-0 opacity-10">
          <div className="h-full w-full" style={{
            backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)'
          }} />
        </div>

        {/* Book title - vertical text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className="text-white font-bold text-sm px-2 whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ 
              writingMode: 'vertical-rl',
              textOrientation: 'mixed',
              maxHeight: '240px'
            }}
          >
            {title}
          </div>
        </div>

        {/* Author name at bottom */}
        <div className="absolute bottom-2 left-0 right-0">
          <div 
            className="text-white/80 text-xs text-center px-1 truncate"
            style={{ 
              writingMode: 'vertical-rl',
              textOrientation: 'mixed',
              margin: '0 auto'
            }}
          >
            {author}
          </div>
        </div>

        {/* Status indicator */}
        {status && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2">
            <div className={cn(
              "w-2 h-2 rounded-full",
              status === 'read' && 'bg-green-300',
              status === 'reading' && 'bg-yellow-300',
              status === 'want_to_read' && 'bg-blue-300'
            )} />
          </div>
        )}
      </div>

      {/* Tooltip on hover */}
      {isHovered && (
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-50 w-48">
          <div className="bg-slate-900 text-white text-xs p-2 rounded shadow-lg">
            <div className="font-semibold truncate">{title}</div>
            <div className="text-slate-300 truncate">{author}</div>
          </div>
        </div>
      )}
    </div>
  )
}
