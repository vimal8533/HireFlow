import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRecruitment } from '../../hooks/useRecruitment'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const navigate = useNavigate()
  const { showToast } = useRecruitment()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setNotice(null)
    if (!email.trim() || !password) {
      setError('Email and password are required.')
      return
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setError(null)
    setNotice(
      'Real authentication is not connected yet. Use Candidate Demo or Admin Demo below to preview the portal.',
    )
  }

  const handleCandidateDemo = () => {
    showToast('Entered Candidate Demo view')
    navigate('/candidate/jobs')
  }

  const handleAdminDemo = () => {
    showToast('Entered Admin Demo view')
    navigate('/admin')
  }

  return (
    <div className="p-gutter-lg lg:p-gutter-xl rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg">Sign in to HireFlow</h1>
        <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Recruitment portal preview. Backend authentication is not connected yet.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
        {error && (
          <p role="alert" className="text-body-sm text-light-error dark:text-dark-error">
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="p-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-body-sm text-light-on-surface dark:text-dark-on-surface"
          >
            {notice}
          </p>
        )}

        <label className="flex flex-col gap-1 text-label-sm">
          <span>Email *</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="px-3 py-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
          />
        </label>

        <label className="flex flex-col gap-1 text-label-sm">
          <span>Password *</span>
          <div className="relative flex items-center">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3 py-2 pr-10 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-0"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </label>

        <button
          type="submit"
          className="w-full py-2 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-medium transition-opacity duration-state-change ease-state-change hover:opacity-90"
        >
          Sign In
        </button>
      </form>

      <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
        <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Demo Entry (no authentication)
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={handleCandidateDemo}
            className="py-2 px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
          >
            Candidate Demo
          </button>
          <button
            type="button"
            onClick={handleAdminDemo}
            className="py-2 px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
          >
            Admin Demo
          </button>
        </div>
      </div>

      <p className="text-body-sm text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Looking for a role?{' '}
        <Link to="/register" className="text-light-primary dark:text-dark-primary hover:underline">
          Register as a candidate
        </Link>
      </p>
    </div>
  )
}
