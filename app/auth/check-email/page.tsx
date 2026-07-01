import Link from 'next/link'

export default function CheckEmailPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Background stars effect */}
      <div className="absolute inset-0 bg-[url('/starry-night-background.png')] opacity-20"></div>

      <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <h1 className="text-3xl font-bold text-white">Prolink</h1>
            </div>
          </div>

          {/* Success Message */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4">Verifique seu e-mail</h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Enviamos um link de confirmação para seu e-mail. Clique no link para ativar sua conta e completar seu
              perfil.
            </p>

            <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-4 mb-6">
              <p className="text-blue-300 text-sm">
                Não recebeu o e-mail? Verifique sua caixa de spam ou tente novamente em alguns minutos.
              </p>
            </div>

            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Ir para o Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
