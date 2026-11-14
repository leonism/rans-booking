import React from 'react';

interface AppFooterProps {
  organizationName: string;
}

export const AppFooter: React.FC<AppFooterProps> = ({ organizationName }) => {
  return (
    <footer className="bg-white border-t border-slate-200 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
        <div className="flex items-center justify-center gap-2 mb-1.5 text-slate-700 font-medium">
          <img
            src="/assets/aistudio/rumahanaksurga_09862866.jpg"
            alt="Logo"
            className="w-5 h-5 object-contain rounded"
          />
          <span>{organizationName || 'Yayasan Rumah Anak Surga Semarang (RAnS)'}</span>
        </div>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Panti asuhan dan tempat tinggal khusus bayi & balita terlantar di Kota Semarang, Jawa Tengah.
        </p>
      </div>
    </footer>
  );
};
