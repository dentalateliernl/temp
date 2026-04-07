import { createContext, useContext, useMemo, useState } from 'react';

const AuthCtx = createContext(null);

const seed = {
  users: [
    { email: 'admin@dentalatelier.nl', name: 'Admin', role: 'admin', practice_id: null },
    { email: 'medewerker@dentalatelier.nl', name: 'Medewerker', role: 'da_medewerker', practice_id: null },
    { email: 'tandarts@smileclinic.nl', name: 'Dr. Jansen', role: 'dentist', practice_id: 'p1' }
  ],
  practices: [
    { id: 'p1', practice_name: 'Smile Clinic', practice_type: 'A', klantstatus: 'Actief', phone: '010-1234567', website: 'https://smile.nl' },
    { id: 'p2', practice_name: 'Molar Center', practice_type: 'B', klantstatus: 'Lead', phone: '020-5678901', website: 'https://molar.nl' }
  ],
  cases: [
    { id: 'c1', case_number: 'DA-000001', practice_id: 'p1', patient_name: 'Eva de Vries', case_type: 'ALIGNER', product: 'KLYR®', status: 'IN_PRODUCTIE', priority: 'normal', due_date: '2026-04-20', aligner_details: { upper_jaw: { enabled: true }, lower_jaw: { enabled: true }, duration_weeks: 20 } },
    { id: 'c2', case_number: 'DA-000002', practice_id: 'p2', patient_name: 'Tom Bakker', case_type: 'RESTORATION', product: 'SOLIDA®', status: 'VERZONDEN', priority: 'urgent', due_date: '2026-04-10' }
  ],
  tickets: [
    { id: 't1', ticket_number: 'TK-0001', subject: 'Levering vertraagd', description: 'Waar blijft case DA-000001?', status: 'WACHT_OP_ONS', priority: 'hoog', practice_id: 'p1' }
  ],
  notifications: [
    { id: 'n1', title: 'Nieuwe scanner workflow', message: 'Vanaf volgende week nieuwe uploadrichtlijnen.', type: 'info', target: 'all', is_published: true }
  ],
  budgets: [
    { id: 'b1', begroting_number: 'BG-0001', practice_id: 'p1', patient_name: 'Eva de Vries', status: 'verzonden', total: 599 }
  ],
  invoices: [],
  settings: { key: 'main', company_name: 'Dental Atelier', logo_url: '', company_email: 'info@dentalatelier.nl' }
};

const load = (key) => {
  const raw = localStorage.getItem(key);
  if (!raw) return seed;
  try {
    return JSON.parse(raw);
  } catch {
    return seed;
  }
};

const save = (state) => localStorage.setItem('da_portal', JSON.stringify(state));

export const AuthProvider = ({ children }) => {
  const [db, setDb] = useState(() => load('da_portal'));
  const [currentEmail, setCurrentEmail] = useState('admin@dentalatelier.nl');

  const me = db.users.find((u) => u.email === currentEmail) || db.users[0];

  const api = useMemo(
    () => ({
      auth: {
        me: async () => me,
        switchUser: (email) => setCurrentEmail(email)
      },
      entities: {
        list: async (name) => db[name] || [],
        create: async (name, payload) => {
          const next = { ...payload, id: crypto.randomUUID() };
          const newDb = { ...db, [name]: [next, ...(db[name] || [])] };
          setDb(newDb);
          save(newDb);
          return next;
        },
        update: async (name, id, patch) => {
          const newDb = {
            ...db,
            [name]: (db[name] || []).map((item) => (item.id === id ? { ...item, ...patch } : item))
          };
          setDb(newDb);
          save(newDb);
        }
      },
      integrations: {
        Core: {
          UploadFile: async (file) => ({
            file_name: file.name,
            file_url: URL.createObjectURL(file),
            file_type: file.type
          })
        }
      },
      sequence: {
        nextCaseNumber: () => `DA-${String((db.cases?.length || 0) + 1).padStart(6, '0')}`,
        nextTicketNumber: () => `TK-${String((db.tickets?.length || 0) + 1).padStart(4, '0')}`,
        nextInvoiceNumber: () => `FA-${String((db.invoices?.length || 0) + 1).padStart(4, '0')}`
      }
    }),
    [db, me]
  );

  return <AuthCtx.Provider value={api}>{children}</AuthCtx.Provider>;
};

export const useBase44 = () => useContext(AuthCtx);
