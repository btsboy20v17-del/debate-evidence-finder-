
import { motion } from "motion/react";
import { Search, Database, ShieldCheck, Globe } from "lucide-react";
import { useState, useEffect } from "react";

const messages = [
  "Scanning global databases...",
  "Verifying source credibility...",
  "Expanding semantic search queries...",
  "Re-ranking evidence for relevance...",
  "Synthesizing key statistics...",
  "Extracting verified quotes...",
  "Cross-referencing multiple sources...",
  "Finalizing evidence summary..."
];

export default function LoadingState() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="relative mb-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Search className="text-blue-600" size={32} />
          </motion.div>
        </div>
      </div>
      
      <motion.h3 
        key={messageIndex}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="text-xl font-semibold text-slate-800 mb-2"
      >
        {messages[messageIndex]}
      </motion.h3>
      
      <div className="flex gap-4 mt-6">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Database size={16} />
          <span>Dense Retrieval</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <ShieldCheck size={16} />
          <span>Verified Sources</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Globe size={16} />
          <span>Real-time Grounding</span>
        </div>
      </div>
    </div>
  );
}
