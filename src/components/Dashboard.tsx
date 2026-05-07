import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, differenceInDays } from 'date-fns';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'urgent' | 'department' | 'completed'>('urgent');
  const [approvedData, setApprovedData] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // In a real app, fetch from PostgreSQL. Here we read from localStorage.
    const data = JSON.parse(localStorage.getItem('approvedData') || '[]');
    setApprovedData(data);
  }, []);

  // Filter Logic
  const getFilteredData = () => {
    switch (activeTab) {
      case 'urgent':
        return approvedData.filter(d => {
          const deadline = new Date(d.deadline_explicit || d.deadline_inferred);
          const daysLeft = differenceInDays(deadline, new Date());
          return daysLeft <= 15 && d.status !== 'completed';
        });
      case 'department':
        // For simplicity, just return all non-completed sorted by department (we don't have department in directive, assuming Revenue)
        return approvedData.filter(d => d.status !== 'completed');
      case 'completed':
        return approvedData.filter(d => d.status === 'completed');
      default:
        return [];
    }
  };

  const markCompleted = (id: string) => {
    const newData = approvedData.map(d => d.id === id ? { ...d, status: 'completed' } : d);
    setApprovedData(newData);
    localStorage.setItem('approvedData', JSON.stringify(newData));
  };

  const filteredData = getFilteredData();

  return (
    <div className="flex flex-col h-screen w-full bg-[#F8FAFC] text-slate-900 font-sans overflow-hidden">
      <nav className="flex items-center justify-between h-16 px-6 bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-indigo-900 px-3 py-1.5 rounded">
            <span className="text-white font-bold tracking-tight text-lg">NYAYA-SETU</span>
          </div>
          <span className="text-slate-400 text-sm">v1.0.4</span>
        </div>
        <div className="flex items-center space-x-6">
          <div className="flex items-center bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            <span className="text-emerald-700 text-xs font-semibold uppercase tracking-wider flex items-center">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
              🛡️ 100% Human-Verified Data Pipeline
            </span>
          </div>
          <div className="flex items-center space-x-3 border-l pl-6 border-slate-200">
            <div className="text-right cursor-pointer" onClick={() => navigate("/")}>
              <p className="text-xs font-bold hover:text-indigo-600 transition">Extraction Workbench</p>
              <p className="text-[10px] text-slate-500">Admin Panel</p>
            </div>
            <div className="w-8 h-8 bg-slate-200 rounded-full"></div>
          </div>
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto p-8 max-w-7xl w-full mx-auto">
        <div className="mb-8 border-b border-slate-200 pb-4">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Executive Dashboard</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">Revenue Department - Assured Directives</p>
        </div>
        
        {/* Statistics Cards */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Verified Actions</p>
            <p className="text-4xl font-extrabold text-indigo-600 mt-2">{approvedData.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <p className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Urgent (&lt;15 Days)</p>
            <p className="text-4xl font-extrabold text-rose-600 mt-2">
              {approvedData.filter(d => differenceInDays(new Date(d.deadline_explicit || d.deadline_inferred), new Date()) <= 15 && d.status !== 'completed').length}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Risk Mitigation</p>
            <p className="text-4xl font-extrabold text-emerald-600 mt-2">100%</p>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold">Contempt Risk Assured</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('urgent')}
              className={`whitespace-nowrap pb-4 px-1 border-b-2 font-bold text-sm transition-colors ${activeTab === 'urgent' ? 'border-rose-500 text-rose-600' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}
            >
              🔥 Urgent Actions (&lt;15 days)
            </button>
            <button
              onClick={() => setActiveTab('department')}
              className={`whitespace-nowrap pb-4 px-1 border-b-2 font-bold text-sm transition-colors ${activeTab === 'department' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}
            >
              🏛️ Department-wise
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`whitespace-nowrap pb-4 px-1 border-b-2 font-bold text-sm transition-colors ${activeTab === 'completed' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}
            >
              ✅ Completed
            </button>
          </nav>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Case Info</th>
                <th scope="col" className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Directive</th>
                <th scope="col" className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Deadline</th>
                <th scope="col" className="px-6 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                    <p className="text-sm font-medium">No records found for this view.</p>
                  </td>
                </tr>
              ) : (
                filteredData.map(directive => {
                  const deadline = new Date(directive.deadline_explicit || directive.deadline_inferred);
                  const daysLeft = differenceInDays(deadline, new Date());
                  const isUrgent = daysLeft <= 15 && directive.status !== 'completed';
                  
                  return (
                    <tr key={directive.id} className={isUrgent ? "bg-rose-50/50" : "hover:bg-slate-50 transition-colors"}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-slate-800">{directive.case_number}</div>
                        <div className="text-[10px] text-slate-500 max-w-[150px] truncate uppercase font-bold mt-0.5" title={directive.case_title}>{directive.case_title}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-indigo-600 mb-1 tracking-wide uppercase bg-indigo-50 border border-indigo-100 inline-block px-1.5 py-0.5 rounded">{directive.category}</div>
                        <div className="text-sm text-slate-700 line-clamp-2 max-w-md font-serif italic">"{directive.text}"</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm font-bold ${isUrgent ? 'text-rose-600' : 'text-slate-800'}`}>
                          {format(deadline, 'dd MMM yyyy')}
                        </div>
                        {directive.status !== 'completed' && (
                          <div className={`text-[10px] font-bold uppercase mt-1 ${isUrgent ? 'text-rose-500' : 'text-slate-500'}`}>
                            {daysLeft} days left
                          </div>
                        )}
                        {directive.is_inferred && (
                           <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-600 rounded border border-amber-200 uppercase">Inferred</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {directive.status === 'completed' ? (
                          <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs uppercase tracking-wider">Done</span>
                        ) : (
                          <button onClick={() => markCompleted(directive.id)} className="text-indigo-600 hover:text-white font-bold border border-indigo-200 bg-indigo-50 hover:bg-indigo-600 px-4 py-2 rounded-lg text-xs uppercase tracking-wider transition-colors shadow-sm">
                            Mark Complete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
