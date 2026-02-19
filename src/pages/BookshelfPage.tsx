import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"

export default function BookshelfPage() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">My Bookshelf</h1>
            {user && <p className="text-sm text-slate-600">Welcome, {user.name}!</p>}
          </div>
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>
      </nav>
      
      <main className="max-w-6xl mx-auto p-4">
        <Card>
          <CardHeader>
            <CardTitle>Your Books</CardTitle>
            <CardDescription>Manage your personal book collection</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">Book list coming soon...</p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
