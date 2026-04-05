
import { motion } from "motion/react";
import { Quote, BarChart3, FileText, ExternalLink, ShieldCheck } from "lucide-react";
import { Evidence } from "../types";

interface EvidenceCardProps {
  evidence: Evidence;
  index: number;
}

export default function EvidenceCard({ evidence, index }: EvidenceCardProps) {
  const Icon = evidence.type === 'statistic' ? BarChart3 : evidence.type === 'quote' ? Quote : FileText;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
        <Icon size={48} />
      </div>
      
      <div className="flex items-start gap-4">
        <div className={`p-2 rounded-lg ${
          evidence.type === 'statistic' ? 'bg-blue-50 text-blue-600' : 
          evidence.type === 'quote' ? 'bg-purple-50 text-purple-600' : 
          'bg-emerald-50 text-emerald-600'
        }`}>
          <Icon size={20} />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {evidence.type}
            </span>
            <div className="flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              <ShieldCheck size={12} className="text-blue-500" />
              {evidence.relevanceScore}% Relevant
            </div>
          </div>
          
          <p className="text-slate-800 font-medium leading-relaxed mb-4">
            {evidence.content}
          </p>
          
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <span className="text-sm font-semibold text-slate-600 truncate max-w-[200px]">
              Source: {evidence.source}
            </span>
            {evidence.url && (
              <a 
                href={evidence.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-blue-500 hover:text-blue-600 flex items-center gap-1 text-sm font-medium"
              >
                View Source <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
