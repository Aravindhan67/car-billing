import { useEffect, useState } from 'react';
import { api } from './api/client';
import { Layout } from './components/Layout';
import { Toast } from './components/Toast';
import { InvoicePrintModal } from './components/InvoicePrintModal';
import { Dashboard } from './pages/Dashboard';
import { NewBill } from './pages/NewBill';
import { Invoices } from './pages/Invoices';
import { Customers } from './pages/Customers';
import { Services } from './pages/Services';
import { Settings } from './pages/Settings';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settings, setSettings] = useState(null);
  const [dbMode, setDbMode] = useState('mongodb');
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [prefillCustomer, setPrefillCustomer] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    api.getSettings().then(setSettings).catch(console.error);
    api
      .getHealth()
      .then((h) => setDbMode(h.database))
      .catch(() => setDbMode('offline'));
  }, []);

  const handleBillCustomer = (customer) => {
    setPrefillCustomer(customer);
    setActiveTab('new-bill');
  };

  const handleBillCreated = (invoice) => {
    setActiveInvoice(invoice);
  };

  return (
    <>
      <div className={activeInvoice ? 'no-print' : ''}>
        <Layout
          activeTab={activeTab}
          onNavigate={setActiveTab}
          shopName={settings?.shopName}
          dbMode={dbMode}
        >
          {activeTab === 'dashboard' && (
            <Dashboard onNavigate={setActiveTab} onViewInvoice={setActiveInvoice} />
          )}
          {activeTab === 'new-bill' && (
            <NewBill
              settings={settings}
              prefillCustomer={prefillCustomer}
              onClearPrefill={() => setPrefillCustomer(null)}
              onBillCreated={handleBillCreated}
              notify={notify}
            />
          )}
          {activeTab === 'invoices' && (
            <Invoices onViewInvoice={setActiveInvoice} notify={notify} />
          )}
          {activeTab === 'customers' && (
            <Customers onBillCustomer={handleBillCustomer} notify={notify} />
          )}
          {activeTab === 'services' && <Services notify={notify} />}
          {activeTab === 'settings' && (
            <Settings settings={settings} onSaved={setSettings} notify={notify} />
          )}
        </Layout>
      </div>

      <InvoicePrintModal
        invoice={activeInvoice}
        settings={settings}
        onClose={() => setActiveInvoice(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
