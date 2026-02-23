import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Layout from './components/Layout'
import AuthView from './components/AuthView'
import OptimizerView from './components/OptimizerView'
import { Loader2 } from 'lucide-react'

function App() {
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [missingEnv, setMissingEnv] = useState(false)

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY

    if (!url || !key) {
      setMissingEnv(true)
      setLoading(false)
      return
    }

    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
  }

  const handleAuthSuccess = (_user: any) => {
    // Session is updated automatically by onAuthStateChange
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sand-light">
        <Loader2 className="animate-spin text-terracotta" size={48} />
      </div>
    )
  }

  if (missingEnv) {
    return (
      <Layout user={null} onLogout={() => { }}>
        <div className="max-w-2xl mx-auto mt-20 text-center">
          <div className="card border-t-4 border-terracotta">
            <h2 className="text-2xl font-bold mb-4 text-navy">Configuración Requerida</h2>
            <p className="text-text-muted mb-6 leading-relaxed">
              Para poner en marcha la Academia de Prompts, necesitamos conectar con Supabase.
              Por favor, crea un archivo <code className="bg-sand px-1 rounded">.env</code> en el directorio raíz con las siguientes variables:
            </p>
            <div className="bg-navy text-sand p-4 rounded text-left font-mono text-sm mb-6">
              VITE_SUPABASE_URL=tu_url_de_supabase<br />
              VITE_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
            </div>
            <p className="text-xs text-text-muted italic">
              Una vez configuradas, reinicia el servidor de desarrollo para activar la autenticación y el sistema de cuotas.
            </p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout user={session?.user} onLogout={handleLogout}>
      {!session ? (
        <AuthView onAuthSuccess={handleAuthSuccess} />
      ) : (
        <OptimizerView user={session.user} />
      )}
    </Layout>
  )
}

export default App
