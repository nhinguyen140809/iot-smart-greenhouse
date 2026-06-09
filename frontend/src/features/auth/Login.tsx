import axios from 'axios'
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card } from '@leafygreen-ui/card'
import Button from '@leafygreen-ui/button'
import TextInput from '@leafygreen-ui/text-input'
import { PasswordInput } from '@leafygreen-ui/password-input'
import { Select, Option } from '@leafygreen-ui/select'
import { TechLabel } from '../../shared/components/ui/TechLabel'
import { login } from '../../services'

export const Login: React.FC = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'admin' | 'viewer'>('admin')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await login({ username, password, role })
      navigate('/')
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.error ||
            'Authentication failed. Please check your credentials.'
        )
      } else {
        setError('An unexpected error occurred. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-136px)] items-center justify-center bg-[radial-gradient(circle_at_top_right,rgba(0,237,100,0.05),transparent),radial-gradient(circle_at_bottom_left,rgba(0,108,250,0.05),transparent)]">
      <Card className="w-full max-w-[420px]">
        <div className="mb-8 text-center">
          <TechLabel className="mb-2">Identity &amp; Access</TechLabel>
          <h2 className="text-[2rem]">System Login</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Enter your credentials to access the SmartAgri dashboard
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-md border-l-[3px] border-edge-error bg-surface-error p-2.5 text-sm font-medium text-content-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <TextInput
              label="Username"
              placeholder="e.g. admin_user"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="mb-6">
            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-6">
            <Select
              className="[&_button]:w-full"
              label="Access Level"
              value={role}
              onChange={(value) => setRole(value as 'admin' | 'viewer')}
              allowDeselect={false}
            >
              <Option value="admin">Administrator (Full Control)</Option>
              <Option value="viewer">Viewer (Read Only)</Option>
            </Select>
          </div>

          <div className="mt-8">
            <Button
              type="submit"
              variant="primary"
              size="large"
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </Button>
          </div>
        </form>

        <div className="mt-8 text-center">
          <p className="mb-4 text-sm text-content-secondary">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-mongo-green">
              Register here
            </Link>
          </p>
          <p className="text-[10px] text-content-secondary">
            Secured by AES-256 Encryption • SmartAgri IoT Platform
          </p>
        </div>
      </Card>
    </div>
  )
}
