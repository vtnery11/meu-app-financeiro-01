import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { 
    Wallet, Laptop, TrendingUp, Utensils, Car, Home, HeartPulse, GraduationCap, Ticket, ShoppingBag, FileText, Target, Package, X, FilePenLine, Moon, Sun, Sparkles, LogIn, Eye, Mail, ArrowUpRight, ArrowDownLeft, Banknote, Landmark
} from 'lucide-react';

// HOOK para LocalStorage
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}


// --- COMPONENTES MODAIS ---

// Modal Genérico
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4 animate-modal-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md m-4 transform scale-95 opacity-0 animate-scale-in">
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors rounded-full p-1"><X size={24} /></button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
      <style>{`
        @keyframes modal-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-modal-fade-in {
          animation: modal-fade-in 0.3s ease-out forwards;
        }
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.2s 0.1s forwards ease-out;
        }
      `}</style>
    </div>,
    document.body
  );
};

// Modal para Editar Transação
const EditTransactionModal = ({ isOpen, onClose, transaction, onSave, categories, accounts }) => {
    const [formData, setFormData] = useState(null);

    useEffect(() => {
        if (transaction) {
            setFormData({
                ...transaction,
                date: new Date(transaction.date).toISOString().split('T')[0]
            });
        }
    }, [transaction]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ 
            ...formData, 
            amount: parseFloat(formData.amount),
            date: new Date(formData.date).toISOString()
        });
        onClose();
    };

    if (!isOpen || !formData) return null;
    
    const labelStyle = "block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300";
    const inputStyle = "w-full p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all duration-200 placeholder-slate-400";
    const btnPrimary = "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-2 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300";
    const btnSecondary = "bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold py-2 px-5 rounded-lg border border-slate-300 dark:border-slate-600 shadow-sm hover:shadow-md transition-all duration-300";


    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Editar Transação">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className={labelStyle}>Descrição</label>
                    <input type="text" name="description" value={formData.description} onChange={handleChange} className={inputStyle} required />
                </div>
                 <div>
                    <label className={labelStyle}>Data</label>
                    <input type="date" name="date" value={formData.date} onChange={handleChange} className={inputStyle} required />
                </div>
                <div>
                    <label className={labelStyle}>Valor (R$)</label>
                    <input type="number" step="0.01" name="amount" value={formData.amount} onChange={handleChange} className={inputStyle} required />
                </div>
                <div>
                    <label className={labelStyle}>Conta</label>
                    <select name="accountId" value={formData.accountId} onChange={handleChange} className={inputStyle} required>
                        {accounts.map(acc => (<option key={acc.id} value={acc.id}>{acc.name}</option>))}
                    </select>
                </div>
                <div>
                    <label className={labelStyle}>Tipo</label>
                    <select name="type" value={formData.type} onChange={handleChange} className={inputStyle}>
                        <option value="expense">Despesa</option>
                        <option value="income">Receita</option>
                    </select>
                </div>
                <div>
                    <label className={labelStyle}>Categoria</label>
                    <select name="category" value={formData.category} onChange={handleChange} className={inputStyle} required>
                        {categories.filter(c => c.type === formData.type || c.type === 'both').map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                </div>
                <div className="flex items-center space-x-2">
                    <input type="checkbox" id="isFixedEdit" name="isFixed" checked={!!formData.isFixed} onChange={handleChange} className="h-4 w-4 rounded border-slate-300 text-green-600 focus:ring-green-500" />
                    <label htmlFor="isFixedEdit" className={`${labelStyle} !mb-0`}>Marcar como fixa</label>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onClose} className={btnSecondary}>Cancelar</button>
                    <button type="submit" className={btnPrimary}>Salvar Alterações</button>
                </div>
            </form>
        </Modal>
    );
};

// --- COMPONENTES DAS ABAS ---

