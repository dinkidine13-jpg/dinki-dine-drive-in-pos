import { Button } from "@/components/ui/button";
import { Car, Printer, QrCode, UtensilsCrossed } from "lucide-react";
import { motion } from "motion/react";

interface QRCardProps {
  label: string;
  subtitle: string;
  url: string;
  icon: React.ReactNode;
  accentClass: string;
  badgeClass: string;
  index: number;
}

function QRCard({
  label,
  subtitle,
  url,
  icon,
  accentClass,
  badgeClass,
  index,
}: QRCardProps) {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(url)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`bg-card rounded-2xl border-2 ${accentClass} p-6 flex flex-col items-center gap-4 print:border print:rounded-none print:shadow-none`}
    >
      {/* Badge */}
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold ${badgeClass}`}
      >
        {icon}
        {label}
      </div>

      {/* QR Code */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-border print:shadow-none">
        <img
          src={qrUrl}
          alt={`QR code for ${label}`}
          width={200}
          height={200}
          className="block"
          loading="lazy"
        />
      </div>

      {/* Info */}
      <div className="text-center">
        <p className="font-bold text-foreground text-base">{label}</p>
        <p className="text-muted-foreground text-sm mt-0.5">{subtitle}</p>
        <p className="text-xs text-muted-foreground/70 mt-2 font-mono break-all max-w-[220px]">
          {url}
        </p>
      </div>
    </motion.div>
  );
}

export default function AdminQRCodesPage() {
  const origin = window.location.origin;
  const driveInUrl = `${origin}/?mode=drive-in`;
  const dineInUrl = `${origin}/?mode=dine-in`;

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 print:hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Customer QR Codes
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Print and display these QR codes for Drive-In and Dine-In customers
          </p>
        </div>
        <Button
          data-ocid="qrcodes.print_button"
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-primary text-primary-foreground rounded-xl font-semibold"
        >
          <Printer className="w-4 h-4" />
          Print QR Codes
        </Button>
      </div>

      {/* Print-only header */}
      <div className="hidden print:block text-center mb-8">
        <h1 className="text-2xl font-bold">Dinki Dine Veg Restaurant</h1>
        <p className="text-base text-muted-foreground mt-1">
          Customer QR Codes — Scan to Order
        </p>
        <p className="text-sm text-muted-foreground">
          Kadri Park Road, Kadri Hill, Mangalore 575004
        </p>
      </div>

      {/* QR Codes Grid */}
      <div
        id="qrcodes-print-area"
        data-ocid="qrcodes.panel"
        className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl print:grid-cols-2 print:gap-8"
      >
        <QRCard
          index={0}
          label="Drive-In Ordering"
          subtitle="Scan to order from your car"
          url={driveInUrl}
          icon={<Car className="w-4 h-4" />}
          accentClass="border-primary/30 hover:border-primary/50"
          badgeClass="bg-primary/10 text-primary"
        />
        <QRCard
          index={1}
          label="Dine-In Ordering"
          subtitle="Scan to order at your table"
          url={dineInUrl}
          icon={<UtensilsCrossed className="w-4 h-4" />}
          accentClass="border-secondary/30 hover:border-secondary/50"
          badgeClass="bg-secondary/10 text-secondary"
        />
      </div>

      {/* Usage tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-8 bg-muted/50 rounded-2xl border border-border p-5 max-w-2xl print:hidden"
      >
        <div className="flex items-center gap-2 mb-3">
          <QrCode className="w-5 h-5 text-primary" />
          <h2 className="font-bold text-sm">How to use these QR codes</h2>
        </div>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-primary font-bold mt-0.5">•</span>
            <span>
              <strong className="text-foreground">Drive-In QR code</strong> —
              Print and place on each parking bay or entrance board. Customers
              scan and are taken directly to the Drive-In form (no mode
              selection needed).
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-secondary font-bold mt-0.5">•</span>
            <span>
              <strong className="text-foreground">Dine-In QR code</strong> —
              Print and place on each table. Customers scan and are taken
              directly to the Dine-In form.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-muted-foreground font-bold mt-0.5">•</span>
            <span>
              Click <strong className="text-foreground">Print QR Codes</strong>{" "}
              to get a clean print-ready layout with both codes side by side.
            </span>
          </li>
        </ul>
      </motion.div>

      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #qrcodes-print-area, #qrcodes-print-area * { visibility: visible; }
        }
      `}</style>
    </div>
  );
}
