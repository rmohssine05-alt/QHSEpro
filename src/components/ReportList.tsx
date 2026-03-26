import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FileText, 
  Download, 
  Share2, 
  Search, 
  Calendar,
  MoreVertical,
  ExternalLink,
  FileSpreadsheet,
  File as FileIcon
} from 'lucide-react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Audit } from '../types';
import { cn, formatDate } from '../lib/utils';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

export default function ReportList() {
  const { t } = useTranslation();
  const [audits, setAudits] = useState<Audit[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'audits'), orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAudits(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Audit)));
    });
    return () => unsubscribe();
  }, []);

  const exportToPDF = (audit: Audit) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text(`QHSE Audit Report: ${audit.id}`, 20, 20);
    doc.setFontSize(12);
    doc.text(`Site: ${audit.siteId}`, 20, 40);
    doc.text(`Auditor: ${audit.auditorName}`, 20, 50);
    doc.text(`Date: ${formatDate(audit.date)}`, 20, 60);
    doc.text(`Score: ${audit.score}%`, 20, 70);
    doc.text(`Observations: ${audit.observations || 'None'}`, 20, 90);
    doc.text(`Recommendations: ${audit.recommendations || 'None'}`, 20, 110);
    doc.save(`Audit_${audit.id}.pdf`);
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(audits);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Audits");
    XLSX.writeFile(workbook, "QHSE_Audits_Export.xlsx");
  };

  const filteredAudits = audits.filter(a => 
    a.auditorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.siteId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input 
            type="text"
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-neutral-200 rounded-2xl text-sm focus:ring-2 focus:ring-orange-500 transition-all"
          />
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={exportToExcel}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            <FileSpreadsheet className="w-5 h-5" />
            {t('exportExcel')}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-neutral-50 text-neutral-500 text-[11px] uppercase tracking-widest font-bold">
                <th className="px-8 py-4">Report ID</th>
                <th className="px-8 py-4">{t('site')}</th>
                <th className="px-8 py-4">{t('auditor')}</th>
                <th className="px-8 py-4">{t('date')}</th>
                <th className="px-8 py-4">{t('score')}</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredAudits.map((audit) => (
                <tr key={audit.id} className="hover:bg-neutral-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
                        <FileIcon className="w-4 h-4 text-orange-500" />
                      </div>
                      <span className="text-sm font-mono text-neutral-500">#{audit.id.slice(0, 6)}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-sm font-semibold text-neutral-900">{audit.siteId}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-sm text-neutral-600">{audit.auditorName}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <Calendar className="w-4 h-4 text-neutral-400" />
                      {formatDate(audit.date)}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      audit.score >= 80 ? "bg-emerald-50 text-emerald-600" : audit.score >= 50 ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"
                    )}>
                      {audit.score}%
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => exportToPDF(audit)}
                        className="p-2 text-neutral-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all"
                        title={t('exportPdf')}
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-neutral-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all">
                        <Share2 className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-all">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
