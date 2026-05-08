"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Sparkles, Zap, Brain, Activity, Utensils, CheckCircle2, Flame, HeartPulse } from "lucide-react";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

 const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    setLoading(true);
    setData(null); 
    const formData = new FormData();
    formData.append("image", file);
    
    try {
      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      const result = await res.json();
      
      // CEK ERROR: Jika server mengembalikan error, jangan set data.
      if (!res.ok) {
        throw new Error(result.error || "Terjadi kesalahan pada server");
      }
      
      setData(result);
    } catch (err: any) { 
      console.error(err); 
      alert("Gagal menganalisis: " + err.message); // Memunculkan popup error agar kita tahu
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <main className="min-h-screen bg-[#FDFCF0] p-6 md:p-20 font-sans text-[#1A1A1A]">
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        
        {/* Header Center */}
        <header className="mb-20 text-center">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-7xl md:text-9xl font-black text-[#87A96B] tracking-tighter mb-4 flex items-center justify-center gap-4">
              SisaRasa <Sparkles className="text-[#E2725B] w-12 h-12" />
            </h1>
            <p className="text-slate-400 font-medium text-xl">Masak cerdas, hidup lebih sehat.</p>
          </motion.div>
        </header>

        {/* Scan Section Center */}
        <section className="w-full bg-white rounded-[4rem] p-12 shadow-2xl border border-white flex flex-col items-center text-center relative overflow-hidden mb-16">
          <div className="w-20 h-20 bg-[#F5F5DC] rounded-full flex items-center justify-center mb-6 text-[#87A96B]">
            {loading ? <Brain className="animate-pulse" /> : <Camera />}
          </div>
          <h2 className="text-3xl font-black mb-8 text-slate-800">Scan Kulkas</h2>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" id="upload" disabled={loading} />
          <label htmlFor="upload" className="bg-[#87A96B] text-white px-16 py-6 rounded-full font-black cursor-pointer shadow-2xl text-xl hover:scale-105 transition-all">
            {loading ? "Analisis Visual..." : "Scan Sekarang"}
          </label>
        </section>

        <AnimatePresence>
          {data && (
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="w-full space-y-16">
              
              {/* Ingredients & Preview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="bg-white p-4 rounded-[3.5rem] shadow-xl border-8 border-white overflow-hidden h-96">
                  <img src={previewUrl || ""} alt="Preview" className="w-full h-full object-cover rounded-[2.5rem]" />
                </div>
                <div className="bg-[#E2725B] text-white rounded-[3.5rem] p-12 shadow-xl flex flex-col justify-center h-96">
                  <h3 className="font-black text-3xl mb-8 flex items-center gap-3"><Utensils /> Terdeteksi</h3>
                  <div className="flex flex-wrap gap-3">
                    {data.bahan_terdeteksi?.map((b: string, i: number) => (
                      <span key={i} className="bg-white/20 px-6 py-3 rounded-2xl text-sm font-black capitalize">#{b}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Level-Up Feature */}
              <div className="bg-[#1A1A1A] text-white rounded-[4rem] overflow-hidden shadow-2xl flex flex-col border border-slate-800">
                <div className="h-64 w-full relative">
                   <img 
                    src={`https://image.pollinations.ai/prompt/${data.resep_levelup?.image_keyword?.replace(/\s+/g, '%20')}?width=1200&height=600&nologo=true&seed=99`} 
                    className="w-full h-full object-cover opacity-70"
                    alt="Level Up"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] to-transparent" />
                  <div className="absolute top-10 left-10 bg-[#87A96B] px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest">Opsi Level-Up ✨</div>
                </div>
                <div className="p-12 text-center">
                  <h3 className="font-black text-5xl mb-6">{data.resep_levelup?.nama}</h3>
                  <div className="bg-white/5 p-8 rounded-3xl border border-white/10 max-w-xl mx-auto">
                    <p className="text-xs text-[#87A96B] font-black uppercase mb-3">Tambahkan:</p>
                    <p className="text-2xl font-bold">{data.resep_levelup?.bahan_tambahan?.join(", ")}</p>
                  </div>
                </div>
              </div>

              {/* Gallery Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {data.resep_unggulan?.map((resep: any, i: number) => (
                  <div key={i} className="bg-white rounded-[3.5rem] overflow-hidden shadow-xl border border-slate-50 group">
                    <div className="h-64 relative overflow-hidden">
                      <img 
                        src={`https://image.pollinations.ai/prompt/${resep.image_keyword?.replace(/\s+/g, '%20')}?width=600&height=600&nologo=true&seed=${i + 123}`} 
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                        alt={resep.nama}
                      />
                      <div className="absolute top-6 right-6 bg-white/90 backdrop-blur px-4 py-2 rounded-full flex items-center gap-2">
                         <HeartPulse className="w-4 h-4 text-[#E2725B]" />
                         <span className="text-xs font-black text-[#1A1A1A]">{resep.health_score}% Sehat</span>
                      </div>
                    </div>
                    <div className="p-10">
                      <h4 className="font-black text-2xl mb-6 leading-tight h-16 overflow-hidden">{resep.nama}</h4>
                      <div className="flex justify-between items-center text-xs font-black text-slate-400 border-t pt-8">
                        <span>⚡ {resep.nutrisi?.kalori}</span>
                        <span>💪 {resep.nutrisi?.protein}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Detail Section - Centered */}
              {data.resep_unggulan?.[0] && (
                <div className="bg-white rounded-[5rem] p-12 md:p-24 shadow-2xl border border-slate-50">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                    <div className="space-y-10">
                      <h2 className="text-7xl font-black leading-tight text-slate-800">{data.resep_unggulan[0].nama}</h2>
                      <p className="text-slate-600 text-xl italic font-medium">"{data.resep_unggulan[0].tips}"</p>
                    </div>
                    <div className="space-y-12">
                      <h3 className="text-3xl font-black flex items-center gap-5 text-slate-800">
                        <span className="w-16 h-16 bg-[#87A96B] text-white rounded-full flex items-center justify-center shadow-xl">!</span>
                        Cara Masak
                      </h3>
                      <ol className="space-y-8">
                        {data.resep_unggulan[0].langkah?.map((step: string, idx: number) => (
                          <li key={idx} className="flex gap-10 group">
                            <span className="text-7xl font-black text-slate-100 group-hover:text-[#87A96B] transition-colors">{idx + 1}</span>
                            <p className="text-slate-500 pt-5 text-xl font-semibold">{step}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}