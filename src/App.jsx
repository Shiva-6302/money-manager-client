import React, { useState, useEffect, useRef } from 'react';
import { Wallet, PlusCircle, X, LayoutDashboard, History, TrendingUp, TrendingDown, ArrowLeftRight } from 'lucide-react';
import axios from 'axios';

const API_URL = 'https://money-manager-server-16sj.onrender.com/api';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ division: 'All', category: 'All', start: '', end: '' });
  const [formData, setFormData] = useState({ title: '', amount: '', type: 'expense', category: 'Food', division: 'Personal' });
  const [transferData, setTransferData] = useState({ amount: '', fromDivision: 'Personal', toDivision: 'Office' });

  const historyRef = useRef(null);
  const BUDGET_LIMIT = 1000;

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API_URL}/transactions`, { 
        params: { division: filters.division, category: filters.category, startDate: filters.start, endDate: filters.end } 
      });
      setTransactions(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchTransactions(); }, [filters]);

  const totals = transactions.reduce((acc, curr) => {
    if (curr.type === 'income') acc.income += Number(curr.amount);
    else acc.expense += Number(curr.amount);
    return acc;
  }, { income: 0, expense: 0 });

  const setTimeRange = (range) => {
    const now = new Date();
    let start = new Date();
    if (range === 'week') start.setDate(now.getDate() - 7);
    else if (range === 'month') start.setMonth(now.getMonth() - 1);
    else if (range === 'year') start.setFullYear(now.getFullYear() - 1);
    setFilters({ ...filters, start: start.toISOString().split('T')[0], end: now.toISOString().split('T')[0] });
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    await axios.post(`${API_URL}/transactions/transfer`, transferData);
    setIsTransferOpen(false);
    fetchTransactions();
  };

  const canEdit = (date) => (Date.now() - new Date(date).getTime()) < (12 * 60 * 60 * 1000);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white p-6 hidden md:flex flex-col fixed h-full">
        <h2 className="text-xl font-bold mb-10 text-emerald-400 flex items-center gap-2"><Wallet size={24}/> MoneyManager</h2>
        <nav className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-emerald-500/10 text-emerald-400 rounded-lg"><LayoutDashboard size={20}/> Dashboard</div>
          <button onClick={() => historyRef.current?.scrollIntoView({behavior:'smooth'})} className="flex items-center gap-3 p-3 text-slate-400 hover:text-white w-full text-left"><History size={20}/> History</button>
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 md:ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
          <div><h1 className="text-3xl font-black">Overview</h1><p className="text-slate-500">Secure Tracker</p></div>
          <div className="flex gap-3">
            <button onClick={() => setIsTransferOpen(true)} className="bg-white border-2 border-slate-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2"><ArrowLeftRight size={20}/> Transfer</button>
            <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"><PlusCircle size={20}/> Add Entry</button>
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase">Budget Goal</p>
            <h2 className="text-2xl font-black">${(BUDGET_LIMIT - totals.expense).toLocaleString()} Left</h2>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-2"><div className="bg-emerald-500 h-2 rounded-full" style={{width: `${(totals.expense/BUDGET_LIMIT)*100}%`}}></div></div>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm">
             <p className="text-xs font-bold text-slate-400 uppercase">Balance</p>
             <h2 className="text-2xl font-black">${(totals.income - totals.expense).toLocaleString()}</h2>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm text-emerald-600">
             <p className="text-xs font-bold uppercase">Income</p>
             <h2 className="text-2xl font-black">${totals.income.toLocaleString()}</h2>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm text-rose-600">
             <p className="text-xs font-bold uppercase">Expense</p>
             <h2 className="text-2xl font-black">${totals.expense.toLocaleString()}</h2>
          </div>
        </div>

        {/* Filters */}
        <div ref={historyRef} className="bg-white rounded-3xl shadow-sm border overflow-hidden">
          <div className="p-4 bg-slate-50 border-b flex flex-wrap gap-4 items-center">
            <select onChange={(e)=>setFilters({...filters, division: e.target.value})} className="p-2 border rounded-lg text-sm bg-white">
              <option value="All">All Divisions</option><option value="Personal">Personal</option><option value="Office">Office</option>
            </select>
            <div className="flex gap-2">
              {['week', 'month', 'year'].map(r => <button key={r} onClick={()=>setTimeRange(r)} className="px-3 py-1 border rounded bg-white text-xs font-bold uppercase hover:bg-emerald-50">{r}</button>)}
              <button onClick={()=>setFilters({division:'All', category:'All', start:'', end:''})} className="px-3 py-1 border rounded bg-white text-xs font-bold uppercase">Clear</button>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <input type="date" onChange={(e)=>setFilters({...filters, start: e.target.value})} className="p-1 border rounded text-xs"/>
              <span className="text-xs">to</span>
              <input type="date" onChange={(e)=>setFilters({...filters, end: e.target.value})} className="p-1 border rounded text-xs"/>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {transactions.map(t => (
              <div key={t._id} className="p-5 flex justify-between items-center hover:bg-slate-50 transition">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl ${t.type==='income'?'bg-emerald-50 text-emerald-600':'bg-rose-50 text-rose-600'}`}>{t.type==='income'?<TrendingUp size={20}/>:<TrendingDown size={20}/>}</div>
                  <div>
                    <p className="font-extrabold">{t.title}</p>
                    <p className="text-[10px] text-slate-400">{new Date(t.date).toLocaleString()}</p>
                    <div className="flex gap-2 mt-1">
                      <span className="text-[10px] font-black bg-slate-100 px-2 py-0.5 rounded uppercase">{t.division}</span>
                      <span className="text-[10px] font-black bg-slate-200 px-2 py-0.5 rounded uppercase">{t.category}</span>
                      {canEdit(t.date) && <span className="text-[10px] text-emerald-500 font-bold">Edit Available</span>}
                    </div>
                  </div>
                </div>
                <p className={`font-black text-xl ${t.type==='income'?'text-emerald-600':'text-rose-600'}`}>{t.type==='income'?'+':'-'}${Number(t.amount).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Transfer Modal */}
      {isTransferOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8">
            <h2 className="text-2xl font-black mb-6">Account Transfer</h2>
            <form onSubmit={handleTransfer} className="space-y-4">
              <input required type="number" placeholder="Amount" className="w-full p-4 bg-slate-50 border rounded-2xl" onChange={(e)=>setTransferData({...transferData, amount: e.target.value})}/>
              <div className="grid grid-cols-2 gap-4">
                <select className="p-4 bg-slate-50 border rounded-2xl" onChange={(e)=>setTransferData({...transferData, fromDivision: e.target.value})}>
                  <option value="Personal">From Personal</option><option value="Office">From Office</option>
                </select>
                <select className="p-4 bg-slate-50 border rounded-2xl" onChange={(e)=>setTransferData({...transferData, toDivision: e.target.value})}>
                  <option value="Office">To Office</option><option value="Personal">To Personal</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold">Complete Transfer</button>
              <button onClick={()=>setIsTransferOpen(false)} className="w-full text-slate-400">Cancel</button>
            </form>
          </div>
        </div>
      )}
      
      {/* Standard Add Modal (Keep your existing one, just ensure onSubmit calls fetchTransactions) */}
    </div>
  );
}
export default App;