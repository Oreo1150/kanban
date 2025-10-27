import './globals.css'

export const metadata = {
  title: 'Kanban System - ระบบจัดการสตอกบรรจุภัณฑ์',
  description: 'Web Application for Packaging Stock Management Using Kanban System',
}

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className="antialiased bg-gray-50">
        {children}
      </body>
    </html>
  )
}