import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from '../components/common/Header'
import Footer from '../components/common/Footer'
import ContactBar from '../components/common/ContactBar'
import MobileMenu from '../components/common/MobileMenu'
import CartDrawer from '../components/products/CartDrawer'
import CategoryMenu from '../components/products/CategoryMenu'
import ChatWidget from '../components/chat/ChatWidget'

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <Header
        onOpenCart={() => setCartOpen(true)}
        onOpenCategories={() => setCategoriesOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
      />
      <main className="flex-1 pb-16 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <ContactBar />

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <CategoryMenu open={categoriesOpen} onClose={() => setCategoriesOpen(false)} />
      <ChatWidget />
    </div>
  )
}
