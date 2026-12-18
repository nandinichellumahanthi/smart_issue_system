import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, BellOff, CheckCheck, MessageSquare, RefreshCw, Trash2, UserCheck, FilePlus2, X } from 'lucide-react'
import { clsx } from 'clsx'
import { api } from './api'
import { useAuth } from './auth'

export interface Notice { _id: string; title: string; message: string; type: string; complaint: string | null; read: boolean; createdAt: string }
interface Feed { items: Notice[]; unread: number }

const ICON: Record<string, typeof Bell> = { assigned: UserCheck, status: RefreshCw, comment: MessageSquare, new: FilePlus2, submitted: FilePlus2 }
const TONE: Record<string, string> = { assigned: 'bg-blue-100 text-blue-600', status: 'bg-amber-100 text-amber-600', comment: 'bg-purple-100 text-purple-600', new: 'bg-green-100 text-green-600', submitted: 'bg-green-100 text-green-600' }

export const ago = (d: string) => {
  const s = Math.max(1, Math.floor((Date.now() - new Date(d).getTime()) / 1000))
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`
  return `${Math.floor(s / 86400)} d ago`
}

export default function Notifications() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [feed, setFeed] = useState<Feed>({ items: [], unread: 0 })
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState<Notice | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const seen = useRef<Set<string> | null>(null)

  const load = useCallback(async () => {
    try {
      const f = await api<Feed>('/notifications')
      if (seen.current) {
        const fresh = f.items.find((n) => !n.read && !seen.current!.has(n._id))
        if (fresh) { setToast(fresh); setTimeout(() => setToast((t) => (t?._id === fresh._id ? null : t)), 6000) }
      }
      seen.current = new Set(f.items.map((n) => n._id))
      setFeed(f)
    } catch { /* ignore polling errors */ }
  }, [])

  // poll every 15s, refresh when the tab becomes visible again
  useEffect(() => {
    load()
    const t = setInterval(load, 15000)
    const vis = () => { if (!document.hidden) load() }
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis) }
  }, [load])

  useEffect(() => {
    const away = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', away)
    return () => document.removeEventListener('mousedown', away)
  }, [])

  const go = async (n: Notice) => {
    setOpen(false); setToast(null)
    if (!n.read) { await api(`/notifications/${n._id}/read`, { method: 'PATCH' }).catch(() => {}); load() }
    if (n.complaint) nav(`/${user?.role}/complaint/${n.complaint}`)
  }
  const readAll = async () => { await api('/notifications/read-all', { method: 'PATCH' }).catch(() => {}); load() }
  const clear = async () => { await api('/notifications', { method: 'DELETE' }).catch(() => {}); load() }

  return (
    <div ref={box} className="relative">
      <button aria-label="Notifications" onClick={() => { setOpen(!open); if (!open) load() }}
        className="relative rounded-full p-2 text-slate-200 hover:bg-white/10 hover:text-white">
        <Bell size={22} />
        {feed.unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white ring-2 ring-navy-900">{feed.unread > 9 ? '9+' : feed.unread}</span>}
      </button>

      {open && (
        <div className="pop absolute right-0 z-50 mt-3 w-[22rem] max-w-[92vw] overflow-hidden rounded-xl bg-white text-navy-900 shadow-2xl ring-1 ring-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 bg-cream-50 px-4 py-3">
            <p className="font-bold">Notifications {feed.unread > 0 && <span className="ml-1 rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">{feed.unread} new</span>}</p>
            <button aria-label="Close" onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
          </div>
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
            {feed.items.map((n) => {
              const Icon = ICON[n.type] ?? Bell
              return (
                <li key={n._id}>
                  <button onClick={() => go(n)} className={clsx('flex w-full gap-3 px-4 py-3 text-left hover:bg-cream-50', !n.read && 'bg-blue-50/60')}>
                    <span className={clsx('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full', TONE[n.type] ?? 'bg-slate-100 text-slate-500')}><Icon size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span className={clsx('block truncate text-sm', n.read ? 'font-medium' : 'font-bold')}>{n.title}</span>
                      <span className="block truncate text-xs text-slate-500">{n.message}</span>
                      <span className="text-[11px] text-slate-400">{ago(n.createdAt)}</span>
                    </span>
                    {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-royal-500" />}
                  </button>
                </li>
              )
            })}
          </ul>
          {feed.items.length === 0 && <div className="p-8 text-center text-sm text-slate-500"><BellOff className="mx-auto mb-2 text-slate-300" size={34} />You&apos;re all caught up.</div>}
          {feed.items.length > 0 && (
            <div className="flex justify-between border-t border-slate-100 px-4 py-2.5 text-sm">
              <button onClick={readAll} disabled={feed.unread === 0} className="flex items-center gap-1.5 font-medium text-royal-600 disabled:opacity-40"><CheckCheck size={16} /> Mark all read</button>
              <button onClick={clear} className="flex items-center gap-1.5 font-medium text-red-600"><Trash2 size={15} /> Clear all</button>
            </div>
          )}
        </div>
      )}

      {toast && (
        <button onClick={() => go(toast)} className="slidein fixed right-5 top-20 z-50 flex w-80 max-w-[90vw] items-start gap-3 rounded-xl border-l-4 border-gold-500 bg-white p-4 text-left text-navy-900 shadow-2xl">
          <Bell className="mt-0.5 shrink-0 text-gold-500" size={20} />
          <span className="min-w-0"><span className="block text-sm font-bold">{toast.title}</span><span className="block truncate text-xs text-slate-500">{toast.message}</span></span>
        </button>
      )}
    </div>
  )
}
