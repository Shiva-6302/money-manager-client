import React, { useState, useEffect, useRef } from 'react'; // Added useRef
import { Wallet, PlusCircle, X, LayoutDashboard, History, TrendingUp, TrendingDown } from 'lucide-react';
import axios from 'axios';

const API_URL = 'https://money-manager-server-16sj.onrender.com/api';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('expense');
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState({
    title: '', amount: '', type: 'expense', category: 'Food', division: 'Personal'
  });

  // 1. CREATE THE REF
  const historyRef = useRef(null);

  const fetchTransactions = async () => {
    try {
     const res = await axios.get(`${API_URL}/transactions`);
      setTransactions(res.data);
    } catch (err) { console.error("Connection Error:", err); }
  };

  useEffect(() => { fetchTransactions(); }, []);

  const totals = transactions.reduce((acc, curr) => {
    const amt = Number(curr.amount);
    if (curr.type === 'income') acc.income += amt;
    else acc.expense += amt;
    return acc;
  }, { income: 0, expense: 0 });

  const balance = totals.income - totals.expense;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/transactions`, { ...formData, type: activeTab });
      setIsModalOpen(false);
      setFormData({ title: '', amount: '', type: activeTab, category: activeTab === 'income' ? 'Salary' : 'Food', division: 'Personal' });
      fetchTransactions();
    } catch (err) { alert("Error saving transaction."); }
  };

  const categories = activeTab === 'income' 
    ? ['Salary', 'Bonus', 'Freelance', 'Other'] 
    : ['Food', 'Fuel', 'Movie', 'Medical', 'Loan', 'Other'];

  // 2. SCROLL FUNCTION
  const scrollToHistory = () => {
    historyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white p-6 hidden md:flex flex-col border-r border-slate-800 fixed h-full z-10">
        <h2 className="text-xl font-bold mb-10 text-emerald-400 flex items-center gap-2">
          <Wallet size={24} /> MoneyManager
        </h2>
        <nav className="space-y-4 flex-1">
          <div className="flex items-center gap-3 p-3 bg-emerald-500/10 text-emerald-400 rounded-lg font-medium cursor-pointer">
            <LayoutDashboard size={20} /> Dashboard
          </div>
          {/* 3. UPDATED BUTTON */}
          <button 
            onClick={scrollToHistory}
            className="flex items-center w-full gap-3 p-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition cursor-pointer border-none bg-transparent"
          >
            <History size={20} /> History
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 w-full">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Overview</h1>
            <p className="text-slate-500 font-medium tracking-wide">Secure Financial Tracker</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-black transition-all shadow-lg flex items-center gap-2">
            <PlusCircle size={20} /> Add Entry
          </button>
        </header>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Total Balance</p>
             <h2 className={`text-3xl font-black ${balance >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>${balance.toLocaleString()}</h2>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 text-emerald-500">Income</p>
             <h2 className="text-3xl font-black text-emerald-600">${totals.income.toLocaleString()}</h2>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 text-rose-500">Expenses</p>
             <h2 className="text-3xl font-black text-rose-600">${totals.expense.toLocaleString()}</h2>
          </div>
        </div>

        {/* 4. ATTACH THE REF TO THE LIST SECTION */}
        <div ref={historyRef} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 uppercase text-xs tracking-widest">Recent Activity</h3>
          </div>
          <div className="divide-y divide-slate-100 min-h-[400px]">
            {transactions.length === 0 ? (
               <div className="p-20 text-center text-slate-400 italic">No activity yet. Your transactions will appear here.</div>
            ) : (
              transactions.map((t) => (
                <div key={t._id} className="p-5 flex justify-between items-center hover:bg-slate-50/50 transition border-l-4 border-transparent hover:border-emerald-400">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {t.type === 'income' ? <TrendingUp size={20}/> : <TrendingDown size={20}/>}
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-800">{t.title}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md uppercase">{t.division}</span>
                        <span className="text-[10px] font-black bg-slate-200 text-slate-600 px-2 py-0.5 rounded-md uppercase">{t.category}</span>
                      </div>
                    </div>
                  </div>
                  <p className={`font-black text-xl ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {t.type === 'income' ? '+' : '-'}${Number(t.amount).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modal Logic remains the same... */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-800">Add Entry</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition"><X /></button>
              </div>
              
              <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
                <button onClick={() => {setActiveTab('income'); setFormData({...formData, type: 'income', category: 'Salary'})}} className={`flex-1 py-2.5 rounded-xl font-bold transition ${activeTab === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>Income</button>
                <button onClick={() => {setActiveTab('expense'); setFormData({...formData, type: 'expense', category: 'Food'})}} className={`flex-1 py-2.5 rounded-xl font-bold transition ${activeTab === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>Expense</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <input required type="number" placeholder="Amount" className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 outline-none font-bold text-lg focus:ring-2 focus:ring-emerald-500" 
                  onChange={(e) => setFormData({...formData, amount: e.target.value})} />
                
                <input required type="text" placeholder="Title (e.g. Movie, Salary)" className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  onChange={(e) => setFormData({...formData, title: e.target.value})} />
                
                <div className="grid grid-cols-2 gap-4">
                  <select className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 outline-none font-medium"
                    onChange={(e) => setFormData({...formData, division: e.target.value})}>
                    <option value="Personal">Personal</option>
                    <option value="Office">Office</option>
                  </select>
                  <select className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 outline-none font-medium"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}>
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-bold hover:bg-black transition-all shadow-lg mt-4 active:scale-95">Save Entry</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;