// Componente para a Aba de Transações
const TransactionsTab = ({ transactions, categories, onAddTransaction, onDeleteTransaction, onEditTransaction, formatCurrency, formatDate, getCategoryName, getCategoryIcon, accounts, callGemini }) => {
  const [formData, setFormData] = useState({ 
      description: '', amount: '', type: 'expense', category: '',
      date: new Date().toISOString().split('T')[0],
      accountId: accounts[0]?.id || ''
  });
  const [isFixed, setIsFixed] = useState(false);
  const [isRepeating, setIsRepeating] = useState(false);
  const [repeatCount, setRepeatCount] = useState(2);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [suggestion, setSuggestion] = useState(null);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const labelStyle = "block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300";
  const inputStyle = "w-full p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all duration-200 placeholder-slate-400";
  const btnPrimary = "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300";

  // Debounce para sugestão de categoria
  useEffect(() => {
    if (formData.description.length < 5) {
      setSuggestion(null);
      return;
    }

    setIsSuggesting(true);
    const handler = setTimeout(async () => {
      const categoryList = categories.map(c => `${c.id}: ${c.name}`).join(', ');
      const prompt = `Baseado na descrição da transação "${formData.description}", sugira a categoria mais provável da seguinte lista: ${categoryList}. Retorne apenas o ID da categoria (ex: 'food', 'salary').`;
      
      const result = await callGemini(prompt);
      const suggestedId = result.trim().replace(/['"\`]/g, '');

      if (categories.some(c => c.id === suggestedId)) {
        setSuggestion({ id: suggestedId, name: getCategoryName(suggestedId) });
      } else {
        setSuggestion(null);
      }
      setIsSuggesting(false);
    }, 1000);

    return () => {
      clearTimeout(handler);
    };
  }, [formData.description, categories, callGemini, getCategoryName]);


  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.description || !formData.amount || !formData.category || !formData.accountId) return;
    const transactionData = { ...formData, amount: parseFloat(formData.amount), isFixed, repeatCount: isRepeating ? repeatCount : 1 };
    onAddTransaction(transactionData);
    setFormData({ description: '', amount: '', type: 'expense', category: '', date: new Date().toISOString().split('T')[0], accountId: accounts[0]?.id || '' });
    setIsFixed(false);
    setIsRepeating(false);
    setRepeatCount(2);
    setSuggestion(null);
  };
  
  const filteredTransactions = transactions.filter(t => {
    const typeMatch = filter === 'all' || t.type === filter;
    const searchMatch = t.description.toLowerCase().includes(searchTerm.toLowerCase());
    const transactionDate = new Date(t.date);
    const now = new Date();
    let dateMatch = true;
    if (dateFilter === 'month') {
        dateMatch = transactionDate.getMonth() === now.getMonth() && transactionDate.getFullYear() === now.getFullYear();
    } else if (dateFilter === '3months') {
        const threeMonthsAgo = new Date(new Date().setMonth(now.getMonth() - 3));
        dateMatch = transactionDate >= threeMonthsAgo;
    }
    return typeMatch && searchMatch && dateMatch;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">Nova Transação</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            <div className="lg:col-span-2">
              <label className={labelStyle}>Descrição</label>
              <input type="text" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className={inputStyle} placeholder="Ex: Almoço no restaurante" required />
            </div>
            <div>
              <label className={labelStyle}>Conta</label>
              <select value={formData.accountId} onChange={(e) => setFormData({...formData, accountId: e.target.value})} className={inputStyle} required>
                {accounts.map(acc => (<option key={acc.id} value={acc.id}>{acc.name}</option>))}
              </select>
            </div>
            <div>
              <label className={labelStyle}>Data</label>
              <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className={inputStyle} required />
            </div>
            <div>
              <label className={labelStyle}>Valor (R$)</label>
              <input type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} className={inputStyle} placeholder="0,00" required />
            </div>
            <div>
              <label className={labelStyle}>Tipo</label>
              <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value, category: ''})} className={inputStyle}>
                <option value="expense">Despesa</option>
                <option value="income">Receita</option>
              </select>
            </div>
            <div className="relative lg:col-span-2">
              <label className={labelStyle}>Categoria</label>
              <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className={inputStyle} required>
                <option value="">Selecionar...</option>
                {categories.filter(cat => cat.type === formData.type || cat.type === 'both').map(cat => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
              </select>
               {isSuggesting && <div className="absolute top-11 right-3 text-xs text-slate-400">...</div>}
               {suggestion && formData.category !== suggestion.id && (
                <button type="button" onClick={() => setFormData({...formData, category: suggestion.id})} className="absolute top-10 right-3 text-xs bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300 px-2 py-1 rounded-full flex items-center space-x-1 hover:bg-green-200 transition-colors">
                  <Sparkles size={12} />
                  <span>{suggestion.name}</span>
                </button>
              )}
            </div>
          </div>
          <div className="pt-4 space-y-3">
              <div className="flex items-center space-x-3"><input type="checkbox" id="isFixed" checked={isFixed} onChange={(e) => setIsFixed(e.target.checked)} className="h-5 w-5 rounded border-slate-300 text-green-600 focus:ring-green-500" /><label htmlFor="isFixed" className={`${labelStyle} !mb-0`}>Marcar como despesa/receita fixa</label></div>
              <div className="flex items-center space-x-3"><input type="checkbox" id="isRepeating" checked={isRepeating} onChange={(e) => setIsRepeating(e.target.checked)} className="h-5 w-5 rounded border-slate-300 text-green-600 focus:ring-green-500" /><label htmlFor="isRepeating" className={`${labelStyle} !mb-0`}>Repetir transação</label></div>
              {isRepeating && (<div className="pl-8"><label className={labelStyle}>Repetir por mais</label><div className="flex items-center space-x-2"><input type="number" value={repeatCount} onChange={(e) => setRepeatCount(parseInt(e.target.value, 10))} className={`${inputStyle} w-24`} min="1" /><span className="text-slate-600 dark:text-slate-300">meses</span></div></div>)}
          </div>
          <div className="pt-6"><button type="submit" className={btnPrimary}>Adicionar Transação</button></div>
        </form>
      </div>
      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Histórico de Transações</h3>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className={`${inputStyle} w-full sm:w-40`} />
            <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className={`${inputStyle} w-full sm:w-auto`}><option value="all">Todo o Período</option><option value="month">Este Mês</option><option value="3months">Últimos 3 Meses</option></select>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${inputStyle} w-full sm:w-auto`}><option value="all">Todas</option><option value="income">Receitas</option><option value="expense">Despesas</option></select>
          </div>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredTransactions.length > 0 ? filteredTransactions.map(t => {
            const isFuture = new Date(t.date) > new Date();
            return (
            <div key={t.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center justify-between transition-colors">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-green-500">{getCategoryIcon(t.category)}</div>
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-100">{t.description}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    {getCategoryName(t.category)} • {formatDate(t.date)}
                    {t.isFixed && <span className="ml-2 text-xs font-semibold text-blue-500 bg-blue-100 dark:bg-blue-900/50 dark:text-blue-300 px-2 py-0.5 rounded-full">Fixo</span>}
                    {isFuture && <span className="ml-2 text-xs font-semibold text-yellow-500 bg-yellow-100 dark:bg-yellow-900/50 dark:text-yellow-300 px-2 py-0.5 rounded-full">Agendado</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`font-bold text-lg ${t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}</div>
                <button onClick={() => onEditTransaction(t)} className="text-slate-400 hover:text-green-600 dark:hover:text-green-400 p-2 rounded-full transition-colors"><FilePenLine size={18}/></button>
                <button onClick={() => onDeleteTransaction(t.id)} className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 p-2 rounded-full transition-colors"><X size={18}/></button>
              </div>
            </div>
          )}) : <div className="p-8 text-center text-slate-500 dark:text-slate-400">Nenhuma transação encontrada.</div>}
        </div>
      </div>
    </div>
  );
};

