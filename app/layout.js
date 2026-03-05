import './globals.css'

export const metadata = {
  title: 'Acadeno Chatbot',
  description: 'Intelligent RAG-based assistant for Acadeno Technologies',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
