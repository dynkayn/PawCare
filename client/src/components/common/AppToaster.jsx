import { useEffect } from 'react'
import toast, { ToastBar, Toaster, useToasterStore } from 'react-hot-toast'
import { X } from 'lucide-react'
import { notify } from '../../utils/notify'

const MAX_VISIBLE = 3
const OFFLINE_ID = 'offline'

// Khung thong bao toan trang: toi da 3 cai cung luc, co nut hanh dong va nut dong
export default function AppToaster() {
  const { toasts } = useToasterStore()

  useEffect(() => {
    toasts
      .filter((t) => t.visible && t.id !== OFFLINE_ID)
      .slice(MAX_VISIBLE)
      .forEach((t) => toast.dismiss(t.id))
  }, [toasts])

  // Bao khi mat mang va khi co mang tro lai
  useEffect(() => {
    function onOffline() {
      notify.error('Bạn đang mất kết nối mạng', { id: OFFLINE_ID, duration: Infinity })
    }
    function onOnline() {
      notify.success('Đã có mạng trở lại', { id: OFFLINE_ID, duration: 3000 })
    }
    if (!window.navigator.onLine) onOffline()
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  return (
    <Toaster
      position="top-center"
      containerStyle={{ top: 84 }}
      containerClassName="md:!top-[120px]" // man hinh lon co them thanh thong tin phia tren menu
      toastOptions={{
        duration: 3500,
        error: { duration: 5000, iconTheme: { primary: '#DC2626', secondary: '#fff' } },
        success: { iconTheme: { primary: '#0F6472', secondary: '#fff' } },
        style: {
          maxWidth: 440,
          padding: '10px 10px 10px 16px',
          borderRadius: 16,
          border: '1px solid #EADCC3',
          boxShadow: '0 12px 32px -8px rgba(12, 65, 75, 0.28)',
          color: '#0C414B',
          fontSize: 14,
          fontWeight: 600,
        },
      }}
    >
      {(t) => (
        <ToastBar toast={t}>
          {({ icon, message }) => (
            <>
              {icon}
              {message}
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.dismiss(t.id)
                    t.action.onClick()
                  }}
                  className="shrink-0 rounded-full bg-forest-50 px-3 py-1.5 text-xs font-bold text-forest-700 transition hover:bg-forest-100"
                >
                  {t.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => toast.dismiss(t.id)}
                aria-label="Đóng thông báo"
                className="ml-1 shrink-0 rounded-full p-1.5 text-ink-500 transition hover:bg-ink-100 hover:text-ink-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </ToastBar>
      )}
    </Toaster>
  )
}
