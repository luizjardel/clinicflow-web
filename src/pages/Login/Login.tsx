
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Moon, Sun, Plus } from 'lucide-react'

import medicine from '../../assets/images/medicine.svg'
import { login, getUserRole } from '../../services/authService'

interface LoginProps {
  darkMode: boolean
  onToggleTheme: () => void
}

interface ApiErrorResponse {
  message?: string
}

function Login({ darkMode, onToggleTheme }: LoginProps) {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await login({ email, password })

      const role = getUserRole(response.accessToken)

      if (!role) {
        throw new Error('Não foi possível identificar o perfil do usuário.')
      }

      sessionStorage.setItem('clinicflow_token', response.accessToken)

      setSuccess('Autenticação realizada com sucesso!')
      setPassword('')

      const destination =
        role === 'ADMIN' ? '/admin' : '/recepcionista'

      navigate(destination, { replace: true })
    } catch (err) {
      sessionStorage.removeItem('clinicflow_token')

      if (axios.isAxiosError<ApiErrorResponse>(err)) {
        const message = err.response?.data?.message

        setError(
          message || 'Não foi possível entrar. Verifique suas credenciais.'
        )
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Ocorreu um erro inesperado. Tente novamente.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main
      className={`min-h-screen min-h-dvh w-full transition-colors duration-300 ${
        darkMode ? 'bg-[#0B1730]' : 'bg-slate-100'
      }`}
    >
      <div className="grid min-h-screen min-h-dvh w-full grid-cols-1 md:grid-cols-[0.9fr_1.1fr] lg:grid-cols-2">

        {/* Painel esquerdo */}
        <section
          className={`relative hidden min-h-dvh flex-col justify-between overflow-hidden p-8 transition-colors duration-300 sm:p-10 md:flex md:p-8 lg:p-12 xl:p-16 ${
            darkMode
              ? 'bg-[#102B59] text-white'
              : 'bg-[#EAF1FC] text-[#102B59]'
          }`}
        >
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Plus size={27} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              ClinicFlow
            </span>
          </div>

          <div className="relative z-10 mt-10">
            <h2 className="max-w-xl text-3xl font-bold leading-tight lg:text-4xl xl:text-5xl">
              Cuidar bem começa com uma boa gestão.
            </h2>

            <p
              className={`mt-5 max-w-lg text-sm leading-7 lg:text-base ${
                darkMode ? 'text-blue-100' : 'text-slate-600'
              }`}
            >
              Uma plataforma para simplificar a gestão clínica e conectar
              profissionais de saúde aos seus pacientes.
            </p>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center py-4">
            <img
              src={medicine}
              alt="Ilustração de profissionais da saúde"
              className="h-auto max-h-[42vh] w-full max-w-xl object-contain"
            />
          </div>

          <p
            className={`relative z-10 text-xs ${
              darkMode ? 'text-blue-200' : 'text-slate-500'
            }`}
          >
            ClinicFlow © 2026. Todos os direitos reservados.
          </p>
        </section>

        {/* Painel direito */}
        <section
          className={`relative flex min-h-dvh flex-col justify-center px-6 py-20 transition-colors duration-300 sm:px-10 md:px-8 lg:px-12 xl:px-20 ${
            darkMode
              ? 'bg-[#142440] text-white'
              : 'bg-white text-slate-900'
          }`}
        >
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={darkMode ? 'Ativar tema claro' : 'Ativar tema escuro'}
            className={`absolute right-6 top-6 rounded-lg p-2 transition-colors sm:right-8 sm:top-8 ${
              darkMode
                ? 'text-blue-300 hover:bg-[#203654]'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {darkMode ? <Sun size={22} /> : <Moon size={22} />}
          </button>

          {/* Logo para celular */}
          <div className="mb-12 flex items-center gap-3 md:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Plus size={27} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              ClinicFlow
            </span>
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="mb-9">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Bem-vindo de volta!
              </h1>

              <p
                className={`mt-3 text-sm sm:text-base ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Entre com suas credenciais para continuar.
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="email"
                  className={`mb-2 block text-sm font-medium ${
                    darkMode ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  E-mail
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="seu@email.com"
                  className={`w-full rounded-lg border px-4 py-3.5 outline-none transition-colors ${
                    darkMode
                      ? 'border-[#304563] bg-[#0B1730] text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                      : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className={`mb-2 block text-sm font-medium ${
                    darkMode ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  Senha
                </label>

                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Digite sua senha"
                  className={`w-full rounded-lg border px-4 py-3.5 outline-none transition-colors ${
                    darkMode
                      ? 'border-[#304563] bg-[#0B1730] text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                      : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
                  }`}
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className={`rounded-lg px-4 py-3 text-sm ${
                    darkMode
                      ? 'bg-red-950/50 text-red-300'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {error}
                </p>
              )}

              {success && (
                <p
                  role="status"
                  className={`rounded-lg px-4 py-3 text-sm ${
                    darkMode
                      ? 'bg-emerald-950/50 text-emerald-300'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {success}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>

            <p
              className={`mt-10 text-center text-xs ${
                darkMode ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              ClinicFlow © 2026. Todos os direitos reservados.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Login
