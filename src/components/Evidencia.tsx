import React from 'react';
import { ExternalLink, FlaskConical } from 'lucide-react';
import { pubmedUrl, refsDe } from '../data/evidencia';

/** Bloque de referencias verificadas en PubMed (patología o articulación). */
export function Evidencia({ ids, className = '' }: { ids?: string[]; className?: string }) {
  const refs = refsDe(ids);
  if (!refs.length) return null;
  return (
    <div className={`rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 ${className}`}>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-900">
        <FlaskConical className="h-4 w-4" />Evidencia científica <span className="font-normal text-emerald-700">· verificada en PubMed</span>
      </div>
      <ul className="space-y-2">
        {refs.map((r) => (
          <li key={r.pmid} className="text-sm">
            <a href={pubmedUrl(r)} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-1 text-slate-800 hover:text-cobalt-700">
              <span><b>{r.autor}</b> ({r.ano}). {r.titulo}. <i>{r.revista}</i>.</span>
              <ExternalLink className="mt-1 h-3 w-3 shrink-0 opacity-60 group-hover:opacity-100" />
            </a>
            <div className="mt-0.5 text-xs text-slate-500">{r.tipo} · PMID {r.pmid}{r.doi ? ` · DOI ${r.doi}` : ''}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