// Componente para a Aba de Metas
const GoalsTab = ({ goals, setGoals, formatCurrency, showToast, addFundsToGoal }) => {
    const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState(null);
    const [amountToAdd, setAmountToAdd] = useState('');
    const [newGoal, setNewGoal] = useState({ name: '', targetAmount: '' });

    const labelStyle = "block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300";
    const inputStyle = "w-full p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all duration-200 placeholder-slate-400";
    const btnPrimary = "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-2 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300";
    const btnSecondary = "w-full bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold py-2 px-4 rounded-lg border border-slate-300 dark:border-slate-600 shadow-sm hover:shadow-md transition-all duration-300";

    const handleAddGoal = (e) => {
        e.preventDefault();
        const goalToAdd = { id: Date.now(), name: newGoal.name, targetAmount: parseFloat(newGoal.targetAmount), currentAmount: 0 };
        setGoals(prev => [...prev, goalToAdd]);
        setNewGoal({ name: '', targetAmount: '' });
        setIsAddGoalOpen(false);
        showToast('Meta adicionada com sucesso!', 'success');
    };
    
    const handleDeleteGoal = (id) => {
        setGoals(goals.filter(g => g.id !== id));
        showToast('Meta removida.', 'success');
    };

    const handleOpenAddFunds = (goal) => {
        setSelectedGoal(goal);
        setAmountToAdd('');
    };

    const handleAddFunds = (e) => {
        e.preventDefault();
        const amount = parseFloat(amountToAdd);
        if (amount > 0) {
            addFundsToGoal(selectedGoal.id, amount);
            setSelectedGoal(null);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center"><h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Minhas Metas</h2><button onClick={() => setIsAddGoalOpen(true)} className={btnPrimary}>Nova Meta</button></div>
            <Modal isOpen={isAddGoalOpen} onClose={() => setIsAddGoalOpen(false)} title="Criar Nova Meta">
                <form onSubmit={handleAddGoal} className="space-y-4">
                    <div><label className={labelStyle}>Nome da Meta</label><input type="text" value={newGoal.name} onChange={e => setNewGoal({...newGoal, name: e.target.value})} className={inputStyle} placeholder="Ex: Viagem para a praia" required /></div>
                    <div><label className={labelStyle}>Valor Alvo (R$)</label><input type="number" value={newGoal.targetAmount} onChange={e => setNewGoal({...newGoal, targetAmount: e.target.value})} className={inputStyle} placeholder="1500" required /></div>
                    <div className="flex justify-end pt-4"><button type="submit" className={btnPrimary}>Criar Meta</button></div>
                </form>
            </Modal>
            <Modal isOpen={!!selectedGoal} onClose={() => setSelectedGoal(null)} title={`Adicionar fundos para: ${selectedGoal?.name}`}>
                <form onSubmit={handleAddFunds} className="space-y-4">
                    <div><label className={labelStyle}>Valor a adicionar (R$)</label><input type="number" value={amountToAdd} onChange={e => setAmountToAdd(e.target.value)} className={inputStyle} placeholder="100,00" required /></div>
                    <div className="flex justify-end pt-4"><button type="submit" className={btnPrimary}>Confirmar</button></div>
                </form>
            </Modal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {goals.length > 0 ? goals.map(goal => {
                    const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
                    return (
                        <div key={goal.id} className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border dark:border-slate-700 flex flex-col transition-transform hover:scale-105 duration-300">
                            <div className="flex-grow">
                                <div className="flex justify-between items-start"><h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{goal.name}</h3><button onClick={() => handleDeleteGoal(goal.id)} className="text-slate-400 hover:text-red-500"><X size={18}/></button></div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{formatCurrency(goal.currentAmount)} / <span className="font-medium">{formatCurrency(goal.targetAmount)}</span></p>
                                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 my-4"><div className="bg-gradient-to-r from-green-400 to-emerald-500 h-3 rounded-full" style={{ width: `${progress > 100 ? 100 : progress}%` }}></div></div>
                                <p className="text-right font-semibold text-green-600 dark:text-green-400">{progress.toFixed(0)}%</p>
                            </div>
                            <div className="mt-6"><button onClick={() => handleOpenAddFunds(goal)} className={btnSecondary}>Adicionar Dinheiro</button></div>
                        </div>
                    );
                }) : <p className="text-slate-500 dark:text-slate-400 md:col-span-2 lg:col-span-3 text-center py-10">Você ainda não tem nenhuma meta. Que tal criar uma?</p>}
            </div>
        </div>
    );
};

// Componente para a Aba de Contas
const AccountsTab = ({ accounts, setAccounts, showToast, formatCurrency, transactions }) => {
    const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
    const [newAccount, setNewAccount] = useState({ name: '', type: 'checking' });
    
    const labelStyle = "block mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300";
    const inputStyle = "w-full p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all duration-200 placeholder-slate-400";
    const btnPrimary = "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-2 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300";

    const accountBalances = useMemo(() => {
        const balances = {};
        accounts.forEach(acc => {
            balances[acc.id] = transactions
                .filter(t => t.accountId === acc.id)
                .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
        });
        return balances;
    }, [accounts, transactions]);

    const handleAddAccount = (e) => {
        e.preventDefault();
        setAccounts(prev => [...prev, { id: Date.now(), ...newAccount }]);
        setNewAccount({ name: '', type: 'checking' });
        setIsAddAccountOpen(false);
        showToast('Conta adicionada com sucesso!', 'success');
    };

    const handleDeleteAccount = (id) => {
        if (accounts.length <= 1) {
            showToast('Não pode apagar a sua única conta!', 'error');
            return;
        }
        setAccounts(accounts.filter(acc => acc.id !== id));
        showToast('Conta removida.', 'success');
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center"><h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Minhas Contas</h2><button onClick={() => setIsAddAccountOpen(true)} className={btnPrimary}>Nova Conta</button></div>
            <Modal isOpen={isAddAccountOpen} onClose={() => setIsAddAccountOpen(false)} title="Criar Nova Conta">
                <form onSubmit={handleAddAccount} className="space-y-4">
                    <div><label className={labelStyle}>Nome da Conta</label><input type="text" value={newAccount.name} onChange={e => setNewAccount({ ...newAccount, name: e.target.value })} className={inputStyle} placeholder="Ex: Carteira" required /></div>
                    <div><label className={labelStyle}>Tipo de Conta</label><select value={newAccount.type} onChange={e => setNewAccount({ ...newAccount, type: e.target.value })} className={inputStyle}><option value="checking">Conta Corrente</option><option value="savings">Poupança</option><option value="credit">Cartão de Crédito</option><option value="cash">Dinheiro</option></select></div>
                    <div className="flex justify-end pt-4"><button type="submit" className={btnPrimary}>Criar Conta</button></div>
                </form>
            </Modal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {accounts.map(acc => (
                    <div key={acc.id} className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border dark:border-slate-700 relative transition-transform hover:scale-105 duration-300">
                        <button onClick={() => handleDeleteAccount(acc.id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500"><X size={18}/></button>
                        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{acc.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{acc.type}</p>
                        <p className="text-3xl font-bold text-slate-800 dark:text-slate-100 mt-4">{formatCurrency(accountBalances[acc.id] || 0)}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Componente da Tela de Login
const LoginScreen = ({ handleAuth, authForm, setAuthForm }) => {
    const [isRegister, setIsRegister] = useState(false);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-black flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden backdrop-blur-sm border border-white/20">
                <form onSubmit={(e) => handleAuth(e, isRegister ? 'register' : 'login')} className="p-10 flex flex-col gap-6 text-center">
                    <div className="flex items-center justify-center space-x-3 mb-4">
                        <Landmark className="text-green-600" size={32}/>
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">FinancePro</h1>
                    </div>
                    <span className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                        {isRegister ? 'Crie a sua conta' : 'Bem-vindo de volta'}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                        {isRegister ? 'Comece a organizar as suas finanças hoje.' : 'Faça login para aceder ao seu painel.'}
                    </span>
                    <div className="space-y-4 my-4 w-full">
                        {isRegister && (
                            <input 
                                type="text" 
                                className="w-full p-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all duration-200 placeholder-slate-400" 
                                placeholder="Nome Completo" 
                                value={authForm.name} 
                                onChange={(e) => setAuthForm({...authForm, name: e.target.value})} 
                            />
                        )}
                        <input 
                            type="email" 
                            className="w-full p-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all duration-200 placeholder-slate-400" 
                            placeholder="Email" 
                            value={authForm.email} 
                            onChange={(e) => setAuthForm({...authForm, email: e.target.value})} 
                        />
                        <input 
                            type="password" 
                            className="w-full p-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all duration-200 placeholder-slate-400" 
                            placeholder="Senha" 
                            value={authForm.password} 
                            onChange={(e) => setAuthForm({...authForm, password: e.target.value})} 
                        />
                    </div>
                    <button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                        {isRegister ? 'Criar Conta' : 'Entrar'}
                    </button>
                </form>
                <div className="p-6 text-sm bg-slate-50 dark:bg-slate-800/30 text-center">
                    <p className="text-slate-600 dark:text-slate-400">
                        {isRegister ? 'Já tem uma conta?' : 'Não tem uma conta?'}
                        <button onClick={() => setIsRegister(!isRegister)} className="font-bold text-green-600 hover:text-green-500 dark:text-green-500 dark:hover:text-green-400 transition-colors ml-2 bg-transparent border-none cursor-pointer">
                            {isRegister ? 'Faça login' : 'Registe-se'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};


// --- COMPONENTE PRINCIPAL ---
const App = () => {
  // Estados
  const [user, setUser] = useLocalStorage('finance-pro-user', null);
  const [transactions, setTransactions] = useLocalStorage('finance-pro-transactions', []);
  const [goals, setGoals] = useLocalStorage('finance-pro-goals', []);
  const [theme, setTheme] = useLocalStorage('finance-pro-theme', 'light');
  const [accounts, setAccounts] = useLocalStorage('finance-pro-accounts', []);
  const [categories, setCategories] = useLocalStorage('finance-pro-categories', [
    { id: 'salary', name: 'Salário', icon: <Wallet size={24}/>, type: 'income' },
    { id: 'freelance', name: 'Freelance', icon: <Laptop size={24}/>, type: 'income' },
    { id: 'investment', name: 'Investimentos', icon: <TrendingUp size={24}/>, type: 'income' },
    { id: 'food', name: 'Alimentação', icon: <Utensils size={24}/>, type: 'expense' },
    { id: 'transport', name: 'Transporte', icon: <Car size={24}/>, type: 'expense' },
    { id: 'housing', name: 'Moradia', icon: <Home size={24}/>, type: 'expense' },
    { id: 'health', name: 'Saúde', icon: <HeartPulse size={24}/>, type: 'expense' },
    { id: 'education', name: 'Educação', icon: <GraduationCap size={24}/>, type: 'expense' },
    { id: 'entertainment', name: 'Lazer', icon: <Ticket size={24}/>, type: 'expense' },
    { id: 'shopping', name: 'Compras', icon: <ShoppingBag size={24}/>, type: 'expense' },
    { id: 'bills', name: 'Contas', icon: <FileText size={24}/>, type: 'expense' },
    { id: 'goals', name: 'Metas', icon: <Target size={24}/>, type: 'expense' },
    { id: 'other', name: 'Outros', icon: <Package size={24}/>, type: 'both' }
  ]);
  
  const [showLogin, setShowLogin] = useState(!user);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  
  // Efeitos
  useEffect(() => {
    setShowLogin(!user);
    if(user && accounts.length === 0) {
        setAccounts([{id: 1, name: 'Carteira', type: 'cash'}]);
    }
  }, [user]);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  // Funções
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type }), 3000);
  };
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const handleAuth = (e, action) => {
    e.preventDefault();
    if (action === 'recover') {
        showToast('Instruções de recuperação enviadas para o seu email.', 'success');
        return;
    }
    const initials = (authForm.name || 'Usuário').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const userData = { name: authForm.name || 'Usuário', email: authForm.email, initials };
    setUser(userData);
    if (transactions.length === 0) {
        const defaultAccountId = accounts[0]?.id || 1;
        setTransactions([
            { id: 1, description: 'Salário Mensal', amount: 5000, type: 'income', category: 'salary', date: new Date(new Date().setDate(1)).toISOString(), isFixed: true, accountId: defaultAccountId },
            { id: 2, description: 'Supermercado', amount: 350.50, type: 'expense', category: 'food', date: new Date(new Date().setDate(5)).toISOString(), isFixed: false, accountId: defaultAccountId },
        ]);
    }
    showToast(`Bem-vindo, ${userData.name}!`, 'success');
  };
  const logout = () => setUser(null);
  const addTransaction = (data) => {
    const { repeatCount, ...transactionData } = data;
    const newTransactions = [];
    for (let i = 0; i < repeatCount; i++) {
        const transactionDate = new Date(transactionData.date);
        transactionDate.setUTCMonth(transactionDate.getUTCMonth() + i);
        newTransactions.push({ ...transactionData, id: Date.now() + i, date: transactionDate.toISOString() });
    }
    setTransactions(prev => [...prev, ...newTransactions].sort((a, b) => new Date(b.date) - new Date(a.date)));
    showToast(`${newTransactions.length} transaç${newTransactions.length > 1 ? 'ões' : 'ão'} adicionada${newTransactions.length > 1 ? 's' : ''}!`, 'success');
  };
  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    showToast('Transação removida.', 'success');
  };
  const handleEditTransaction = (transaction) => {
      setEditingTransaction(transaction);
      setIsEditModalOpen(true);
  };
  const saveTransaction = (updatedTransaction) => {
      setTransactions(prev => prev.map(t => t.id === updatedTransaction.id ? updatedTransaction : t));
      showToast('Transação atualizada!', 'success');
  };
  const addFundsToGoal = (goalId, amount) => {
    let goalName = '';
    setGoals(currentGoals => currentGoals.map(goal => {
        if (goal.id === goalId) {
            goalName = goal.name;
            return { ...goal, currentAmount: goal.currentAmount + amount };
        }
        return goal;
    }));
    const contributionTransaction = {
        description: `Contribuição para a meta: "${goalName}"`, amount: amount, type: 'expense', category: 'goals',
        date: new Date().toISOString(), isFixed: false, repeatCount: 1, accountId: accounts.find(a => a.type !== 'credit')?.id || accounts[0]?.id
    };
    addTransaction(contributionTransaction);
    showToast(`${formatCurrency(amount)} adicionados à meta!`, 'success');
  };
  
  const callGemini = useCallback(async (prompt) => {
    // Substitua "SUA_CHAVE_API_AQUI" pela sua chave de API real do Google Gemini.
    const apiKey = "SUA_CHAVE_API_AQUI"; 
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
    
    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || "";
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      showToast('Erro ao comunicar com a IA.', 'error');
      return "";
    }
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f97316', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];
  const formatCurrency = (amount) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount || 0);
  const formatDate = (date) => new Date(date).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  const getCategoryName = useCallback((categoryId) => categories.find(c => c.id === categoryId)?.name || categoryId, [categories]);
  const getCategoryIcon = useCallback((categoryId) => categories.find(c => c.id === categoryId)?.icon || <Package size={24}/>, [categories]);
  
  const calculateMetrics = (currentGoals) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const totalBalance = transactions.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
    const totalReserved = currentGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);
    const availableBalance = totalBalance - totalReserved;
    const monthlyTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear && tDate <= now;
    });
    const monthlyIncome = monthlyTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const monthlyExpenses = monthlyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const savingsRate = monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100) : 0;
    return { monthlyIncome, monthlyExpenses, totalBalance, savingsRate, totalReserved, availableBalance };
  };

  const getEvolutionData = () => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const data = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - i); return { name: months[d.getMonth()], Receitas: 0, Despesas: 0 }; }).reverse();
    transactions.forEach(t => {
        const monthStr = months[new Date(t.date).getMonth()];
        const monthData = data.find(d => d.name === monthStr);
        if (monthData) {
            if (t.type === 'income') monthData.Receitas += t.amount;
            else monthData.Despesas += t.amount;
        }
    });
    return data;
  };
  const getCategoryData = () => {
    const categoryTotals = transactions.filter(t => t.type === 'expense').reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + t.amount; return acc; }, {});
    return Object.entries(categoryTotals).map(([category, amount]) => ({ name: getCategoryName(category), value: amount })).sort((a, b) => b.value - a.value).slice(0, 5);
  };
  
  // Renderização
  if (showLogin) {
    return <LoginScreen handleAuth={handleAuth} authForm={authForm} setAuthForm={setAuthForm} />
  }

  const metrics = calculateMetrics(goals);
  const categoryData = getCategoryData();
  const evolutionData = getEvolutionData();
  const chartTextColor = theme === 'light' ? '#475569' : '#cbd5e1';
  const tooltipStyle = {
      backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(30, 41, 59, 0.8)',
      border: `1px solid ${theme === 'light' ? '#e2e8f0' : '#334155'}`,
      backdropFilter: 'blur(4px)',
      borderRadius: '0.75rem',
      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
  };

  return (
    <>
      <style>{`
        .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
        }
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div className={`fixed top-5 right-5 z-[100] transition-transform duration-300 ${toast.show ? 'translate-x-0' : 'translate-x-[120%]'}`}><div className={`p-4 rounded-lg shadow-lg text-white ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>{toast.message}</div></div>
      <EditTransactionModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} transaction={editingTransaction} onSave={saveTransaction} categories={categories} accounts={accounts} />
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
        <header className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg text-slate-700 dark:text-slate-200 shadow-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-3"><Landmark className="text-green-600" size={28}/><h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">FinancePro</h1></div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <span className="hidden sm:block font-medium text-slate-600 dark:text-slate-300">Bem-vindo, {user?.name}</span>
              <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center font-bold text-white text-sm">{user?.initials}</div>
              <button onClick={toggleTheme} className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 p-2 rounded-full text-sm transition-colors">{theme === 'light' ? <Moon /> : <Sun />}</button>
              <button onClick={logout} className="bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold py-2 px-4 rounded-lg border border-slate-300 dark:border-slate-600 shadow-sm hover:shadow-md transition-all duration-300 !px-3 !py-2">Sair</button>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white/50 dark:bg-slate-800/50 rounded-xl shadow-sm mb-8 p-1.5 flex flex-wrap border border-slate-200 dark:border-slate-700 backdrop-blur-sm">
            {[ { id: 'dashboard', label: 'Dashboard' }, { id: 'transactions', label: 'Transações' }, { id: 'accounts', label: 'Contas' }, { id: 'goals', label: 'Metas' }, { id: 'analysis', label: 'Análise' } ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 py-3 px-2 sm:px-4 rounded-lg font-semibold text-sm sm:text-base transition-all duration-300 ${activeTab === tab.id ? 'bg-white dark:bg-slate-700 text-green-600 shadow-md' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-700/50'}`}>{tab.label}</button>
            ))}
          </div>

          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700"><div className="flex justify-between items-center mb-2"><div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Saldo Disponível</div><Banknote className="text-slate-400"/></div><div className="text-4xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">{formatCurrency(metrics.availableBalance)}</div></div>
                  <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700"><div className="flex justify-between items-center mb-2"><div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Reservado p/ Metas</div><Target className="text-slate-400"/></div><div className="text-4xl font-bold text-yellow-600 dark:text-yellow-400 tracking-tight">{formatCurrency(metrics.totalReserved)}</div></div>
                  <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700"><div className="flex justify-between items-center mb-2"><div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Receitas (Mês)</div><ArrowUpRight className="text-green-500"/></div><div className="text-4xl font-bold text-green-600 dark:text-green-400 tracking-tight">{formatCurrency(metrics.monthlyIncome)}</div></div>
                  <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700"><div className="flex justify-between items-center mb-2"><div className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Despesas (Mês)</div><ArrowDownLeft className="text-red-500"/></div><div className="text-4xl font-bold text-red-600 dark:text-red-400 tracking-tight">{formatCurrency(metrics.monthlyExpenses)}</div></div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Fluxo de Caixa - Últimos 6 Meses</h3>
                  <ResponsiveContainer width="100%" height={300}><LineChart data={evolutionData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" stroke={theme === 'light' ? '#e2e8f0' : '#334155'} /><XAxis dataKey="name" tick={{ fill: chartTextColor }} /><YAxis tickFormatter={(value) => `R$${value/1000}k`} tick={{ fill: chartTextColor }} /><Tooltip contentStyle={tooltipStyle} /><Legend wrapperStyle={{ color: chartTextColor }} /><Line type="monotone" dataKey="Receitas" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8, stroke: theme === 'light' ? '#fff' : '#1e293b', strokeWidth: 2 }} /><Line type="monotone" dataKey="Despesas" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8, stroke: theme === 'light' ? '#fff' : '#1e293b', strokeWidth: 2 }} /></LineChart></ResponsiveContainer>
                </div>
                <div className="lg:col-span-2 bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Top 5 Despesas</h3>
                  <ResponsiveContainer width="100%" height={300}>{categoryData.length > 0 ? (<PieChart><Pie data={categoryData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} dataKey="value" paddingAngle={5}>{categoryData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke={theme === 'light' ? '#fff' : '#1e293b'} strokeWidth={2} />))}</Pie><Tooltip contentStyle={tooltipStyle} /><Legend wrapperStyle={{ color: chartTextColor }} /></PieChart>) : <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">Não há despesas para exibir.</div>}</ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && <TransactionsTab transactions={transactions} categories={categories} onAddTransaction={addTransaction} onDeleteTransaction={deleteTransaction} onEditTransaction={handleEditTransaction} formatCurrency={formatCurrency} formatDate={formatDate} getCategoryName={getCategoryName} getCategoryIcon={getCategoryIcon} accounts={accounts} callGemini={callGemini} />}
          {activeTab === 'accounts' && <AccountsTab accounts={accounts} setAccounts={setAccounts} showToast={showToast} formatCurrency={formatCurrency} transactions={transactions} />}
          {activeTab === 'analysis' && <AnalysisTab transactions={transactions} formatCurrency={formatCurrency} getCategoryName={getCategoryName} evolutionData={evolutionData} theme={theme} callGemini={callGemini} formatDate={formatDate} />}
          {activeTab === 'goals' && <GoalsTab goals={goals} setGoals={setGoals} formatCurrency={formatCurrency} showToast={showToast} addFundsToGoal={addFundsToGoal} />}
        </main>
      </div>
    </>
  );
};

