import React, { useState, useEffect, useRef } from 'react';
import { Wallet, PlusCircle, X, LayoutDashboard, History, TrendingUp, TrendingDown, ArrowLeftRight, Edit2, Search, Check, Pencil, RotateCcw } from 'lucide-react';
import axios from 'axios';

const API_URL = 'https://money-manager-server-16sj.onrender.com/api';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [budgetLimit, setBudgetLimit] = useState(1000);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  
  const initialFilters = { division: 'All', type: 'All', search: '', start: '', end: '' };
  const [filters, setFilters] = useState(initialFilters);
  
  const [formData, setFormData] = useState({ title: '', amount: '', type: 'expense', category: 'Food', division: 'Personal' });
  const [transferData, setTransferData] = useState({ amount: '', fromDivision: 'Personal', toDivision: 'Office' });

  const historyRef = useRef(null);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API_URL}/transactions`, { params: { ...filters, startDate: filters.start, endDate: filters.end } });
      setTransactions(res.data);
    } catch (err) { console.error("Fetch error:", err); }
  };

  useEffect(() => {
    const timer = setTimeout(() => { fetchTransactions(); }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) await axios.put(`${API_URL}/transactions/${editingId}`, formData);
      else await axios.post(`${API_URL}/transactions`, formData);
      closeModal();
      fetchTransactions();
    } catch (err) { alert("Error saving"); }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (transferData.fromDivision === transferData.toDivision) return alert("Must be different accounts");
    try {
      await axios.post(`${API_URL}/transactions/transfer`, transferData);
      setIsTransferOpen(false);
      setTransferData({ amount: '', fromDivision: 'Personal', toDivision: 'Office' });
      fetchTransactions();
    } catch (err) { alert("Transfer failed"); }
  };

  const openEditModal = (t) => {
    setFormData({ title: t.title, amount: t.amount, type: t.type, category: t.category, division: t.division });
    setEditingId(t._id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ title: '', amount: '', type: 'expense', category: 'Food', division: 'Personal' });
  };

  const setTimeRange = (range) => {
    const now = new Date();
    const start = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(now.getDate() + 1);
    if (range === 'week') start.setDate(now.getDate() - 7);
    else if (range === 'month') start.setMonth(now.getMonth() - 1);
    else if (range === 'year') start.setFullYear(now.getFullYear() - 1);
    setFilters({ ...filters, start: start.toISOString().split('T')[0], end: tomorrow.toISOString().split('T')[0] });
  };

  const totals = transactions.reduce((acc, curr) => {
    const amt = Number(curr.amount);
    if (curr.type === 'income') acc.income += amt; else acc.expense += amt;
    return acc;
  }, { income: 0, expense: 0 });

  const scrollToHistory = () => historyRef.current?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      <aside className="w-64 bg-slate-900 text-white p-6 hidden md:flex flex-col fixed h-full shadow-2xl">
        <h2 className="text-xl font-black mb-10 text-emerald-400 flex items-center gap-2"><Wallet size={28}/> SMARTFLOW</h2>
        <nav className="space-y-2">
          <button onClick={() => setFilters(initialFilters)} className="flex items-center gap-3 p-3 bg-emerald-500/10 text-emerald-400 rounded-xl w-full text-left font-bold"><LayoutDashboard size={20}/> Dashboard</button>
          <button onClick={scrollToHistory} className="flex items-center gap-3 p-3 text-slate-400 hover:text-white rounded-xl w-full text-left font-bold transition"><History size={20}/> History</button>
        </nav>
      </aside>

      <main className="flex-1 md:ml-64 p-8">
        <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
          <div><h1 className="text-4xl font-black tracking-tight">Finance Hub</h1><p className="text-slate-500 font-medium">Real-time expense tracking</p></div>
          <div className="flex gap-3">
            <button onClick={() => setIsTransferOpen(true)} className="bg-white border-2 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-sm hover:bg-slate-50 transition"><ArrowLeftRight size={20}/> Transfer</button>
            <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-xl hover:shadow-emerald-500/20 transition"><PlusCircle size={20}/> Add Entry</button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white p-6 rounded-3xl border shadow-sm cursor-pointer hover:border-emerald-500 transition-colors group relative" onClick={() => setIsEditingBudget(true)}>
            <div className="flex justify-between items-start"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Budget Left</p>{!isEditingBudget && <Pencil size={12} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />}</div>
            {isEditingBudget ? (
              <div className="flex items-center gap-2 mt-1" onClick={(e) => e.stopPropagation()}>
                <input autoFocus type="number" className="w-full text-xl font-black border-b-2 border-emerald-500 outline-none" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} onBlur={() => setIsEditingBudget(false)} onKeyDown={(e) => e.key === 'Enter' && setIsEditingBudget(false)}/>
                <Check size={20} className="text-emerald-500" />
              </div>
            ) : ( <h2 className="text-2xl font-black text-slate-800">${(budgetLimit - totals.expense).toLocaleString()}</h2> )}
          </div>
          <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl relative"><p className="text-[10px] font-black text-slate-400 uppercase mb-1">Net Balance</p><h2 className="text-3xl font-black">${(totals.income - totals.expense).toLocaleString()}</h2></div>
          <div className="bg-white p-6 rounded-3xl border text-emerald-600 shadow-sm"><p className="text-[10px] font-black uppercase mb-1">Income</p><h2 className="text-2xl font-black">+${totals.income.toLocaleString()}</h2></div>
          <div className="bg-white p-6 rounded-3xl border text-rose-600 shadow-sm"><p className="text-[10px] font-black uppercase mb-1">Expense</p><h2 className="text-2xl font-black">-${totals.expense.toLocaleString()}</h2></div>
        </div>

        <div ref={historyRef} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden mb-10">
          <div className="p-6 bg-slate-50/50 space-y-4">
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="flex bg-white p-1 rounded-2xl border shadow-sm">
                {['All', 'income', 'expense'].map(t => (
                  <button key={t} onClick={()=>setFilters({...filters, type: t})} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition ${filters.type === t ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400'}`}>{t}</button>
                ))}
              </div>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
                <input name="main-search" type="text" placeholder="Search title or category..." value={filters.search} onChange={(e)=>setFilters({...filters, search: e.target.value})} className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 ring-emerald-500 shadow-sm"/>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 items-center justify-between pt-2">
              <div className="flex gap-2">
                <select value={filters.division} onChange={(e)=>setFilters({...filters, division: e.target.value})} className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold shadow-sm outline-none"><option value="All">All Divisions</option><option value="Personal">Personal</option><option value="Office">Office</option></select>
                {['week', 'month', 'year'].map(r => <button key={r} onClick={()=>setTimeRange(r)} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase hover:bg-slate-900 hover:text-white transition shadow-sm">{r}</button>)}
              </div>
              <div className="flex items-center gap-2">
                <input type="date" value={filters.start} onChange={(e)=>setFilters({...filters, start: e.target.value})} className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold shadow-sm outline-none"/>
                <input type="date" value={filters.end} onChange={(e)=>setFilters({...filters, end: e.target.value})} className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold shadow-sm outline-none"/>
                {/* CLEAR BUTTON ADDED HERE */}
                <button onClick={() => setFilters(initialFilters)} className="p-2.5 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all shadow-sm flex items-center gap-2 text-[10px] font-black uppercase">
                  <RotateCcw size={14}/> Clear
                </button>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {transactions.filter(t => { if (!filters.search) return true; const s = filters.search.toLowerCase(); return t.title.toLowerCase().includes(s) || t.category.toLowerCase().includes(s); }).map(t => (
              <div key={t._id} className="p-7 flex justify-between items-center hover:bg-slate-50 transition group">
                <div className="flex items-center gap-6">
                  <div className={`p-4 rounded-2xl ${t.type==='income'?'bg-emerald-50 text-emerald-600':'bg-rose-50 text-rose-600'}`}>{t.type==='income' ? <TrendingUp size={28}/> : <TrendingDown size={28}/>}</div>
                  <div><h4 className="font-black text-slate-800 text-xl leading-tight">{t.title}</h4><p className="text-xs text-slate-400 font-medium mb-3">{new Date(t.date).toLocaleDateString()}</p>
                  <div className="flex gap-2"><span className="text-[10px] font-black bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg uppercase">{t.division}</span><span className="text-[10px] font-black bg-emerald-100 text-emerald-600 px-3 py-1.5 rounded-lg uppercase">{t.category}</span></div></div>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-black ${t.type==='income'?'text-emerald-500':'text-rose-500'}`}>{t.type==='income' ? '+' : '-'}${Number(t.amount).toLocaleString()}</p>
                  {(Date.now() - new Date(t.date).getTime()) < (12 * 60 * 60 * 1000) && <button onClick={() => openEditModal(t)} className="text-[10px] font-bold text-emerald-500 mt-2 opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1 justify-end"><Edit2 size={12}/> Edit</button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Modals */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl flex items-center justify-center z-50 p-6">
          <div className="bg-white w-full max-w-lg rounded-[3rem] p-12 shadow-2xl">
            <div className="flex justify-between items-center mb-10"><h2 className="text-3xl font-black text-slate-900">{editingId ? 'Edit Entry' : 'New Entry'}</h2><button onClick={closeModal}><X size={36}/></button></div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <input name="t" required placeholder="Description" className="w-full p-6 bg-slate-50 rounded-[1.5rem] font-bold outline-none" value={formData.title} onChange={(e)=>setFormData({...formData, title: e.target.value})}/>
              <div className="grid grid-cols-2 gap-6">
                <input name="a" required type="number" placeholder="Amount ($)" className="p-6 bg-slate-50 rounded-[1.5rem] font-bold outline-none" value={formData.amount} onChange={(e)=>setFormData({...formData, amount: e.target.value})}/>
                <select name="ty" className="p-6 bg-slate-50 rounded-[1.5rem] font-bold outline-none" value={formData.type} onChange={(e)=>setFormData({...formData, type: e.target.value, category: e.target.value === 'income' ? 'Salary' : 'Food'})}><option value="expense">Expense (-)</option><option value="income">Income (+)</option></select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <select name="d" className="p-6 bg-slate-50 rounded-[1.5rem] font-bold outline-none" value={formData.division} onChange={(e)=>setFormData({...formData, division: e.target.value})}><option value="Personal">Personal</option><option value="Office">Office</option></select>
                <select name="c" className="p-6 bg-slate-50 rounded-[1.5rem] font-bold outline-none" value={formData.category} onChange={(e)=>setFormData({...formData, category: e.target.value})}>
                  {formData.type === 'expense' ? <><option value="Food">Food</option><option value="Fuel">Fuel</option><option value="Rent">Rent</option><option value="Other">Other</option></> : <><option value="Salary">Salary</option><option value="Business">Business</option><option value="Refund">Refund</option><option value="Other">Other</option></>}
                </select>
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white py-6 rounded-[1.5rem] font-black text-xl hover:bg-emerald-600 transition-all uppercase shadow-2xl">Confirm</button>
            </form>
          </div>
        </div>
      )}

      {isTransferOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl flex items-center justify-center z-50 p-6">
          <div className="bg-white w-full max-w-lg rounded-[3rem] p-12 shadow-2xl">
            <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tighter">Transfer</h2>
            <form onSubmit={handleTransfer} className="space-y-6">
              <input name="ta" required type="number" placeholder="Amount" className="w-full p-6 bg-slate-50 rounded-[1.5rem] font-bold outline-none" value={transferData.amount} onChange={(e)=>setTransferData({...transferData, amount: e.target.value})}/>
              <div className="grid grid-cols-2 gap-6">
                <select name="tf" className="p-5 bg-slate-50 rounded-2xl font-bold mt-1 outline-none" value={transferData.fromDivision} onChange={(e)=>setTransferData({...transferData, fromDivision: e.target.value})}><option value="Personal">From Personal</option><option value="Office">From Office</option></select>
                <select name="tt" className="p-5 bg-slate-50 rounded-2xl font-bold mt-1 outline-none" value={transferData.toDivision} onChange={(e)=>setTransferData({...transferData, toDivision: e.target.value})}><option value="Office">To Office</option><option value="Personal">To Personal</option></select>
              </div>
              <button type="submit" className="w-full bg-emerald-500 text-white py-6 rounded-[1.5rem] font-black text-xl hover:bg-slate-900 transition-all shadow-xl uppercase">Transfer Funds</button>
              <button type="button" onClick={()=>setIsTransferOpen(false)} className="w-full text-slate-300 font-black text-sm uppercase mt-2">Dismiss</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;