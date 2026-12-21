import { useEffect } from "react";
import { BookOpen, ShieldCheck, X } from "lucide-react";
import { audioEngine } from "../audio/audioEngine";

export type GameInfoTab = "parents" | "copyright";

interface GameInfoModalProps {
  open: boolean;
  activeTab: GameInfoTab;
  onChangeTab: (tab: GameInfoTab) => void;
  onClose: () => void;
}

export function GameInfoModal({
  open,
  activeTab,
  onChangeTab,
  onClose,
}: GameInfoModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-info-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-[2rem] surface-cream-panel overflow-hidden text-stone-800">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3 border-b border-stone-200/90">
          <div>
            <p className="text-xs font-bold tracking-wide text-emerald-800 uppercase">
              MindaNova · 50 Jenis Buah
            </p>
            <h2
              id="game-info-modal-title"
              className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-stone-900"
            >
              {activeTab === "parents"
                ? "NOTA UNTUK IBU BAPA / PENJAGA"
                : "Hak Cipta & Maklumat Pemilikan"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              void audioEngine.playSfx("click");
              onClose();
            }}
            aria-label="Tutup tetingkap maklumat"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EFE8D9] text-stone-700 hover:bg-[#E5DBCA] hover:text-stone-950 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div
          role="tablist"
          aria-label="Bahagian panduan dan maklumat hak cipta"
          className="flex gap-2 px-5 sm:px-6 pt-3 pb-2 bg-[#FAF5E9]/70 border-b border-stone-200/80"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "parents"}
            onClick={() => {
              void audioEngine.playSfx("click");
              onChangeTab("parents");
            }}
            className={`inline-flex flex-1 items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "parents"
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Panduan Ibu Bapa</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "copyright"}
            onClick={() => {
              void audioEngine.playSfx("click");
              onChangeTab("copyright");
            }}
            className={`inline-flex flex-1 items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "copyright"
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Hak Cipta &amp; Kredit</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 sm:py-5 space-y-4 text-sm text-stone-700 leading-relaxed">
          {activeTab === "parents" ? (
            <>
              <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 px-4 py-3 text-emerald-950">
                <p className="font-bold text-sm">
                  NOTA UNTUK IBU BAPA / PENJAGA
                </p>
                <p className="mt-1 text-xs sm:text-sm">
                  Permainan <strong>50 Jenis Buah</strong> direka khusus untuk
                  dimainkan oleh kanak-kanak bersama bimbingan ibu bapa atau
                  penjaga sebagai aktiviti pembelajaran interaktif di rumah.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white border border-stone-200/90 p-3.5">
                  <h3 className="font-display text-base font-bold text-stone-900">
                    Tujuan Permainan
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-stone-600">
                    Membantu kanak-kanak mengenali rupa, nama dan ejaan Bahasa
                    Melayu Malaysia bagi 50 jenis buah Malaysia, buah dusun,
                    Nusantara, Borneo, limau dan buah pasaran melalui ilustrasi
                    3D yang jelas.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-stone-200/90 p-3.5">
                  <h3 className="font-display text-base font-bold text-stone-900">
                    Umur Sasaran
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-stone-600">
                    Sesuai untuk kanak-kanak berumur{" "}
                    <strong>4 hingga 7 tahun</strong> (prasekolah, tadika dan
                    awal sekolah rendah), termasuk kanak-kanak yang baru belajar
                    membaca.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-stone-200/90 p-4">
                <h3 className="font-display text-base font-bold text-stone-900">
                  Cara Permainan Dijalankan
                </h3>
                <ul className="mt-2 space-y-1.5 list-disc list-inside text-xs sm:text-sm text-stone-700">
                  <li>
                    Permainan ini dilengkapi{" "}
                    <strong>suara Bahasa Melayu Malaysia yang konsisten 100% luar talian</strong>{" "}
                    untuk setiap soalan, sebutan 50 nama buah dan pujian mesra,
                    disertai muzik latar lembut dan kesan bunyi ceria yang boleh
                    dilaraskan atau dimatikan pada bila-bila masa.
                  </li>
                  <li>
                    Di menu utama, pilih kategori buah (Semua 50, Popular,
                    Dusun, Nusantara, Limau atau Pasaran), jumlah soalan (6, 10
                    atau 15) serta bilangan pilihan jawapan (3 atau 4 buah).
                  </li>
                  <li>
                    Tekan <strong>Mula</strong>, dengar atau baca arahan soalan
                    pada papan kayu (tekan butang <strong>Dengar Soalan</strong>{" "}
                    untuk mengulang), kemudian pilih gambar buah 3D yang sepadan
                    untuk mengumpul bintang.
                  </li>
                  <li>
                    Gunakan <strong>Rak 50 Jenis Buah 3D</strong> di menu utama
                    untuk menekan mana-mana buah bagi mendengar sebutan Bahasa
                    Melayu yang tepat dan melihat asal usulnya sebelum memulakan
                    kuiz.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-white border border-stone-200/90 p-4">
                <h3 className="font-display text-base font-bold text-stone-900">
                  Cara Membimbing &amp; Peranan Ibu Bapa
                </h3>
                <ol className="mt-2 space-y-1.5 list-decimal list-inside text-xs sm:text-sm text-stone-700">
                  <li>
                    Temani anak sepanjang permainan supaya sesi bermain menjadi
                    masa berkualiti bersama keluarga.
                  </li>
                  <li>
                    <strong>Ulang sebutan bersama anak</strong> selepas
                    mendengar suara Bahasa Melayu dalam permainan supaya sebutan
                    dan kosa kata anak semakin lancar.
                  </li>
                  <li>
                    Gunakan pilihan <strong>Tunjuk Nama pada Kad</strong>:{" "}
                    <em>Ya, Tunjuk</em> untuk melatih pengecaman perkataan awal,
                    atau <em>Tidak</em> untuk menguji pengecaman rupa buah.
                  </li>
                  <li>
                    Berikan masa untuk anak memerhati warna, bentuk dan ciri
                    buah sebelum memilih jawapan sendiri.
                  </li>
                  <li>
                    Bantu anak dengan petunjuk ringan (seperti rasa atau warna
                    kulit buah) tanpa terus memberikan jawapan, dan ceritakan
                    pengalaman sebenar mengenai buah tempatan Malaysia.
                  </li>
                  <li>
                    Berikan pujian dan galakan setiap kali anak mencuba supaya
                    keyakinan diri mereka terus meningkat.
                  </li>
                </ol>
              </div>

              <div className="rounded-2xl bg-white border border-stone-200/90 p-4">
                <h3 className="font-display text-base font-bold text-stone-900">
                  Kemahiran &amp; Pembelajaran Diterapkan
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-stone-700">
                  Pengecaman visual dan pemerhatian terperinci, pengayaan kosa
                  kata serta ejaan Bahasa Melayu Malaysia, padanan objek,
                  tumpuan perhatian, dan pengetahuan am mengenai buah-buahan
                  tempatan Malaysia serta Nusantara.
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-200/90 px-4 py-3 text-xs sm:text-sm text-amber-950">
                <p className="font-bold">Peringatan:</p>
                <p className="mt-0.5">
                  Permainan ini merupakan bahan pembelajaran dan hiburan. Ia
                  tidak menggantikan bimbingan serta pendidikan daripada ibu
                  bapa atau guru.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-4 text-emerald-950 space-y-2">
                <h3 className="font-display text-base font-bold">
                  Hak Cipta · Copyright · Maklumat Pemilikan
                </h3>
                <p className="font-bold text-sm">
                  © 2026 MindaNova. Hak cipta terpelihara.
                </p>
                <p className="text-xs sm:text-sm">
                  Permainan ini dibangunkan untuk tujuan pendidikan dan hiburan.
                </p>
                <p className="text-xs sm:text-sm">
                  Semua kandungan, reka bentuk, kod dan bahan asli yang dimiliki
                  oleh MindaNova adalah tertakluk kepada perlindungan hak
                  cipta.
                </p>
                <p className="text-xs sm:text-sm">
                  Permainan ini dilindungi hak cipta. Dilarang mengedar,
                  menyalin, mengubah suai atau menjual tanpa kebenaran bertulis
                  daripada pemilik hak cipta.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-stone-200/90 p-4 space-y-2.5">
                <h3 className="font-display text-base font-bold text-stone-900">
                  Bahan Asli &amp; Kredit Bahan Pihak Ketiga
                </h3>
                <p className="text-xs text-stone-600">
                  MindaNova menghormati hak harta intelek dan tidak mendakwa
                  pemilikan ke atas mana-mana komponen sumber terbuka pihak
                  ketiga yang digunakan secara sah mengikut lesen masing-masing:
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-stone-700 list-disc list-inside">
                  <li>
                    <strong>Ilustrasi 3D 50 Jenis Buah &amp; Reka Bentuk:</strong>{" "}
                    Bahan visual asal dihasilkan khusus untuk permainan{" "}
                    <em>50 Jenis Buah</em> (MindaNova).
                  </li>
                  <li>
                    <strong>Suara Bahasa Melayu, Muzik Latar &amp; Kesan Bunyi:</strong>{" "}
                    Klip suara Bahasa Melayu Malaysia dibungkus secara tempatan
                    (100% luar talian, satu suara konsisten) bersama muzik latar
                    dan kesan bunyi sintesis Web Audio terbina dalam.
                  </li>
                  <li>
                    <strong>Fon Tipografi (SIL Open Font License 1.1):</strong>{" "}
                    <em>Fredoka</em> (Milena Brandao) dan{" "}
                    <em>Plus Jakarta Sans</em> (Tokotype), dibungkus secara
                    tempatan melalui Fontsource.
                  </li>
                  <li>
                    <strong>Ikon Antara Muka (Lesen ISC):</strong> Lucide Icons
                    (<code>lucide-react</code>).
                  </li>
                  <li>
                    <strong>Rangka Kerja Sumber Terbuka (Lesen MIT):</strong>{" "}
                    React, Tailwind CSS, Vite, VitePWA dan Capacitor Android
                    digunakan mengikut syarat lesen sumber terbuka yang sah.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-white border border-stone-200/90 p-4 text-xs sm:text-sm text-stone-600 space-y-1">
                <h3 className="font-display text-base font-bold text-stone-900">
                  Maklumat Teknikal &amp; Luar Talian
                </h3>
                <p>
                  • <strong>Mod Audio:</strong> Suara Bahasa Melayu Malaysia
                  konsisten (terbina dalam), muzik latar &amp; kesan bunyi ceria
                  (100% luar talian).
                </p>
                <p>
                  • <strong>Platform:</strong> Satu kod asas untuk PWA (Web
                  Luar Talian) &amp; APK (Android).
                </p>
                <p>
                  • <strong>Privasi &amp; Luar Talian:</strong> Semua 50 gambar
                  buah, klip suara BM, fon dan kemajuan pemain disimpan secara
                  tempatan pada peranti tanpa memerlukan sambungan internet.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-stone-200/90 bg-[#FAF5E9]/70 flex justify-end">
          <button
            type="button"
            onClick={() => {
              void audioEngine.playSfx("click");
              onClose();
            }}
            className="btn-3d-emerald min-h-[44px] px-6 py-2 rounded-2xl text-white font-display text-base font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            Faham &amp; Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
