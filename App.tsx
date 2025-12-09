
import React, { useState, useRef } from 'react';
import { analyzeDataInput, analyzeImageInput, analyzeAudioInput } from './services/geminiService';
import { ChartConfig, IncompatibleChart } from './types';
import { ChartRenderer } from './components/ChartRenderer';
import { 
  ImageIcon, 
  FileText, 
  Upload, 
  Loader2, 
  Sparkles,
  LayoutDashboard,
  BrainCircuit,
  Network,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Mic,
  Music
} from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'data' | 'image' | 'audio'>('data');
  const [inputText, setInputText] = useState('');
  
  const [validCharts, setValidCharts] = useState<ChartConfig[]>([]);
  const [incompatibleCharts, setIncompatibleCharts] = useState<IncompatibleChart[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleDataFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await readFileAsText(file);
      setInputText(text);
    } catch (err) {
      setError("Dosya okunamadı.");
    }
  };

  const handleGenerateFromText = async () => {
    if (!inputText.trim()) {
      setError("Lütfen veri giriniz veya bir dosya yükleyiniz.");
      return;
    }
    setLoading(true);
    setError(null);
    setValidCharts([]);
    setIncompatibleCharts([]);

    try {
      const result = await analyzeDataInput(inputText);
      setValidCharts(result.charts);
      setIncompatibleCharts(result.incompatible);
      
      if (result.charts.length === 0 && result.incompatible.length === 0) {
        setError("AI geçerli bir grafik yapısı oluşturamadı. Lütfen veriyi kontrol edin.");
      }
    } catch (err) {
      setError("Veri analiz edilemedi. Lütfen geçerli bir veri seti girin.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setValidCharts([]);
    setIncompatibleCharts([]);

    try {
      const base64 = await readFileAsBase64(file);
      const result = await analyzeImageInput(base64, file.type);
      setValidCharts(result.charts);
      setIncompatibleCharts([]); 
    } catch (err) {
      setError("Resim analiz edilemedi.");
    } finally {
      setLoading(false);
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setValidCharts([]);
    setIncompatibleCharts([]);

    try {
      const base64 = await readFileAsBase64(file);
      // Analyze audio
      const result = await analyzeAudioInput(base64, file.type);
      setValidCharts(result.charts);
      setIncompatibleCharts(result.incompatible);
    } catch (err) {
      setError("Ses dosyası analiz edilemedi. Lütfen net bir ses dosyası (mp3/wav) yükleyin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-black text-white font-sans selection:bg-purple-500/30 pb-20">
      
      {/* Header */}
      <header className="border-b border-white/5 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-purple-600 to-pink-600 p-2 rounded-lg shadow-lg shadow-purple-900/20">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
              VeriGörsel <span className="text-purple-400 font-light">Studio</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
             <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 rounded-full border border-slate-700/50 text-slate-400">
               <Network className="w-3.5 h-3.5 text-purple-400" />
               R & Python Backend Ready
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          
          {/* LEFT COLUMN: Input Controls */}
          <div className="xl:col-span-1 space-y-6">
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-5 shadow-xl backdrop-blur-sm sticky top-24">
              
              <div className="flex p-1 bg-slate-900/80 rounded-xl mb-6 border border-slate-800">
                <button
                  onClick={() => setActiveTab('data')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    activeTab === 'data' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Veri
                </button>
                <button
                  onClick={() => setActiveTab('image')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    activeTab === 'image' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  Resim
                </button>
                <button
                  onClick={() => setActiveTab('audio')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    activeTab === 'audio' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  Ses
                </button>
              </div>

              {activeTab === 'data' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="relative">
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="CSV veya JSON verisi yapıştırın..."
                      className="w-full h-64 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-xs text-slate-300 focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all resize-none font-mono leading-relaxed"
                    />
                    <div className="absolute bottom-3 right-3">
                       <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700"
                        title="Dosya Yükle"
                      >
                        <Upload className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <input
                    type="file"
                    accept=".csv,.json,.txt"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleDataFileChange}
                  />
                  
                  <button
                    onClick={handleGenerateFromText}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl transition-all font-medium shadow-lg shadow-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 group-hover:scale-110 transition-transform" />}
                    {loading ? 'Analiz Ediliyor...' : 'Olası Tüm Grafikleri Çiz (10+)'}
                  </button>
                </div>
              )}

              {activeTab === 'image' && (
                <div className="space-y-6 animate-fadeIn">
                  <div 
                    className="border-2 border-dashed border-slate-700 rounded-2xl h-64 flex flex-col items-center justify-center p-6 bg-slate-900/30 hover:bg-slate-900/50 hover:border-purple-500/50 transition-all cursor-pointer group"
                    onClick={() => !loading && imageInputRef.current?.click()}
                  >
                    {loading ? (
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                        <span className="text-sm text-slate-400">Görsel İşleniyor...</span>
                      </div>
                    ) : (
                      <>
                        <div className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
                          <ImageIcon className="w-6 h-6 text-slate-400 group-hover:text-purple-400 transition-colors" />
                        </div>
                        <p className="text-slate-400 text-sm font-medium">Görsel Yükle</p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      ref={imageInputRef}
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={loading}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'audio' && (
                <div className="space-y-6 animate-fadeIn">
                  <div 
                    className="border-2 border-dashed border-slate-700 rounded-2xl h-64 flex flex-col items-center justify-center p-6 bg-slate-900/30 hover:bg-slate-900/50 hover:border-purple-500/50 transition-all cursor-pointer group"
                    onClick={() => !loading && audioInputRef.current?.click()}
                  >
                    {loading ? (
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                        <span className="text-sm text-slate-400">Ses Analiz Ediliyor...</span>
                      </div>
                    ) : (
                      <>
                        <div className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
                          <Music className="w-6 h-6 text-slate-400 group-hover:text-purple-400 transition-colors" />
                        </div>
                        <p className="text-slate-400 text-sm font-medium text-center">
                          Ses Dosyası Yükle<br/>
                          <span className="text-xs opacity-60 font-normal">(MP3, WAV)</span>
                        </p>
                        <p className="text-[10px] text-slate-500 mt-2 max-w-[200px] text-center">
                          "Satış verilerini analiz et" gibi sesli komutlar veya veri içeren ses kayıtları.
                        </p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="audio/*"
                      ref={audioInputRef}
                      className="hidden"
                      onChange={handleAudioUpload}
                      disabled={loading}
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Results Dashboard */}
          <div className="xl:col-span-3 space-y-8">
            
            {/* Empty State */}
            {!loading && validCharts.length === 0 && incompatibleCharts.length === 0 && !error && (
              <div className="h-[600px] flex flex-col items-center justify-center text-slate-500 border border-dashed border-slate-800 rounded-3xl bg-slate-900/20">
                <LayoutDashboard className="w-16 h-16 opacity-20 mb-6" />
                <h3 className="text-xl font-medium text-slate-400 mb-2">Veri Görselleştirme Paneli</h3>
                <p className="text-sm opacity-50 max-w-md text-center">
                  Veri, Resim veya Ses yükleyin. AI sizin için mümkün olan tüm grafik türlerini oluşturacak ve R/Python kodlarını hazırlayacaktır.
                </p>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="h-[600px] flex flex-col items-center justify-center">
                <div className="relative w-24 h-24 mb-8">
                  <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-purple-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <h3 className="text-xl font-medium text-white mb-2">AI Analizi Yapılıyor</h3>
                <p className="text-slate-400 text-sm">Görseller Oluşturuluyor & R Kodları Yazılıyor...</p>
              </div>
            )}

            {/* Valid Charts Grid */}
            {validCharts.length > 0 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    Oluşturulan Grafikler ({validCharts.length})
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {validCharts.map((config, index) => (
                    <div key={index} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl overflow-hidden hover:border-slate-600 transition-colors shadow-lg">
                      <div className="p-4 border-b border-white/5 bg-slate-900/30 flex justify-between items-start">
                        <div>
                           <h3 className="font-semibold text-slate-200">{config.title}</h3>
                           <p className="text-xs text-slate-500 mt-1">{config.description}</p>
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                          {config.type}
                        </span>
                      </div>
                      <div className="p-4">
                        <ChartRenderer config={config} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Incompatible Charts Report */}
            {incompatibleCharts.length > 0 && (
              <div className="animate-fadeIn pt-8 border-t border-slate-800">
                <h2 className="text-lg font-semibold text-slate-400 mb-4 flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-slate-600" />
                  Uyumsuz Grafik Raporu ({incompatibleCharts.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {incompatibleCharts.map((item, index) => (
                    <div key={index} className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col gap-2 hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-slate-500 uppercase">{item.type}</span>
                        <div className="w-2 h-2 rounded-full bg-red-500/20"></div>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {item.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
