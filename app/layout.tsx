import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Mundial 2026 — Dashboard de Predicción',
  description: 'Dashboard de análisis y predicción de partidos para el Mundial 2026',
}

function ApiKeyWarningBanner() {
  const hasKey = Boolean(process.env.FOOTBALL_API_KEY)
  if (hasKey) return null

  return (
    <div className="bg-yellow-600 text-yellow-950 text-sm font-medium px-4 py-2 text-center">
      ⚠️ FOOTBALL_API_KEY no está configurada. Define esta variable en tu archivo .env.local
      para poder consultar datos reales de la API.
    </div>
  )
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <ApiKeyWarningBanner />
        {children}
      </body>
    </html>
  )
}
