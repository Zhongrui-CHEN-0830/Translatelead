import React, { useState, useCallback } from 'react';
import { UploadCloud, FileText, ArrowRight, Zap, CheckCircle2, Loader2, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppState, PDFFile, ProcessingStep } from './types';
import { Button } from './components/Button';
import { SplitViewer } from './components/SplitViewer';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [file, setFile] = useState<PDFFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState<ProcessingStep[]>([
    { id: 1, label: "Uploading Document", status: 'pending' },
    { id: 2, label: "Analyzing Layout (PDFMath)", status: 'pending' },
    { id: 3, label: "Translating Text (English → Chinese)", status: 'pending' },
    { id: 4, label: "Reconstructing PDF", status: 'pending' }
  ]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.type !== 'application/pdf') {
      setError("Only PDF files are supported.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("File size exceeds 50MB limit.");
      return;
    }

    setError(null);
    const fileUrl = URL.createObjectURL(selectedFile);
    setFile({
      name: selectedFile.name,
      size: selectedFile.size,
      url: fileUrl,
      pageCount: 0 // Will be determined by viewer
    });

    startProcessing();
  };

  const startProcessing = async () => {
    setAppState(AppState.PROCESSING);
    
    // Simulate the PDFMathTranslate backend pipeline
    const updateStep = (id: number, status: 'active' | 'completed') => {
      setSteps(prev => prev.map(s => s.id === id ? { ...s, status } : s));
    };

    try {
      // Step 1: Upload
      updateStep(1, 'active');
      await new Promise(r => setTimeout(r, 1200));
      updateStep(1, 'completed');

      // Step 2: Analyze
      updateStep(2, 'active');
      await new Promise(r => setTimeout(r, 2000));
      updateStep(2, 'completed');

      // Step 3: Translate
      updateStep(3, 'active');
      await new Promise(r => setTimeout(r, 2500));
      updateStep(3, 'completed');

      // Step 4: Reconstruct
      updateStep(4, 'active');
      await new Promise(r => setTimeout(r, 1500));
      updateStep(4, 'completed');

      setAppState(AppState.VIEWING);
    } catch (e) {
      setError("Processing failed. Please try again.");
      setAppState(AppState.IDLE);
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setFile(null);
    setSteps(steps.map(s => ({ ...s, status: 'pending' })));
  };

  if (appState === AppState.VIEWING && file) {
    return <SplitViewer file={file} onClose={resetApp} />;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-white/20 selection:text-white flex flex-col font-sans">
      
      {/* Navigation */}
      <nav className="p-6 md:p-10 flex justify-between items-center z-10">
        <div className="flex items-center gap-2 text-xl font-bold tracking-tighter">
          <div className="w-8 h-8 bg-white text-black flex items-center justify-center rounded-lg">
            <span className="serif italic font-black text-lg">F</span>
          </div>
          <span>FluxTrans</span>
        </div>
        <div className="flex gap-4">
          <a href="https://github.com/PDFMathTranslate/PDFMathTranslate" target="_blank" rel="noreferrer" className="text-zinc-400 hover:text-white transition-colors flex items-center gap-2 text-sm">
            <Github size={16} />
            <span className="hidden sm:inline">PDFMathTranslate</span>
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        
        {/* Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.02] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-blue-500/[0.05] rounded-full blur-[100px] pointer-events-none" />

        <AnimatePresence mode="wait">
          
          {/* IDLE STATE: Upload */}
          {appState === AppState.IDLE && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-4xl w-full text-center z-10"
            >
              <h1 className="text-5xl md:text-7xl font-semibold tracking-tight mb-6 serif">
                Translate Scientific PDFs <br />
                <span className="text-zinc-500 italic">without losing context.</span>
              </h1>
              
              <p className="text-lg text-zinc-400 mb-12 max-w-2xl mx-auto font-light">
                AI-powered English-to-Chinese translation that preserves LaTeX formulas, 
                charts, and complex layouts. Powered by Gemini & PDFMathTranslate.
              </p>

              <div className="relative group max-w-xl mx-auto">
                <div className="absolute -inset-1 bg-gradient-to-r from-white/20 to-zinc-500/20 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                <div className="relative bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 md:p-12 text-center transition-all duration-300 hover:border-white/20">
                  <input 
                    type="file" 
                    accept="application/pdf"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                  />
                  <div className="mb-6 flex justify-center">
                    <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform duration-500">
                      <UploadCloud size={32} className="text-zinc-300" />
                    </div>
                  </div>
                  <h3 className="text-xl font-medium mb-2">Drop your PDF here</h3>
                  <p className="text-zinc-500 text-sm mb-6">Up to 50MB. English to Chinese.</p>
                  <Button variant="glass" className="pointer-events-none">
                    Select Document <ArrowRight size={16} className="ml-2" />
                  </Button>
                </div>
              </div>
              
              {error && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="mt-6 text-red-400 text-sm bg-red-500/10 inline-block px-4 py-2 rounded-lg border border-red-500/20"
                >
                  {error}
                </motion.div>
              )}
            </motion.div>
          )}

          {/* PROCESSING STATE */}
          {appState === AppState.PROCESSING && (
             <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="max-w-md w-full z-10"
           >
             <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 shadow-2xl">
                <div className="flex items-center gap-4 mb-8">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center border border-white/10">
                      <FileText className="text-white" size={24} />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1 border-2 border-[#0a0a0a]">
                      <Zap size={10} className="text-black fill-current" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium text-white text-lg truncate w-60">{file?.name}</h3>
                    <p className="text-zinc-500 text-sm">{(file?.size! / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {steps.map((step, index) => (
                    <div key={step.id} className="flex items-center gap-4 relative">
                      {/* Connector Line */}
                      {index < steps.length - 1 && (
                        <div className={`absolute left-3 top-7 w-0.5 h-6 ${step.status === 'completed' ? 'bg-emerald-500/50' : 'bg-zinc-800'}`} />
                      )}
                      
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors duration-500 ${
                        step.status === 'completed' ? 'bg-emerald-500 border-emerald-500' :
                        step.status === 'active' ? 'bg-transparent border-white text-white' :
                        'bg-zinc-900 border-zinc-800 text-zinc-700'
                      }`}>
                        {step.status === 'completed' && <CheckCircle2 size={14} className="text-black" />}
                        {step.status === 'active' && <Loader2 size={14} className="animate-spin" />}
                      </div>
                      
                      <span className={`text-sm transition-colors duration-300 ${
                        step.status === 'pending' ? 'text-zinc-600' : 'text-white'
                      }`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
             </div>
           </motion.div>
          )}

        </AnimatePresence>
      </main>

      <footer className="p-6 text-center text-zinc-600 text-xs">
        <p>Powered by Google Gemini & PDFMathTranslate. Design inspired by giga.ai.</p>
      </footer>
    </div>
  );
}