// A aba de análise foi modificada nesta atualização
const AnalysisTab = ({ transactions, formatCurrency, getCategoryName, evolutionData, theme, callGemini, formatDate }) => {
  const [analysisResult, setAnalysisResult] = useState("");
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  
  const btnPrimary = "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-2 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed";

  const handleGenerateAnalysis = async () => {
    setIsLoadingAnalysis(true);
    setAnalysisResult("");

    const recentTransactions = transactions.slice(0, 20).map(t => 
      `${t.type === 'income' ? 'Receita' : 'Despesa'}: ${t.description} - ${formatCurrency(t.amount)} em ${formatDate(t.date)}`
    ).join('\n');

    const prompt = `Você é um consultor financeiro. Analise a seguinte lista de transações recentes e forneça uma análise curta e objetiva com 2 ou 3 dicas práticas para o utilizador melhorar as suas finanças. Use markdown simples para formatar. Transações:\n${recentTransactions}`;
    
    const result = await callGemini(prompt);
    setAnalysisResult(result);
    setIsLoadingAnalysis(false);
  };

  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
  const categoryTotals = {};
  expenseTransactions.forEach(t => { categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount; });
  const analysis = Object.entries(categoryTotals).map(([category, amount]) => ({ category: getCategoryName(category), amount: amount, percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0 })).sort((a, b) => b.amount - a.amount);
  const chartTextColor = theme === 'light' ? '#475569' : '#cbd5e1';
  const tooltipStyle = {
      backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(30, 41, 59, 0.8)',
      border: `1px solid ${theme === 'light' ? '#e2e8f0' : '#334155'}`,
      backdropFilter: 'blur(4px)',
      borderRadius: '0.75rem',
      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
  };


  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Análise Inteligente com IA</h3>
          <button onClick={handleGenerateAnalysis} disabled={isLoadingAnalysis} className={`${btnPrimary} flex items-center space-x-2`}>
            <Sparkles size={16}/>
            <span>{isLoadingAnalysis ? "A analisar..." : "Gerar Análise"}</span>
          </button>
        </div>
        {isLoadingAnalysis && <div className="text-center text-slate-500 dark:text-slate-400 py-8">A IA está a analisar as suas finanças...</div>}
        {analysisResult && (
          <div className="prose prose-slate dark:prose-invert max-w-none mt-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg" dangerouslySetInnerHTML={{ __html: analysisResult.replace(/\n/g, '<br />') }} />
        )}
      </div>

      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Evolução Financeira (Últimos 6 Meses)</h3>
         <ResponsiveContainer width="100%" height={300}>
            <BarChart data={evolutionData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'light' ? '#e2e8f0' : '#334155'} />
              <XAxis dataKey="name" tick={{ fill: chartTextColor }} />
              <YAxis tickFormatter={(value) => `R$${value/1000}k`} tick={{ fill: chartTextColor }} />
              <Tooltip contentStyle={tooltipStyle} cursor={{fill: theme === 'light' ? 'rgba(200, 200, 200, 0.3)' : 'rgba(100, 100, 100, 0.3)'}} />
              <Legend wrapperStyle={{ color: chartTextColor }} />
              <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">Análise de Gastos por Categoria</h3>
          <div className="space-y-5">
            {analysis.length > 0 ? analysis.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{item.category}</span>
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{formatCurrency(item.amount)} ({item.percentage}%)</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                  <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-2.5 rounded-full" style={{ width: `${item.percentage}%` }}></div>
                </div>
              </div>
            )) : <p className="text-slate-500 dark:text-slate-400">Não há despesas para analisar.</p>}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6">Recomendações</h3>
          <div className="space-y-4">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-600 rounded-r-lg p-4 flex items-start space-x-4">
              <span className="text-yellow-600 text-2xl mt-1">💡</span>
              <div>
                <h4 className="font-bold text-yellow-800 dark:text-yellow-200">Defina Metas de Gastos</h4>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">Considere criar metas para as categorias com maiores despesas para um melhor controlo.</p>
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 dark:border-blue-600 rounded-r-lg p-4 flex items-start space-x-4">
              <span className="text-blue-600 text-2xl mt-1">📊</span>
              <div>
                <h4 className="font-bold text-blue-800 dark:text-blue-200">Revisão Semanal</h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">Revise as suas despesas semanalmente para identificar e cortar gastos desnecessários.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
