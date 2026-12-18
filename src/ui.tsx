import { useState, type ReactNode } from 'react'
import { LogOut, User as UserIcon } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { clsx } from 'clsx'
import { useAuth } from './auth'
import Notifications from './Notifications'
import type { Priority, Status } from './types'

const STATUS_STYLE: Record<Status, string> = {
  Submitted: 'bg-blue-100 text-blue-700', 'Under Review': 'bg-purple-100 text-purple-700',
  'In Progress': 'bg-orange-100 text-orange-700', Resolved: 'bg-green-100 text-green-700', Escalated: 'bg-red-100 text-red-700',
}
const PRIORITY_STYLE: Record<Priority, string> = { Low: 'text-slate-500', Medium: 'text-blue-600', High: 'text-orange-500', Urgent: 'text-red-600 font-bold' }

export const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB')
export const StatusBadge = ({ s }: { s: Status }) => <span className={clsx('whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium', STATUS_STYLE[s])}>{s}</span>
export const PriorityText = ({ p }: { p: Priority }) => <span className={clsx('text-sm font-semibold', PRIORITY_STYLE[p])}>{p}</span>
export const Card = ({ children, className }: { children: ReactNode; className?: string }) => <div className={clsx('rounded-xl bg-white shadow-sm ring-1 ring-slate-100', className)}>{children}</div>
export const Th = ({ children }: { children: ReactNode }) => <th className="px-6 py-4 text-left text-sm font-medium uppercase text-slate-500">{children}</th>
export const input = 'w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm focus:border-royal-500 focus:outline-none focus:ring-2 focus:ring-royal-400/30'
export const btn = 'rounded-lg bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-royal-500 disabled:opacity-50'
export const btnGhost = 'rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-slate-50'

const LOGO_URL = 'https://gvpihlr.in/assets/gvp-preview/images/gvpihlr-logo.png'
export const UPDATES = ['SMART CAMPUS ISSUE MANAGEMENT SYSTEM']

export function Emblem({ size = 'h-24 w-24' }: { size?: string }) {
  const [bad, setBad] = useState(false)
  if (bad) return <span className={clsx('flex items-center justify-center rounded-full bg-gold-500 text-2xl font-bold text-navy-900', size)}>GV</span>
  return <img src={LOGO_URL} alt="GVPIHLR emblem" onError={() => setBad(true)} className={clsx('object-contain drop-shadow', size)} />
}

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500 text-lg font-bold text-navy-900">GV</span>
      <span className="font-bold text-white">GVPIHLR</span>
    </div>
  )
}

/** Website-style header: utility strip, brand bar, scrolling updates bar. */
export function BrandHeader() {
  const loop = Array.from({ length: 12 }, (_, i) => UPDATES[i % UPDATES.length])
  return (
    <header>
      <div className="bg-navy-900 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl justify-end gap-6 px-6 py-2">
          {['UGC Data', 'Admissions 2026–27', 'Fee Structure', 'Contact'].map((t) => <a key={t} href="https://gvpihlr.in" target="_blank" rel="noreferrer" className="hover:text-gold-400">{t}</a>)}
        </div>
      </div>
      <div className="border-b border-cream-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-6 py-4 sm:flex-row sm:justify-center sm:gap-6">
          <Emblem />
          <div className="text-center">
            <div className="flex justify-between gap-6 text-[11px] font-semibold text-navy-700"><span>GVP – Estd. 1988</span><span>GVPIHLR – Estd. 2026</span></div>
            <h2 className="font-serif text-3xl font-extrabold tracking-wide text-navy-800 sm:text-5xl">GAYATRI VIDYA PARISHAD</h2>
            <p className="text-lg font-bold tracking-wide text-royal-500 sm:text-2xl">INSTITUTE OF HIGHER LEARNING AND RESEARCH</p>
            <p className="mt-1 text-[11px] text-slate-600">(Deemed to be University under Distinct Category under Section 3 of the UGC Act, 1956)</p>
            <p className="text-[11px] text-slate-600">Kommadi, Madhurawada, Visakhapatnam – 530 048, Andhra Pradesh</p>
          </div>
        </div>
      </div>
      <div className="bg-navy-800">
        <div className="ticker overflow-hidden py-2.5">
          <div className="ticker-track text-sm font-bold tracking-[0.25em] text-gold-400">
            {loop.map((u, i) => <span key={i} className="whitespace-nowrap px-8">{u} <span className="ml-8 text-white/60">&#10022;</span></span>)}
          </div>
        </div>
      </div>
    </header>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth()
  const nav = useNavigate()
  const link = ({ isActive }: { isActive: boolean }) => clsx('rounded-md px-4 py-2 text-sm font-medium', isActive ? 'bg-gold-500 text-navy-900' : 'text-slate-200 hover:text-white')
  return (
    <div className="min-h-screen">
      <header className="border-b-4 border-gold-500 bg-gradient-to-r from-navy-900 to-navy-700">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <Emblem size="h-11 w-11" />
            <span className="font-bold text-white">GVPIHLR <span className="text-gold-400">|</span> Smart Complaint System</span>
          </div>
          <nav className="mx-auto flex gap-2">
            <NavLink to={`/${user?.role}`} end className={link}>Dashboard</NavLink>
            {user?.role === 'student' && <NavLink to="/student/raise" className={link}>Raise Complaint</NavLink>}
          </nav>
          <div className="flex items-center gap-3 text-slate-200">
            <Notifications />
            <span className="flex items-center gap-2 text-sm"><UserIcon size={16} /> {user?.name}</span>
            <button aria-label="Log out" onClick={() => { signOut(); nav('/login') }} className="hover:text-white"><LogOut size={20} /></button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  )
}
