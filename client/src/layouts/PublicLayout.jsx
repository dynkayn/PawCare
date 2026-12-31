import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from '../components/common/Header'
import Footer from '../components/common/Footer'
import ContactBar from '../components/common/ContactBar'
import MobileMenu from '../components/common/MobileMenu'
import FloatingContact from '../components/common/FloatingContact'
import CartDrawer from '../components/products/CartDrawer'
import ChatWidget from '../components/chat/ChatWidget'

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-cream-100">
      <Header onOpenCart={() => setCartOpen(true)} onOpenMenu={() => setMenuOpen(true)} />
      <main className="min-h-screen flex-1 pb-16 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <ContactBar />
      <FloatingContact />

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <ChatWidget />
    </div>
  )
}
