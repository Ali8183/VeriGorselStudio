
import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ScatterChart, Scatter, ZAxis, RadialBarChart, RadialBar, Treemap,
  ComposedChart, FunnelChart, Funnel, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LabelList
} from 'recharts';
import { ChartConfig, ChartType } from '../types';
import { Code, Terminal, BarChart3 } from 'lucide-react';

interface ChartRendererProps {
  config: ChartConfig;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 p-3 rounded-lg shadow-xl text-slate-200 z-50">
        <p className="font-bold mb-1 border-b border-slate-600 pb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }}></span>
            <span className="opacity-70">{entry.name}:</span>
            <span className="font-mono">{entry.value}</span>
            {entry.payload.z && index === 0 && (
              <span className="text-xs text-slate-500 ml-1">(Size: {entry.payload.z})</span>
            )}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// Helper for Treemap customization
const CustomTreemapContent = (props: any) => {
  const { x, y, width, height, index, colors, name } = props;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{
          fill: colors[index % colors.length],
          stroke: '#1e293b',
          strokeWidth: 2,
          fillOpacity: 1,
        }}
      />
      {width > 50 && height > 25 && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 7}
          textAnchor="middle"
          fill="#fff"
          fontSize={12}
          fontWeight="bold"
        >
          {name}
        </text>
      )}
    </g>
  );
};

