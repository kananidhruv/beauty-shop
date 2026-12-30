import { Sparkles, Truck, Gift } from 'lucide-react';

export default function AnnouncementBar() {
  return (
    <div className="relative overflow-hidden bg-cocoa text-blush-100">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 py-2 text-[11px] font-medium tracking-[0.14em]">
        <span className="hidden items-center gap-1.5 sm:inline-flex">
          <Gift className="h-3.5 w-3.5 text-gold" /> Use code <strong className="text-white">BLISS10</strong> for 10% off
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <Truck className="h-3.5 w-3.5 text-gold" /> FREE DELIVERY ON ORDERS ABOVE ₹999
        </span>
        <span className="hidden items-center gap-1.5 md:inline-flex">
          <Sparkles className="h-3.5 w-3.5 text-gold" /> CRUELTY-FREE &amp; CLEAN BEAUTY
        </span>
      </div>
    </div>
  );
}
