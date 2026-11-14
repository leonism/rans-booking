import React from 'react';
import { X, Sparkles, AlertCircle, HeartHandshake, PackageCheck } from 'lucide-react';
import { useAnimatedDialog } from '../hooks/useAnimatedDialog';

interface GuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuidelinesModal: React.FC<GuidelinesModalProps> = ({ isOpen, onClose }) => {
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(isOpen, onClose);

  if (!mounted) return null;

  return (
    <div className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guidelines-modal-title"
        tabIndex={-1}
        className={`bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 relative outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <button
          onClick={requestClose}
          aria-label="Tutup panduan kunjungan"
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-700 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#FCE4EC] text-[#C2185B] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h3 id="guidelines-modal-title" className="text-lg font-bold text-slate-900">Panduan Kunjungan & Donasi Balita</h3>
            <p className="text-xs text-slate-500">Rumah Anak Surga Semarang</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-600">
          <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-100">
            <h4 className="font-semibold text-[#C2185B] flex items-center gap-2 mb-1.5 text-xs tracking-wider uppercase">
              <AlertCircle className="w-4 h-4" />
              Protokol Kesehatan untuk Bayi & Balita
            </h4>
            <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
              <li>Pengunjung dimohon dalam kondisi prima (tidak sedang demam, flu, batuk, atau sakit kulit).</li>
              <li>Wajib mencuci tangan dengan sabun/sanitizer sebelum berinteraksi dengan anak-anak.</li>
              <li>Anak balita memiliki jadwal tidur siang dan makan rutin pada pukul 11:30 - 13:00 WIB.</li>
              <li>Demi perlindungan privasi anak, dokumentasi foto/video wajib berkoordinasi dengan pengasuh bertugas.</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-slate-900 flex items-center gap-2 mb-2 text-xs tracking-wider uppercase text-slate-800">
              <PackageCheck className="w-4 h-4 text-emerald-600" />
              Kebutuhan Donasi Fisik Paling Dibutuhkan
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                <span className="font-semibold text-slate-900 block mb-1">Kebutuhan Harian Bayi</span>
                <p className="text-slate-600">Popok sekali pakai (Pampers ukuran Newborn, S, M, L), minyak telon, tisu basah non-alkohol, sabun & sampo bayi.</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                <span className="font-semibold text-slate-900 block mb-1">Nutrisi & Susu Formula</span>
                <p className="text-slate-600">Susu formula standar (0-6 bulan, 6-12 bulan, 1+ tahun), biskuit bayi/balita, sereal MPASI, vitamin anak.</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                <span className="font-semibold text-slate-900 block mb-1">Perlengkapan & Pakaian</span>
                <p className="text-slate-600">Pakaian bayi/balita bersih, kain bedong, handuk lembut, botol susu BPA-free, detergen khusus baju bayi.</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                <span className="font-semibold text-slate-900 block mb-1">Edukasi & Stimulasi</span>
                <p className="text-slate-600">Mainan kayu edukasi aman balita, buku cerita bergambar, alas bermain (playmat) busa tebal.</p>
              </div>
            </div>
          </div>

          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              Setiap kehadiran dan uluran kasih sayang Anda sangat berharga bagi kebahagiaan serta masa depan anak-anak di Rumah Anak Surga. Terima kasih atas ketulusan hati Anda.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={requestClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-lg transition-[color,background-color,transform] duration-150 active:scale-[0.98]"
          >
            Mengerti & Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