export const ChartRenderer: React.FC<ChartRendererProps> = ({ config }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'r' | 'python'>('chart');

  const { 
    type, 
    data = [], 
    xAxisKey, 
    dataKeys: initialDataKeys = [], 
    zAxisKey, 
    colors = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'], 
    curveType = 'monotone',
    rCode,
    pythonCode
  } = config;

  const dataKeys = useMemo(() => {
    if (initialDataKeys && initialDataKeys.length > 0) return initialDataKeys;
    if (data && data.length > 0) return Object.keys(data[0]).filter(k => k !== xAxisKey && k !== 'name' && k !== 'id');
    return [];
  }, [initialDataKeys, data, xAxisKey]);

  if (!data || data.length === 0 || dataKeys.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm italic">
        Yetersiz veri veya yapılandırma eksik.
      </div>
    );
  }

  const primaryKey = dataKeys[0];
  const secondaryKey = dataKeys[1] || primaryKey;
  const tertiaryKey = dataKeys[2] || primaryKey;

  const renderChart = () => {
    switch (type) {
      case ChartType.BAR:
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey={xAxisKey} stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            <Tooltip content={<CustomTooltip />} cursor={{fill: '#334155', opacity: 0.4}} />
            <Legend />
            {dataKeys.map((key, index) => (
              <Bar key={key} dataKey={key} fill={colors[index % colors.length]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        );
      case ChartType.LINE:
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey={xAxisKey} stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {dataKeys.map((key, index) => (
              <Line key={key} type={curveType} dataKey={key} stroke={colors[index % colors.length]} strokeWidth={3} dot={{ r: 4, fill: colors[index % colors.length], strokeWidth: 0 }} activeDot={{ r: 6 }} />
            ))}
          </LineChart>
        );
      case ChartType.AREA:
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey={xAxisKey} stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {dataKeys.map((key, index) => (
              <Area key={key} type={curveType} dataKey={key} fill={colors[index % colors.length]} stroke={colors[index % colors.length]} fillOpacity={0.5} />
            ))}
          </AreaChart>
        );
      case ChartType.PIE:
      case ChartType.DONUT:
        return (
          <PieChart>
            <Pie
              data={data} cx="50%" cy="50%" labelLine={false}
              innerRadius={type === ChartType.DONUT ? 60 : 0} outerRadius={100} paddingAngle={2}
              dataKey={primaryKey} nameKey={xAxisKey}
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                const RADIAN = Math.PI / 180;
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                const y = cy + radius * Math.sin(-midAngle * RADIAN);
                return percent > 0.05 ? <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">{`${(percent * 100).toFixed(0)}%`}</text> : null;
              }}
            >
              {data.map((entry, index) => <Cell key={`cell-${index}`} fill={colors[index % colors.length]} stroke="#1e293b" strokeWidth={2} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        );
      case ChartType.RADAR:
        return (
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey={xAxisKey} stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            <PolarRadiusAxis stroke="#94a3b8" />
            {dataKeys.map((key, index) => <Radar key={key} name={key} dataKey={key} stroke={colors[index % colors.length]} fill={colors[index % colors.length]} fillOpacity={0.5} />)}
            <Legend />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        );
      case ChartType.SCATTER:
        return (
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis type="category" dataKey={xAxisKey} name="X" stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            <YAxis type="number" dataKey={primaryKey} name="Y" stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
            {zAxisKey && <ZAxis type="number" dataKey={zAxisKey} range={[60, 400]} name="Size" />}
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
            <Legend />
            {dataKeys.map((key, index) => (
              <Scatter key={key} name={key} data={data} fill={colors[index % colors.length]}>
                 {data.map((entry, i) => <Cell key={`cell-${i}`} fill={colors[i % colors.length]} />)}
              </Scatter>
            ))}
          </ScatterChart>
        );
      case ChartType.RADIAL_BAR:
        return (
          <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="100%" barSize={20} data={data}>
            <RadialBar label={{ position: 'insideStart', fill: '#fff' }} background={{ fill: '#334155' }} dataKey={primaryKey} cornerRadius={10}>
             {data.map((entry, index) => <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />)}
            </RadialBar>
            <Legend iconSize={10} layout="vertical" verticalAlign="middle" wrapperStyle={{ right: 0 }} />
            <Tooltip content={<CustomTooltip />} />
          </RadialBarChart>
        );
      case ChartType.TREEMAP:
        return (
             <ResponsiveContainer width="100%" height="100%">
                <Treemap data={data} dataKey={primaryKey} stroke="#fff" fill="#8884d8" content={<CustomTreemapContent colors={colors} />}>
                  <Tooltip content={<CustomTooltip />} />
                </Treemap>
            </ResponsiveContainer>
        );
      case ChartType.COMPOSED:
        return (
          <ComposedChart data={data}>
            <CartesianGrid stroke="#f5f5f5" strokeDasharray="3 3" />
            <XAxis dataKey={xAxisKey} stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area type={curveType} dataKey={primaryKey} fill={colors[0]} stroke={colors[0]} fillOpacity={0.3} />
            <Bar dataKey={secondaryKey} barSize={20} fill={colors[1] || colors[0]} radius={[4,4,0,0]} />
            <Line type={curveType} dataKey={tertiaryKey} stroke={colors[2] || '#f59e0b'} strokeWidth={3} dot={{r:4}} />
          </ComposedChart>
        );
       case ChartType.FUNNEL:
        return (
          <FunnelChart>
            <Tooltip content={<CustomTooltip />} />
            <Funnel dataKey={primaryKey} data={data} isAnimationActive>
              <LabelList position="right" fill="#cbd5e1" stroke="none" dataKey={xAxisKey} />
              {data.map((entry, index) => <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />)}
            </Funnel>
          </FunnelChart>
        );
      default:
        return <div className="text-center p-10 text-slate-500">Desteklenmeyen grafik türü: {type}</div>;
    }
  };

  const renderCode = (code: string | undefined, lang: string) => (
    <div className="w-full h-full bg-[#0d1117] p-4 rounded-lg overflow-auto border border-slate-700 font-mono text-xs leading-relaxed text-slate-300">
      <pre>
        <code>{code || `# ${lang} code not available for this chart type.`}</code>
      </pre>
    </div>
  );

  return (
    <div className="w-full h-[450px] bg-slate-800/50 rounded-xl flex flex-col border border-slate-700 backdrop-blur-sm overflow-hidden">
      {/* Tab Navigation */}
      <div className="flex items-center gap-1 p-2 bg-slate-900/50 border-b border-slate-700/50">
        <button
          onClick={() => setViewMode('chart')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${viewMode === 'chart' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          Preview
        </button>
        <button
          onClick={() => setViewMode('r')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${viewMode === 'r' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          <Code className="w-3.5 h-3.5" />
          R Code
        </button>
        <button
          onClick={() => setViewMode('python')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${viewMode === 'python' ? 'bg-yellow-600/90 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          <Terminal className="w-3.5 h-3.5" />
          Python
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 overflow-hidden relative">
        {viewMode === 'chart' && (
           <ResponsiveContainer width="100%" height="100%">
             {renderChart() as any}
           </ResponsiveContainer>
        )}
        {viewMode === 'r' && renderCode(rCode, 'R (ggplot2)')}
        {viewMode === 'python' && renderCode(pythonCode, 'Python')}
      </div>
    </div>
  );
};
