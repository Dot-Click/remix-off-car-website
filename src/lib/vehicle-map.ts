
import type { Tables } from "@/integrations/supabase/types";
import type { Vehicle } from "@/data/vehicles";

export type VehicleRow = Tables<"vehicles">;

const noImage = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#eeeeee"/><text x="600" y="400" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="36" fill="#777777">Image coming soon</text></svg>'
)}`;

export function mapRowToVehicle(
  row: VehicleRow,
  image: string | null,
  gallery: string[] = [],
): Vehicle {
  const price = Number(row.price ?? 0);
  const validGallery = gallery.filter((g) => g && g.trim());
  const main = image?.trim() || validGallery[0] || noImage;
  const extra = validGallery.filter((g) => g !== main);

  return {
    id: row.id,
    vehicle_code: row.vehicle_code,
    make: row.make,
    model: row.model,
    variant: row.engine ?? row.fuel_type ?? "",
    year: row.year,
    price,
    monthly: Math.round(price * 0.0135 + 89),
    mileage: row.mileage ?? 0,
    transmission: row.transmission === "Manual" ? "Manual" : "Automatic",
    fuel: (row.fuel_type ?? "Petrol") as Vehicle["fuel"],
    bodyType: row.body_type ?? "Saloon",
    colour: row.exterior_color ?? "\u2014",
    driveType: "AWD",
    engine: row.engine ?? "\u2014",
    camera: row.camera ?? null,
    automaticClimateControl: row.automatic_climate_control ?? null,
    doors: 5,
    vin: "\u2014",
    registration: "\u2014",
    status: row.status,
    featured: row.featured,
    image: main,
    gallery: [main, ...extra],
    videoUrl: row.video_url ?? undefined,
    features: [],
    vehicleHistory: (row.vehicle_history ?? []).filter(
      (item) => item.trim().length > 0
    ),
    description: row.description ?? "",
    warrantyInfo: row.warranty_info ?? null,
    deliveryInfo: row.delivery_info ?? null,
    partExchangeInfo: row.part_exchange_info ?? null,
    onlinePurchase: false,
    ...(row.interior_color ? { interiorColour: row.interior_color } : {}),
    addedDaysAgo: Math.max(
      0,
      Math.round((Date.now() - new Date(row.created_at).getTime()) / 86_400_000),
    ),
  };
}
