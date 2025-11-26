import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, Percent, Calendar, TrendingUp, AlertCircle, Settings, ArrowUpRight, ArrowDownRight } from 'lucide-react';

// --- DATASETS ---

// Annual Total Returns (Nominal, Dividend Reinvested where available)
// S&P 500: Historical Proxy
// VWELX: Vanguard Wellington
// XLP: Consumer Staples (Inception ~1998, full year 1999)
// USMV: Min Vol (Inception ~2011, full year 2012/2013)
// Note: Partial/missing years are null.

const HISTORICAL_RETURNS = [
  { year: 1984, sp500: 6.27, vwelx: 6.43, xlp: null, usmv: null },
  { year: 1985, sp500: 31.73, vwelx: 25.77, xlp: null, usmv: null },
  { year: 1986, sp500: 18.67, vwelx: 15.82, xlp: null, usmv: null },
  { year: 1987, sp500: 5.25, vwelx: 3.33, xlp: null, usmv: null },
  { year: 1988, sp500: 16.61, vwelx: 20.45, xlp: null, usmv: null },
  { year: 1989, sp500: 31.69, vwelx: 25.98, xlp: null, usmv: null },
  { year: 1990, sp500: -3.10, vwelx: -2.81, xlp: null, usmv: null },
  { year: 1991, sp500: 30.47, vwelx: 22.08, xlp: null, usmv: null },
  { year: 1992, sp500: 7.62, vwelx: 12.00, xlp: null, usmv: null },
  { year: 1993, sp500: 10.08, vwelx: 13.38, xlp: null, usmv: null },
  { year: 1994, sp500: 1.32, vwelx: -0.47, xlp: null, usmv: null },
  { year: 1995, sp500: 37.58, vwelx: 32.93, xlp: null, usmv: null },
  { year: 1996, sp500: 22.96, vwelx: 16.10, xlp: null, usmv: null },
  { year: 1997, sp500: 33.36, vwelx: 23.23, xlp: null, usmv: null },
  { year: 1998, sp500: 28.58, vwelx: 13.22, xlp: null, usmv: null },
  { year: 1999, sp500: 21.04, vwelx: 33.03, xlp: -16.50, usmv: null },
  { year: 2000, sp500: -9.10, vwelx: 10.89, xlp: 21.46, usmv: null },
  { year: 2001, sp500: -11.89, vwelx: 4.18, xlp: -11.32, usmv: null },
  { year: 2002, sp500: -22.10, vwelx: -6.91, xlp: -21.92, usmv: null },
  { year: 2003, sp500: 28.68, vwelx: 20.74, xlp: 9.11, usmv: null },
  { year: 2004, sp500: 10.88, vwelx: 11.18, xlp: 4.24, usmv: null },
  { year: 2005, sp500: 4.91, vwelx: 6.82, xlp: -0.56, usmv: null },
  { year: 2006, sp500: 15.79, vwelx: 14.96, xlp: 11.67, usmv: null },
  { year: 2007, sp500: 5.49, vwelx: 8.33, xlp: 8.27, usmv: null },
  { year: 2008, sp500: -37.00, vwelx: -22.30, xlp: -15.13, usmv: null },
  { year: 2009, sp500: 26.46, vwelx: 22.24, xlp: 11.29, usmv: null },
  { year: 2010, sp500: 15.06, vwelx: 10.94, xlp: 12.09, usmv: null },
  { year: 2011, sp500: 2.11, vwelx: 3.87, xlp: 10.79, usmv: null },
  { year: 2012, sp500: 16.00, vwelx: 12.56, xlp: 8.85, usmv: null }, // USMV inception late 2011
  { year: 2013, sp500: 32.39, vwelx: 19.69, xlp: 24.44, usmv: 25.5 }, // USMV estimated full year
  { year: 2014, sp500: 13.69, vwelx: 9.84, xlp: 14.85, usmv: 17.1 }, // USMV estimated
  { year: 2015, sp500: 1.38, vwelx: 0.55, xlp: 6.10, usmv: 5.5 },
  { year: 2016, sp500: 11.96, vwelx: 11.02, xlp: 2.85, usmv: 10.5 },
  { year: 2017, sp500: 21.83, vwelx: 14.72, xlp: 10.64, usmv: 19.0 },
  { year: 2018, sp500: -4.38, vwelx: -3.43, xlp: -9.78, usmv: 1.4 },
  { year: 2019, sp500: 31.49, vwelx: 22.51, xlp: 24.58, usmv: 27.8 },
  { year: 2020, sp500: 18.40, vwelx: 10.60, xlp: 8.63, usmv: 5.6 },
  { year: 2021, sp500: 28.71, vwelx: 19.01, xlp: 9.51, usmv: 20.8 },
  { year: 2022, sp500: -18.11, vwelx: -14.32, xlp: -6.85, usmv: -9.3 },
  { year: 2023, sp500: 26.29, vwelx: 14.33, xlp: -4.02, usmv: 10.2 },
  { year: 2024, sp500: 25.02, vwelx: 14.76, xlp: 9.06, usmv: 15.8 }, // YTD Nov 2025 proj or actual 2024
];

