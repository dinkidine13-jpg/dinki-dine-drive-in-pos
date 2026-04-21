import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  Car,
  ChefHat,
  Hash,
  MapPin,
  Palette,
  Phone,
  Table2,
  UtensilsCrossed,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { OrderMode } from "../context/AppContext";
import { useAppContext } from "../context/AppContext";

const CAR_COLOURS = [
  "White",
  "Red",
  "Black",
  "Silver",
  "Blue",
  "Grey",
  "Brown",
  "Yellow",
  "Orange",
];

export default function VehicleFormPage() {
  const navigate = useNavigate();
  const { setVehicleDetails, vehicleDetails } = useAppContext();

  // Read URL search params for auto-mode selection
  const search = useSearch({ strict: false }) as Record<string, string>;
  const modeParam = search.mode as string | undefined;

  // Determine initial mode from URL param
  const initialMode: OrderMode | null =
    modeParam === "drive-in"
      ? "drive-in"
      : modeParam === "dine-in"
        ? "dine-in"
        : null;

  const [selectedMode, setSelectedMode] = useState<OrderMode | null>(
    initialMode,
  );

  // Drive-In fields
  const [mobileNumber, setMobileNumber] = useState("");
  const [carModel, setCarModel] = useState("");
  const [carColour, setCarColour] = useState("");
  const [carNumber, setCarNumber] = useState("");

  // Dine-In fields
  const [tableNumber, setTableNumber] = useState("");
  const [dineMobile, setDineMobile] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  // If vehicle details already exist (restored from localStorage), skip to menu
  useEffect(() => {
    if (vehicleDetails) {
      navigate({ to: "/menu" });
    }
  }, [vehicleDetails, navigate]);

  const validateDriveIn = () => {
    const newErrors: Record<string, string> = {};
    if (!mobileNumber || mobileNumber.length < 10)
      newErrors.mobile = "Enter a valid 10-digit mobile number";
    if (!carModel.trim()) newErrors.carModel = "Please enter your car model";
    if (!carColour) newErrors.carColour = "Please select your car colour";
    if (!carNumber.trim()) newErrors.carNumber = "Please enter your car number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateDineIn = () => {
    const newErrors: Record<string, string> = {};
    if (!dineMobile || dineMobile.length < 10)
      newErrors.dineMobile = "Enter a valid 10-digit mobile number";
    if (!tableNumber.trim())
      newErrors.tableNumber = "Please enter your table number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDriveInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateDriveIn()) return;
    setVehicleDetails({
      orderMode: "drive-in",
      mobileNumber,
      carModel: carModel.trim(),
      carColour,
      carNumber: carNumber.trim().toUpperCase(),
      tableNumber: "",
    });
    navigate({ to: "/menu" });
  };

  const handleDineInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateDineIn()) return;
    setVehicleDetails({
      orderMode: "dine-in",
      mobileNumber: dineMobile,
      carModel: "Dine-In",
      carColour: "",
      carNumber: tableNumber.trim().toUpperCase(),
      tableNumber: tableNumber.trim().toUpperCase(),
    });
    navigate({ to: "/menu" });
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
          <ChefHat className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-foreground leading-none">
            Dinki Dine Veg
          </h1>
          <p className="text-xs text-muted-foreground">
            {selectedMode === "dine-in"
              ? "Dine-In Ordering"
              : selectedMode === "drive-in"
                ? "Drive-In Ordering"
                : "Drive-In & Dine-In"}
          </p>
          <p className="text-xs text-muted-foreground">
            Kadri Park Road, Mangalore
          </p>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 px-4 py-6 max-w-sm mx-auto w-full">
        {/* Mode Selection - shown only if no URL param */}
        {selectedMode === null ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-foreground">Welcome! 🍽️</h2>
              <p className="text-muted-foreground text-sm mt-1">
                How would you like to dine today?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                data-ocid="mode.drive_in_button"
                onClick={() => setSelectedMode("drive-in")}
                className="group flex flex-col items-center gap-3 p-6 bg-card border-2 border-border rounded-2xl hover:border-primary hover:bg-primary/5 transition-all"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Car className="w-7 h-7 text-primary" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-foreground">Drive-In</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Order from your car
                  </p>
                </div>
              </button>

              <button
                type="button"
                data-ocid="mode.dine_in_button"
                onClick={() => setSelectedMode("dine-in")}
                className="group flex flex-col items-center gap-3 p-6 bg-card border-2 border-border rounded-2xl hover:border-secondary hover:bg-secondary/5 transition-all"
              >
                <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                  <UtensilsCrossed className="w-7 h-7 text-secondary" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-foreground">Dine-In</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Order at your table
                  </p>
                </div>
              </button>
            </div>
          </motion.div>
        ) : selectedMode === "drive-in" ? (
          /* Drive-In Form */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-6 text-center">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-xs font-semibold mb-3">
                <Car className="w-3.5 h-3.5" /> Drive-In
              </div>
              <h2 className="text-2xl font-bold text-foreground">
                Enter Vehicle Details
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                We'll bring your order right to your car.
              </p>
            </div>

            {!initialMode && (
              <button
                type="button"
                onClick={() => setSelectedMode(null)}
                className="text-xs text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1 transition-colors"
              >
                ← Change mode
              </button>
            )}

            <form onSubmit={handleDriveInSubmit} className="space-y-4">
              {/* Mobile */}
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-sm font-semibold">
                  <Phone className="w-4 h-4 text-primary" /> Mobile Number
                </Label>
                <Input
                  data-ocid="vehicle.input"
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  className="h-12 rounded-xl text-base"
                />
                {errors.mobile && (
                  <p
                    data-ocid="vehicle.error_state"
                    className="text-xs text-destructive"
                  >
                    {errors.mobile}
                  </p>
                )}
              </div>

              {/* Car Model */}
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-sm font-semibold">
                  <Car className="w-4 h-4 text-primary" /> Car Model
                </Label>
                <Input
                  data-ocid="vehicle.input"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="e.g. Maruti Swift, Honda City"
                  className="h-12 rounded-xl text-base"
                />
                {errors.carModel && (
                  <p
                    data-ocid="vehicle.error_state"
                    className="text-xs text-destructive"
                  >
                    {errors.carModel}
                  </p>
                )}
              </div>

              {/* Car Colour */}
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-sm font-semibold">
                  <Palette className="w-4 h-4 text-primary" /> Car Colour
                </Label>
                <Select value={carColour} onValueChange={setCarColour}>
                  <SelectTrigger
                    data-ocid="vehicle.select"
                    className="h-12 rounded-xl text-base"
                  >
                    <SelectValue placeholder="Select colour" />
                  </SelectTrigger>
                  <SelectContent>
                    {CAR_COLOURS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.carColour && (
                  <p
                    data-ocid="vehicle.error_state"
                    className="text-xs text-destructive"
                  >
                    {errors.carColour}
                  </p>
                )}
              </div>

              {/* Car Number */}
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-sm font-semibold">
                  <Hash className="w-4 h-4 text-primary" /> Car Number
                </Label>
                <Input
                  data-ocid="vehicle.input"
                  value={carNumber}
                  onChange={(e) => setCarNumber(e.target.value)}
                  placeholder="e.g. KA 01 AB 1234"
                  className="h-12 rounded-xl text-base uppercase"
                />
                {errors.carNumber && (
                  <p
                    data-ocid="vehicle.error_state"
                    className="text-xs text-destructive"
                  >
                    {errors.carNumber}
                  </p>
                )}
              </div>

              <Button
                data-ocid="vehicle.submit_button"
                type="submit"
                className="w-full h-14 text-base font-bold rounded-xl mt-2"
              >
                Start Ordering 🚗
              </Button>
            </form>
          </motion.div>
        ) : (
          /* Dine-In Form */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-6 text-center">
              <div className="inline-flex items-center gap-2 bg-secondary/10 text-secondary px-3 py-1.5 rounded-full text-xs font-semibold mb-3">
                <UtensilsCrossed className="w-3.5 h-3.5" /> Dine-In
              </div>
              <h2 className="text-2xl font-bold text-foreground">
                Enter Table Details
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                We'll bring your order right to your table.
              </p>
            </div>

            {!initialMode && (
              <button
                type="button"
                onClick={() => setSelectedMode(null)}
                className="text-xs text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1 transition-colors"
              >
                ← Change mode
              </button>
            )}

            <form onSubmit={handleDineInSubmit} className="space-y-4">
              {/* Table Number */}
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-sm font-semibold">
                  <Table2 className="w-4 h-4 text-secondary" /> Table Number
                </Label>
                <Input
                  data-ocid="dine.table_input"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. T1, T2, 5"
                  className="h-12 rounded-xl text-base uppercase"
                />
                {errors.tableNumber && (
                  <p
                    data-ocid="dine.error_state"
                    className="text-xs text-destructive"
                  >
                    {errors.tableNumber}
                  </p>
                )}
              </div>

              {/* Mobile */}
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-sm font-semibold">
                  <Phone className="w-4 h-4 text-secondary" /> Mobile Number
                </Label>
                <Input
                  data-ocid="dine.mobile_input"
                  type="tel"
                  value={dineMobile}
                  onChange={(e) => setDineMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  className="h-12 rounded-xl text-base"
                />
                {errors.dineMobile && (
                  <p
                    data-ocid="dine.error_state"
                    className="text-xs text-destructive"
                  >
                    {errors.dineMobile}
                  </p>
                )}
              </div>

              <Button
                data-ocid="dine.submit_button"
                type="submit"
                className="w-full h-14 text-base font-bold rounded-xl mt-2 bg-secondary hover:bg-secondary/90 text-secondary-foreground"
              >
                Start Ordering 🍽️
              </Button>
            </form>
          </motion.div>
        )}

        {/* Contact Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="mt-6 rounded-xl border border-border bg-card p-4"
        >
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground">
                Dinki Dine Veg Restaurant
              </p>
              <p className="text-xs text-muted-foreground">
                Kadri Park Road, Kadri Hill
              </p>
              <p className="text-xs text-muted-foreground">
                Mangalore - 575004
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <Phone className="w-4 h-4 text-primary shrink-0" />
            <div className="text-xs text-muted-foreground">
              <span>+91 94482 41023</span>
              <span className="mx-1 opacity-40">|</span>
              <span>0824-2988813</span>
              <span className="mx-1 opacity-40">|</span>
              <span>0824-2222213</span>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="text-center text-xs text-muted-foreground py-4 px-4">
        © {currentYear}.{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Built with love using caffeine.ai
        </a>
      </footer>
    </div>
  );
}
