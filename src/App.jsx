import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import { useBase44 } from './lib/mockBase44';

const badge = {
  AANGEMAAKT: 'bg-slate-200',
  IN_PRODUCTIE: 'bg-amber-200',
  VERZONDEN: 'bg-blue-200',
  AFGEROND: 'bg-green-200'
};

function Card({ title, value }) {
  return <div className="rounded-lg border bg-white p-4"><p className="text-sm text-slate-500">{title}</p><p className="text-2xl font-semibold">{value}</p></div>;
}

function Dashboard({ me, cases, tickets }) {
  const myCases = me.role === 'dentist' ? cases.filter((c) => c.practice_id === me.practice_id) : cases;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Actieve cases" value={myCases.length} />
        <Card title="Open tickets" value={tickets.filter((t) => t.status !== 'GESLOTEN').length} />
        <Card title="In productie" value={myCases.filter((c) => c.status === 'IN_PRODUCTIE').length} />
        <Card title="Verzonden" value={myCases.filter((c) => c.status === 'VERZONDEN').length} />
      </div>
      <div className="rounded-lg border bg-white p-4">
        <h3 className="mb-2 font-semibold">Recente cases</h3>
        <div className="space-y-2">
          {myCases.slice(0, 5).map((c) => <div key={c.id} className="flex items-center justify-between rounded border p-2 text-sm"><span>{c.case_number} · {c.patient_name}</span><span className={`rounded px-2 py-1 ${badge[c.status] || 'bg-slate-200'}`}>{c.status}</span></div>)}
        </div>
      </div>
    </div>
  );
}

