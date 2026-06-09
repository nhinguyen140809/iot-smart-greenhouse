import React from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'

export const AppLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-teal-gray bg-forest-black py-8 text-center text-sm text-cool-gray">
        <div className="page-container">
          <p>
            © {new Date().getFullYear()} SmartAgri IoT. MongoDB-inspired design.
          </p>
        </div>
      </footer>
    </div>
  )
}
