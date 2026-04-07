import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../lib/language';

const NavItem = ({ to, children }) => {
  const location = useLocation();
  const active = location.pathname.startsWith(to);
  return (
    <Link className={`rounded px-3 py-2 text-sm ${active ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`} to={to}>
      {children}
    </Link>
  );
};

export default function Layout({ me, onSwitchUser, users, children }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <h1 className="text-xl font-bold">Dental Atelier</h1>
          <div className="flex items-center gap-3">
            <select className="rounded border px-2 py-1 text-sm" value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="nl">NL</option>
              <option value="en">EN</option>
            </select>
            <select className="rounded border px-2 py-1 text-sm" value={me.email} onChange={(e) => onSwitchUser(e.target.value)}>
              {users.map((u) => (
                <option key={u.email} value={u.email}>{u.name} ({u.role})</option>
              ))}
            </select>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 p-4 md:grid-cols-[220px_1fr]">
        <aside className="space-y-2 rounded-lg border bg-white p-3">
          <NavItem to="/">Dashboard</NavItem>
          <NavItem to="/cases">Cases</NavItem>
          <NavItem to="/tickets">Tickets</NavItem>
          {me.role !== 'dentist' && <NavItem to="/practices">Praktijken</NavItem>}
          {me.role !== 'dentist' && <NavItem to="/invoices">Facturen</NavItem>}
          <NavItem to="/begroting">Begrotingen</NavItem>
          <NavItem to="/notifications">Notificaties</NavItem>
          {me.role === 'dentist' && <NavItem to="/profile">Profiel</NavItem>}
          {me.role === 'admin' && <NavItem to="/settings">Instellingen</NavItem>}
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