function CasesPage({ me, cases, practices }) {
  const nav = useNavigate();
  const filtered = me.role === 'dentist' ? cases.filter((c) => c.practice_id === me.practice_id) : cases;
  return (
    <div className="space-y-3">
      <div className="flex justify-between"><h2 className="text-xl font-semibold">Cases</h2><button className="rounded bg-blue-600 px-3 py-2 text-white" onClick={() => nav('/case/new')}>Nieuwe case</button></div>
      <div className="rounded-lg border bg-white p-2">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500"><th>Casenr</th><th>Patiënt</th><th>Praktijk</th><th>Type</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.map((c) => <tr key={c.id} className="cursor-pointer border-t" onClick={() => nav(`/case/${c.id}`)}><td>{c.case_number}</td><td>{c.patient_name}</td><td>{practices.find((p) => p.id === c.practice_id)?.practice_name}</td><td>{c.case_type}</td><td><span className={`rounded px-2 py-1 ${badge[c.status] || 'bg-slate-200'}`}>{c.status}</span></td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NewCase({ me, practices, contacts, api }) {
  const qc = useQueryClient();
  const nav = useNavigate();
  const mutation = useMutation({
    mutationFn: async (formData) => {
      const fd = new FormData(formData.target);
      const file = fd.get('file');
      if (file && file.name) await api.integrations.Core.UploadFile(file);
      return api.entities.create('cases', {
        case_number: api.sequence.nextCaseNumber(),
        patient_name: fd.get('patient_name'),
        case_type: fd.get('case_type'),
        product: fd.get('product'),
        practice_id: me.role === 'dentist' ? me.practice_id : fd.get('practice_id'),
        status: 'AANGEMAAKT',
        priority: fd.get('priority')
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cases'] });
      nav('/cases');
    }
  });

  return (
    <form className="space-y-3 rounded-lg border bg-white p-4" onSubmit={(e) => { e.preventDefault(); mutation.mutate(e); }}>
      <h2 className="text-xl font-semibold">Nieuwe case wizard</h2>
      {me.role !== 'dentist' && <select name="practice_id" className="w-full rounded border p-2" required>{practices.map((p) => <option key={p.id} value={p.id}>{p.practice_name}</option>)}</select>}
      <div className="grid gap-2 sm:grid-cols-2">
        <select name="case_type" className="rounded border p-2"><option>RESTORATION</option><option>ALIGNER</option></select>
        <select name="product" className="rounded border p-2"><option>SOLIDA®</option><option>NEXOR®</option><option>OPAL®</option><option>KLYR®</option></select>
      </div>
      <input name="patient_name" placeholder="Patiëntnaam" className="w-full rounded border p-2" required />
      <select name="priority" className="w-full rounded border p-2"><option value="normal">normaal</option><option value="urgent">urgent</option></select>
      <input name="file" type="file" className="w-full rounded border p-2" />
      <button className="rounded bg-blue-600 px-3 py-2 text-white">Opslaan</button>
    </form>
  );
}

function CaseDetail({ id, me, cases, api }) {
  const qc = useQueryClient();
  const item = cases.find((c) => c.id === id);
  if (!item) return <p>Case niet gevonden.</p>;
  const canEdit = me.role !== 'dentist';
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-white p-4">
        <h2 className="text-xl font-semibold">{item.case_number} · {item.patient_name}</h2>
        <p className="text-sm text-slate-500">{item.case_type} · {item.product}</p>
      </div>
      <div className="rounded-lg border bg-white p-4">
        <h3 className="font-semibold">Timeline</h3>
        <p className="text-sm">Status: {item.status}</p>
        {canEdit && (
          <select className="mt-2 rounded border p-2" value={item.status} onChange={async (e) => {
            await api.entities.update('cases', item.id, { status: e.target.value });
            qc.invalidateQueries({ queryKey: ['cases'] });
          }}>
            {['AANGEMAAKT', 'WACHT_INPUT', 'IN_REVIEW', 'IN_PRODUCTIE', 'VERZONDEN', 'AFGEROND'].map((s) => <option key={s}>{s}</option>)}
          </select>
        )}
      </div>
    </div>
  );
}

function Tickets({ me, tickets, api }) {
  const qc = useQueryClient();
  const visible = me.role === 'dentist' ? tickets.filter((t) => t.practice_id === me.practice_id) : tickets;
  const create = async () => {
    const subject = prompt('Onderwerp');
    if (!subject) return;
    await api.entities.create('tickets', {
      ticket_number: api.sequence.nextTicketNumber(),
      subject,
      description: 'Nieuw ticket',
      ticket_type: 'vraag',
      status: 'NIEUW',
      priority: 'normaal',
      practice_id: me.practice_id || null
    });
    qc.invalidateQueries({ queryKey: ['tickets'] });
  };
  return <div className="space-y-2"><div className="flex justify-between"><h2 className="text-xl font-semibold">Tickets</h2><button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={create}>Nieuw ticket</button></div>{visible.map((t) => <div key={t.id} className="rounded border bg-white p-3"><p className="font-medium">{t.ticket_number} · {t.subject}</p><p className="text-sm">{t.status} · {t.priority}</p></div>)}</div>;
}

const Guard = ({ allow, children }) => (allow ? children : <Navigate to="/" replace />);

export default function App() {
  const api = useBase44();
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: api.auth.me });
  const { data: users = [] } = useQuery({ queryKey: ['users'], queryFn: () => api.entities.list('users') });
  const { data: practices = [] } = useQuery({ queryKey: ['practices'], queryFn: () => api.entities.list('practices') });
  const { data: contacts = [] } = useQuery({ queryKey: ['contacts'], queryFn: () => api.entities.list('contacts') });
  const { data: cases = [] } = useQuery({ queryKey: ['cases'], queryFn: () => api.entities.list('cases') });
  const { data: tickets = [] } = useQuery({ queryKey: ['tickets'], queryFn: () => api.entities.list('tickets') });
  const { data: notifications = [] } = useQuery({ queryKey: ['notifications'], queryFn: () => api.entities.list('notifications') });
  const { data: budgets = [] } = useQuery({ queryKey: ['budgets'], queryFn: () => api.entities.list('budgets') });

  if (!me) return null;

  return (
    <Layout me={me} users={users} onSwitchUser={api.auth.switchUser}>
      <Routes>
        <Route path="/" element={<Dashboard me={me} cases={cases} tickets={tickets} />} />
        <Route path="/cases" element={<CasesPage me={me} cases={cases} practices={practices} />} />
        <Route path="/case/new" element={<NewCase me={me} practices={practices} contacts={contacts} api={api} />} />
        <Route path="/case/:id" element={<CaseIdWrapper me={me} cases={cases} api={api} />} />
        <Route path="/tickets" element={<Tickets me={me} tickets={tickets} api={api} />} />
        <Route path="/practices" element={<Guard allow={me.role !== 'dentist'}><SimpleList title="Praktijken" items={practices.map((p) => `${p.practice_name} · ${p.klantstatus}`)} /></Guard>} />
        <Route path="/invoices" element={<Guard allow={me.role !== 'dentist'}><SimpleList title="Facturen" items={['Genereer vanuit afgeronde cases (placeholder)']} /></Guard>} />
        <Route path="/begroting" element={<SimpleList title="Begrotingen" items={(me.role === 'dentist' ? budgets.filter((b) => b.practice_id === me.practice_id) : budgets).map((b) => `${b.begroting_number} · ${b.patient_name} · €${b.total}`)} /></Route>
        <Route path="/notifications" element={<SimpleList title="Notificaties" items={notifications.filter((n) => n.is_published && (n.target === 'all' || n.practice_id === me.practice_id || me.role !== 'dentist')).map((n) => `${n.title} · ${n.type}`)} />} />
        <Route path="/profile" element={<Guard allow={me.role === 'dentist'}><SimpleList title="Profiel" items={[`${me.name} (${me.email})`, 'Telefoon/functie/adres bewerkbaar (placeholder)']} /></Guard>} />
        <Route path="/settings" element={<Guard allow={me.role === 'admin'}><SimpleList title="Instellingen" items={['Workflow statussen', 'Gebruikersbeheer', 'Facturatieproducten', 'Bedrijf']} /></Guard>} />
      </Routes>
    </Layout>
  );
}

function SimpleList({ title, items }) {
  return <div className="rounded-lg border bg-white p-4"><h2 className="mb-3 text-xl font-semibold">{title}</h2><ul className="space-y-2 text-sm">{items.map((line, i) => <li className="rounded border p-2" key={i}>{line}</li>)}</ul></div>;
}

function CaseIdWrapper({ me, cases, api }) {
  const id = window.location.pathname.split('/').pop();
  const current = cases.find((c) => c.id === id);
  if (me.role === 'dentist' && current?.practice_id !== me.practice_id) return <Navigate to="/cases" replace />;
  return <CaseDetail id={id} me={me} cases={cases} api={api} />;
}
