import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { setAccessToken } from '@/lib/authToken'
import { apiClient } from '@/lib/apiClient'

export function LoginPage() {
  const nav = useNavigate()
  const loc = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await apiClient.post<{ accessToken: string }>('/api/Auth/login', {
        username,
        password,
      })
      setAccessToken(data.accessToken)
      toast.success('Đăng nhập thành công')
      const from = (loc.state as { from?: string } | null)?.from
      nav(from && from !== '/login' ? from : '/dashboard', { replace: true })
    } catch {
      toast.error('Sai tài khoản hoặc không kết nối được API')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-section">
      <Card className="w-full max-w-md border-border">
        <CardHeader>
          <CardTitle className="text-h2 text-primary">Đăng nhập</CardTitle>
          <p className="text-sm text-muted-foreground">
            <Link to="/" className="text-primary underline">
              Trang chủ khách
            </Link>
            {' · '}
            <Link to="/dat-lich" className="text-primary underline">
              Đặt lịch khám
            </Link>
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
            <div className="space-y-2">
              <Label className="label-uppercase">Tên đăng nhập</Label>
              <Input
                type="text"
                placeholder="Nhập tên đăng nhập"
                className="border-border"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Label className="label-uppercase">Mật khẩu</Label>
              <Input
                type="password"
                placeholder="Nhập mật khẩu"
                className="border-border"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
