'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import NumberGrid from './components/raffle/NumberGrid';
import CheckoutModal from './components/raffle/CheckoutModal';
import LuckySlot from './components/raffle/LuckySlot';
import RaffleHero from './components/raffle/RaffleHero';
import HowItWorks from './components/raffle/HowItWorks';
import RaffleProgress, { type TicketStats } from './components/raffle/RaffleProgress';
import WinnersStrip from './components/raffle/WinnersStrip';
import SocialLinks from './components/raffle/SocialLinks';
import PwaInstallButton from './components/PwaInstallButton';
import ShareRaffleModal from './components/raffle/ShareRaffleModal';

export interface ActiveRaffleSummary {
  id: string;
  name: string;
  slug: string | null;
  price_per_ticket: number;
  cover_image_url?: string | null;
  is_featured?: boolean | null;
}

interface MainClientPageProps {
  raffleId: string;
  raffleName: string;
  raffleDesc: string;
  price: number;
  startTicket?: number | null;
  endTicket?: number | null;
  coverImageUrl?: string;
  allRaffles?: ActiveRaffleSummary[];
  raffleSlug?: string | null;
}

export default function MainClientPage({
  raffleId,
  raffleName,
  raffleDesc,
  price,
  startTicket,
  endTicket,
  coverImageUrl,
  allRaffles,
  raffleSlug,
}: MainClientPageProps) {
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [availableTickets, setAvailableTickets] = useState<string[]>([]);
  const [ticketDigits, setTicketDigits] = useState<number>(0);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [stats, setStats] = useState<TicketStats | null>(null);

  const activeSlug = raffleSlug ?? allRaffles?.find(r => r.id === raffleId)?.slug ?? null;

  // Ocultar el botón global de WhatsApp cuando hay tickets seleccionados
  useEffect(() => {
    if (selectedTickets.length > 0) {
      document.body.classList.add('hide-whatsapp');
    } else {
      document.body.classList.remove('hide-whatsapp');
    }
    return () => document.body.classList.remove('hide-whatsapp');
  }, [selectedTickets.length]);

  // Stable identity: NumberGrid's fetch effect depends on this callback, so a new
  // function on every render would re-fetch in a loop.
  const handleDataLoaded = useCallback((tickets: string[], digits: number, ticketStats: TicketStats) => {
    setAvailableTickets(tickets);
    setTicketDigits(digits);
    setStats(ticketStats);
  }, []);

  const handleTicketSelect = (ticket: string) => {
    setSelectedTickets(prev => {
      if (prev.includes(ticket)) return prev.filter(t => t !== ticket);
      if (prev.length >= 30) {
        alert('Solo puedes seleccionar un máximo de 30 tickets a la vez.');
        return prev;
      }
      return [...prev, ticket];
    });
  };

  // Add several numbers at once (Lucky Slot), skipping duplicates and respecting the cap.
  const handleTicketsAdd = (tickets: string[]) => {
    setSelectedTickets(prev => {
      const merged = [...prev];
      for (const t of tickets) {
        if (!merged.includes(t) && merged.length < 30) merged.push(t);
      }
      return merged;
    });
  };

  const closeModal = () => {
    setIsCheckoutOpen(false);
  };

  const onSuccess = () => {
    setSelectedTickets([]);
    setRefreshKey(prev => prev + 1);
    setIsCheckoutOpen(false);
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const hasMultipleRaffles = Boolean(allRaffles && allRaffles.length > 1);
  const otherRaffles = allRaffles?.filter(r => r.id !== raffleId) ?? [];

  return (
    <div className="min-h-screen bg-[#0a0f16] font-sans selection:bg-emerald-500/30 text-white relative overflow-x-hidden">
      
      {/* Background ambient glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />

      {/* Top Sticky Navigation Bar */}
      <nav className="sticky top-0 z-40 w-full border-b border-emerald-500/20 bg-[#0a0f16]/90 backdrop-blur-xl px-3 py-2.5 shadow-[0_4px_25px_rgba(0,0,0,0.6)]">
        <div className="mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-2">
          {hasMultipleRaffles && allRaffles ? (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full shrink-0">
                🔥 {allRaffles.length} Sorteos
              </span>
              {allRaffles.map((r) => {
                const isCurrent = r.id === raffleId;
                const href = `/sorteos/${r.slug ?? r.id}`;
                return (
                  <Link
                    key={r.id}
                    href={href}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all shrink-0 ${
                      isCurrent
                        ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                        : 'bg-white/5 border border-white/15 text-zinc-200 hover:bg-white/15 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${isCurrent ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'}`} />
                    <span>{r.name}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-2 text-xs md:text-sm font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Sorteos VIP Oficial</span>
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <button
              onClick={() => setIsShareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 hover:text-white transition-all shrink-0 cursor-pointer"
              title="Compartir sorteo"
            >
              <span>📢</span>
              <span className="hidden xs:inline">Compartir</span>
            </button>
            <Link
              href="/sorteos"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-xs font-bold text-indigo-300 hover:bg-indigo-500/25 hover:text-white transition-all shrink-0"
            >
              <span>Ver catálogo</span>
              <span>→</span>
            </Link>
            <PwaInstallButton variant="header" label="Instalar App" />
          </div>
        </div>
      </nav>

      {/* Hero: premio, precio y llamada a la acción */}
      <RaffleHero
        name={raffleName}
        description={raffleDesc}
        priceLabel={formatPrice(price)}
        coverImageUrl={coverImageUrl}
        ctaTargetId="elegir-numero"
        showWhatsappSupport={selectedTickets.length > 0}
      />

      <HowItWorks />
      <RaffleProgress stats={stats} />

      {/* Main Grid Area */}
      <main id="elegir-numero" className="relative mx-auto w-full max-w-4xl px-4 py-8 md:py-10 z-10 scroll-mt-16">

        {/* Lucky Slot Machine Area */}
        {ticketDigits > 0 && availableTickets.length > 0 && (
          <div className="mb-10 animate-[fadeIn_0.5s_ease-out]">
            <LuckySlot
              availableTickets={availableTickets}
              ticketDigits={ticketDigits}
              onTicketsSelect={(tickets) => {
                handleTicketsAdd(tickets);
                setIsCheckoutOpen(true);
              }}
            />
          </div>
        )}

        <div className="mb-10 -mx-4">
          <WinnersStrip />
        </div>

        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 md:p-8 backdrop-blur-sm shadow-2xl shadow-black/50">
          <NumberGrid
            raffle_id={raffleId}
            start_ticket={startTicket}
            end_ticket={endTicket}
            selectedTickets={selectedTickets}
            onTicketSelect={handleTicketSelect}
            onDataLoaded={handleDataLoaded}
            refreshTrigger={refreshKey}
          />
        </div>
      </main>

      {/* Social links + otros sorteos */}
      <footer className="relative z-10 border-t border-white/5 bg-[#0a0f16]/80 px-4 py-10 mb-24">
        <div className="mx-auto max-w-4xl flex flex-col items-center">
          <SocialLinks className="mb-2" />

        {otherRaffles.length > 0 && (
          <div className="w-full max-w-2xl mt-7 pt-6 border-t border-white/10">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-xs md:text-sm font-extrabold uppercase tracking-wider text-amber-300">
                🔥 Otros sorteos disponibles en este momento
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {otherRaffles.map((r) => (
                <Link
                  key={r.id}
                  href={`/sorteos/${r.slug ?? r.id}`}
                  className="group flex items-center justify-between gap-3 p-3 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-[#131c29] to-emerald-500/10 hover:border-emerald-400 hover:shadow-[0_0_25px_rgba(16,185,129,0.25)] transition-all hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {r.cover_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.cover_image_url}
                        alt={r.name}
                        className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xl shrink-0">
                        🎫
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm md:text-base font-black text-white truncate group-hover:text-emerald-300 transition-colors">
                        {r.name}
                      </p>
                      <p className="text-xs font-bold text-emerald-400">
                        Boleta: {formatPrice(r.price_per_ticket)}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-500 text-xs font-black text-slate-950 group-hover:bg-emerald-400 transition-colors shrink-0 shadow-md">
                    Ver sorteo →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
        </div>
      </footer>

      {/* Floating Checkout Bar */}
      {selectedTickets.length > 0 && !isCheckoutOpen && (
        <div id="checkout-bar" className="fixed bottom-0 left-0 right-0 z-40 bg-[#141b26]/90 backdrop-blur-xl border-t border-emerald-500/20 p-4 md:p-6 shadow-[0_-10px_40px_rgba(52,211,153,0.1)] animate-[fadeInUp_0.3s_ease-out]">
           <div className="mx-auto max-w-4xl flex justify-between items-center px-2">
             <div className="flex flex-col">
               <span className="text-[10px] md:text-sm text-zinc-400 uppercase tracking-widest font-bold">{selectedTickets.length} Seleccionado(s)</span>
               <span className="text-xl md:text-2xl font-black text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]">{formatPrice(selectedTickets.length * price)}</span>
             </div>
             <button 
               onClick={() => setIsCheckoutOpen(true)} 
               className="px-6 py-3 md:px-8 md:py-4 bg-emerald-600 hover:bg-emerald-500 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.4)] rounded-xl font-black tracking-wide text-white scale-95 hover:scale-100 active:scale-95"
             >
                Comprar Ahora →
             </button>
           </div>
        </div>
      )}

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={closeModal}
        ticketNumbers={selectedTickets}
        raffleId={raffleId}
        raffleName={raffleName}
        totalPrice={selectedTickets.length * price}
        onSuccess={onSuccess}
      />

      {/* Share Raffle Modal */}
      <ShareRaffleModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        raffleName={raffleName}
        raffleSlug={activeSlug}
        raffleId={raffleId}
      />
    </div>
  );
}
