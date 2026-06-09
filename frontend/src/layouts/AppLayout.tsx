import React from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { PageContainer } from '../shared/components/layout'

export const AppLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-teal-gray bg-forest-black py-8 text-center text-sm text-silver-teal">
        <PageContainer>
          <p>
            © {new Date().getFullYear()} SmartAgri IoT. MongoDB-inspired design.
          </p>
        </PageContainer>
      </footer>
    </div>
  )
}
