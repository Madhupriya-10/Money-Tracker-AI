import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    category: '',
    date: '',
    note: ''
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/transactions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/transactions', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setForm({ type: 'expense', amount: '', category: '', date: '', note: '' });
      fetchTransactions();
    } catch (error) {
      alert('Error adding transaction');
    }
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/transactions/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTransactions();
    } catch (error) {
      alert('Error deleting transaction');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Transactions</h1>
      </div>
      
      <div className="grid" style={{ gridTemplateColumns: 'minmax(300px, 1fr) 2fr', alignItems: 'start' }}>
        <div className="glass-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <Plus size={20} className="text-accent" /> Add New
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Transaction Type</label>
              <select className="form-control" value={form.type} onChange={(e) => setForm({...form, type: e.target.value})}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                className="form-control"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({...form, amount: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Category</label>
              <select className="form-control" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} required>
                <option value="">Select Category...</option>
                <option value="food">Food & Dining</option>
                <option value="travel">Transportation</option>
                <option value="study">Education</option>
                <option value="shopping">Shopping</option>
                <option value="entertainment">Entertainment</option>
                <option value="salary">Salary</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Date</label>
              <input
                className="form-control"
                type="date"
                value={form.date}
                onChange={(e) => setForm({...form, date: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Note (Optional)</label>
              <input
                className="form-control"
                type="text"
                placeholder="E.g., Groceries for the week"
                value={form.note}
                onChange={(e) => setForm({...form, note: e.target.value})}
              />
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
              Save Transaction
            </button>
          </form>
        </div>

        <div className="glass-panel" style={{ minHeight: '600px' }}>
          <div style={{ padding: '24px', borderBottom: '1px solid var(--glass-border)' }}>
            <h3 style={{ margin: 0 }}>Recent History</h3>
          </div>
          
          <div style={{ padding: '0' }}>
            {transactions.length === 0 ? (
              <div className="empty-state">
                <p>No transactions found.</p>
                <p style={{ fontSize: '0.9rem' }}>Add one using the form on the left.</p>
              </div>
            ) : (
              <div style={{ width: '100%', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '16px 24px', fontWeight: '500' }}>Details</th>
                      <th style={{ padding: '16px 24px', fontWeight: '500' }}>Category</th>
                      <th style={{ padding: '16px 24px', fontWeight: '500' }}>Date</th>
                      <th style={{ padding: '16px 24px', fontWeight: '500', textAlign: 'right' }}>Amount</th>
                      <th style={{ padding: '16px 24px', fontWeight: '500', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t) => (
                      <tr key={t._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', transition: 'all 0.2s ease' }} 
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                        <td style={{ padding: '16px 24px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ 
                              width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              background: t.type === 'income' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                              color: t.type === 'income' ? 'var(--success)' : 'var(--danger)'
                            }}>
                              {t.type === 'income' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                            </div>
                            <div>
                              <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{t.note || 'No Note'}</div>
                              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t.type.charAt(0).toUpperCase() + t.type.slice(1)}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>
                          <span style={{ padding: '4px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', fontSize: '0.85rem' }}>
                            {t.category}
                          </span>
                        </td>
                        <td style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                          {new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td style={{ padding: '16px 24px', textAlign: 'right', fontWeight: '600', color: t.type === 'income' ? 'var(--success)' : 'var(--text-primary)' }}>
                          {t.type === 'income' ? '+' : '-'}₹{parseFloat(t.amount).toFixed(2)}
                        </td>
                        <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                          <button 
                            onClick={() => handleDelete(t._id)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', transition: '0.2s', padding: '8px', borderRadius: '8px' }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent'; }}
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transactions;