// --- COMPONENTS ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${className}`}>
    {children}
  </div>
);

const ToggleButton = ({ label, active, onClick, color }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 border ${
      active
        ? `bg-${color}-50 text-${color}-700 border-${color}-200 shadow-sm`
        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
    }`}
  >
    <div className="flex items-center gap-2">
      {active && <div className={`w-2 h-2 rounded-full bg-${color}-500`} />}
      {label}
    </div>
  </button>
);

const NumberInput = ({ label, value, onChange, prefix = "", suffix = "" }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</label>
    <div className="relative">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{prefix}</span>}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`w-full bg-slate-50 border border-slate-200 rounded-lg py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all ${prefix ? 'pl-8' : 'pl-3'} ${suffix ? 'pr-8' : 'pr-3'}`}
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{suffix}</span>}
    </div>
  </div>
);

const SelectInput = ({ label, value, onChange, options }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all cursor-pointer"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  </div>
);

const Currency = ({ value, className = "", sign = false }) => {
  if (value === null || value === undefined) return <span className="text-slate-300">-</span>;
  const formatted = new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD',
    maximumFractionDigits: 0,
    signDisplay: sign ? 'always' : 'auto'
  }).format(value);
  return <span className={className}>{formatted}</span>;
}

const Percentage = ({ value, className = "" }) => {
  if (value === null || value === undefined) return null;
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: 'always'
  }).format(value / 100);
  return <span className={className}>{formatted}</span>;
}

// --- MAIN APP ---

const App = () => {
  // --- STATE ---
  const [activeAssets, setActiveAssets] = useState({
    sp500: true,
    vwelx: false,
    xlp: false,
    usmv: false,
  });

  const [startValue, setStartValue] = useState(1000000);
  const [withdrawalRate, setWithdrawalRate] = useState(4.0);
  const [startYear, setStartYear] = useState(1984);
  const [withdrawalMode, setWithdrawalMode] = useState('initial'); // 'initial' or 'current'

  // --- CALCULATIONS ---
  const simulationData = useMemo(() => {
    const assets = Object.keys(activeAssets).filter(k => activeAssets[k]);
    if (assets.length === 0) return [];

    // Filter years based on start year
    const relevantYears = HISTORICAL_RETURNS.filter(d => d.year >= startYear);
    
    // Initialize simulation rows
    const results = [];
    
    // Track current values for each asset
    let currentValues = {};
    assets.forEach(a => currentValues[a] = startValue);

    relevantYears.forEach((data) => {
      const row = { year: data.year };
      
      assets.forEach(asset => {
        const returnPct = data[asset];
        let val = currentValues[asset];

        if (returnPct === null) {
             val = 0; 
             row[asset] = null;
             row[`${asset}_growth`] = null;
             row[`${asset}_growthPct`] = null;
             row[`${asset}_withdrawal`] = null;
             row[`${asset}_withdrawalPct`] = null;
        } else {
             // Check if this is the first valid year
             if (row[asset] === undefined && (results.length === 0 || results[results.length-1][asset] === null)) {
                val = startValue; 
             } else {
                val = currentValues[asset];
             }

             // Calculate Withdrawal
             let withdrawalAmount = 0;
             if (withdrawalMode === 'initial') {
                withdrawalAmount = startValue * (withdrawalRate / 100);
             } else {
                withdrawalAmount = val * (withdrawalRate / 100);
             }

             // Calculate effective withdrawal rate (relative to value at start of year)
             const effectiveWithdrawalRate = val > 0 ? (withdrawalAmount / val) * 100 : 0;

             // Apply Return (Growth)
             const growthAmount = val * (returnPct / 100);
             val = val + growthAmount - withdrawalAmount;
             
             // Floor at 0
             if (val < 0) val = 0;

             currentValues[asset] = val;
             row[asset] = Math.round(val);
             row[`${asset}_growth`] = Math.round(growthAmount);
             row[`${asset}_growthPct`] = returnPct;
             row[`${asset}_withdrawal`] = Math.round(withdrawalAmount);
             row[`${asset}_withdrawalPct`] = -effectiveWithdrawalRate; // Negative for display
        }
      });
      results.push(row);
    });

    return results;
  }, [activeAssets, startValue, withdrawalRate, startYear, withdrawalMode]);

  // --- COLORS ---
  const colors = {
    sp500: "#3b82f6", // Blue
    vwelx: "#10b981", // Emerald
    xlp: "#f59e0b",   // Amber
    usmv: "#8b5cf6",  // Violet
  };

  const assetLabels = {
    sp500: "S&P 500",
    vwelx: "Vanguard Wellington",
    xlp: "Consumer Staples",
    usmv: "Min Volatility",
  };

  const activeKeys = Object.keys(activeAssets).filter(k => activeAssets[k]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              Retirement Portfolio Tracker
            </h1>
            <p className="text-slate-500 mt-1">Simulate historical returns and safe withdrawal rates. Data uses <strong>Total Return</strong> (dividends reinvested), not just price.</p>
          </div>
        </header>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Configuration */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 space-y-6">
              <div className="flex items-center gap-2 text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">
                <Settings className="w-5 h-5 text-slate-400" />
                Configuration
              </div>

              {/* Assets Toggle */}
              <div className="space-y-3">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Select Assets to Track</label>
                <div className="flex flex-wrap gap-2">
                  <ToggleButton 
                    label="S&P 500" 
                    active={activeAssets.sp500} 
                    onClick={() => setActiveAssets(p => ({...p, sp500: !p.sp500}))}
                    color="blue"
                  />
                  <ToggleButton 
                    label="VWELX (Balanced)" 
                    active={activeAssets.vwelx} 
                    onClick={() => setActiveAssets(p => ({...p, vwelx: !p.vwelx}))}
                    color="emerald"
                  />
                  <ToggleButton 
                    label="XLP (Staples)" 
                    active={activeAssets.xlp} 
                    onClick={() => setActiveAssets(p => ({...p, xlp: !p.xlp}))}
                    color="amber"
                  />
                  <ToggleButton 
                    label="USMV (Low Vol)" 
                    active={activeAssets.usmv} 
                    onClick={() => setActiveAssets(p => ({...p, usmv: !p.usmv}))}
                    color="violet"
                  />
                </div>
                {activeAssets.xlp && startYear < 1999 && (
                  <p className="text-xs text-amber-600 flex items-center gap-1 bg-amber-50 p-2 rounded">
                    <AlertCircle className="w-3 h-3" /> XLP data starts in 1999.
                  </p>
                )}
                {activeAssets.usmv && startYear < 2013 && (
                  <p className="text-xs text-violet-600 flex items-center gap-1 bg-violet-50 p-2 rounded">
                    <AlertCircle className="w-3 h-3" /> USMV data starts in 2013.
                  </p>
                )}
              </div>

              {/* Numerical Inputs */}
              <div className="space-y-4">
                <NumberInput 
                  label="Starting Portfolio Value" 
                  value={startValue} 
                  onChange={setStartValue} 
                  prefix="$"
                />

                <div className="grid grid-cols-2 gap-4">
                  <SelectInput 
                    label="Start Year" 
                    value={startYear} 
                    onChange={setStartYear}
                    options={Array.from({length: 2021 - 1984}, (_, i) => 1984 + i)}
                  />
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Withdrawal Rate</label>
                    <div className="flex items-center gap-2">
                       <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.5"
                        value={withdrawalRate}
                        onChange={(e) => setWithdrawalRate(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-sm font-semibold w-12 text-right">{withdrawalRate}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Withdrawal Method</label>
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button
                      onClick={() => setWithdrawalMode('initial')}
                      className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${withdrawalMode === 'initial' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      % of Initial (Fixed)
                    </button>
                    <button
                      onClick={() => setWithdrawalMode('current')}
                      className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${withdrawalMode === 'current' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      % of Current (Var)
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {withdrawalMode === 'initial' 
                      ? "Withdraws a fixed dollar amount based on the starting portfolio value (Nominal)." 
                      : "Withdraws a percentage of the portfolio's value at the start of each year."}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Visualization */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Chart Card */}
            <Card className="p-6 min-h-[400px]">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-lg font-bold text-slate-800">Portfolio Growth (Total Return)</h2>
                 <div className="flex gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div> S&P 500</span>
                 </div>
              </div>
              
              <div className="h-[350px] w-full">
                {activeKeys.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 italic">
                    Select an asset to view performance
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={simulationData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis 
                        dataKey="year" 
                        stroke="#64748b" 
                        tick={{fontSize: 12}} 
                        tickLine={false} 
                        axisLine={false}
                      />
                      <YAxis 
                        stroke="#64748b" 
                        tickFormatter={(val) => `$${(val/1000000).toFixed(1)}M`}
                        tick={{fontSize: 12}}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(value) => [`$${new Intl.NumberFormat('en-US').format(value)}`, '']}
                        labelStyle={{ color: '#64748b', marginBottom: '0.5rem' }}
                      />
                      <Legend />
                      {activeAssets.sp500 && (
                        <Line type="monotone" dataKey="sp500" name="S&P 500" stroke={colors.sp500} strokeWidth={2} dot={false} activeDot={{r: 6}} />
                      )}
                      {activeAssets.vwelx && (
                        <Line type="monotone" dataKey="vwelx" name="VWELX" stroke={colors.vwelx} strokeWidth={2} dot={false} activeDot={{r: 6}} />
                      )}
                      {activeAssets.xlp && (
                        <Line type="monotone" dataKey="xlp" name="XLP" stroke={colors.xlp} strokeWidth={2} dot={false} activeDot={{r: 6}} connectNulls />
                      )}
                      {activeAssets.usmv && (
                        <Line type="monotone" dataKey="usmv" name="USMV" stroke={colors.usmv} strokeWidth={2} dot={false} activeDot={{r: 6}} connectNulls />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            {/* Data Table */}
            <Card className="overflow-hidden">
               <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-bold text-slate-700">Yearly Breakdown</h3>
                  <div className="flex gap-4 text-xs font-medium text-slate-500">
                     <span className="flex items-center gap-1"><ArrowUpRight className="w-3 h-3 text-green-600" /> Growth</span>
                     <span className="flex items-center gap-1"><ArrowDownRight className="w-3 h-3 text-red-500" /> Withdrawal</span>
                  </div>
               </div>
               <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                 <table className="w-full text-sm text-left">
                   <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0 z-10 shadow-sm">
                     <tr>
                       <th className="px-6 py-3 font-medium border-b">Year</th>
                       {activeKeys.map(key => (
                         <th key={key} className="px-6 py-3 font-medium text-right border-b min-w-[180px]">{assetLabels[key]}</th>
                       ))}
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {[...simulationData].reverse().map((row) => (
                       <tr key={row.year} className="hover:bg-slate-50 transition-colors">
                         <td className="px-6 py-4 font-medium text-slate-900 align-top">{row.year}</td>
                         {activeKeys.map(key => (
                           <td key={key} className="px-6 py-3 text-right align-top">
                             {row[key] !== null ? (
                               <div className="flex flex-col gap-1">
                                 <span className={`text-base font-bold font-mono ${row[key] === 0 ? 'text-red-500' : 'text-slate-800'}`}>
                                   <Currency value={row[key]} />
                                 </span>
                                 <div className="flex justify-end gap-3 text-xs font-mono">
                                   <div className="flex items-center gap-1">
                                      <span className="text-green-600" title="Growth Amount">+<Currency value={row[`${key}_growth`]} /></span>
                                      <span className="text-green-600/70 text-[10px]">(<Percentage value={row[`${key}_growthPct`]} />)</span>
                                   </div>
                                   <div className="flex items-center gap-1">
                                      <span className="text-red-500" title="Withdrawal Amount">-<Currency value={row[`${key}_withdrawal`]} /></span>
                                      <span className="text-red-500/70 text-[10px]">(<Percentage value={row[`${key}_withdrawalPct`]} />)</span>
                                   </div>
                                 </div>
                               </div>
                             ) : (
                               <span className="text-slate-300">-</span>
                             )}
                           </td>
                         ))}
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
