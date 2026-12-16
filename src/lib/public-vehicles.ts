
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { resolveImageUrl } from "@/lib/vehicle-admin";
import { mapRowToVehicle, type VehicleRow } from "@/lib/vehicle-map";
import type { Vehicle } from "@/data/vehicles";

export type { VehicleRow };

export async function mapVehicleRow(row: VehicleRow): Promise<Vehicle> {
  const main = await resolveImageUrl(row.main_image);
  const gallery = (
    await Promise.all((row.gallery_images ?? []).map((p) => resolveImageUrl(p)))
  ).filter((u): u is string => !!u);

  return mapRowToVehicle(row, main, gallery);
}

async function fetchPublicVehicles(): Promise<Vehicle[]> {
  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return Promise.all((data ?? []).map(mapVehicleRow));
}

export function usePublicVehicles() {
  return useQuery({
    queryKey: ["public-vehicles"],
    queryFn: fetchPublicVehicles,
    staleTime: 30_000,
  });
}

/** Only published vehicles uploaded through the admin dashboard. */
export function useCatalogue(): Vehicle[] {
  const { data } = usePublicVehicles();
  return data ?? [];
}

/** Featured published vehicles, excluding sold. */
export function useFeaturedVehicles(limit = 6) {
  const catalogue = useCatalogue();

  return {
    data: catalogue
      .filter((v) => v.featured && v.status !== "Sold")
      .slice(0, limit),
  };
}

/** Latest published vehicles, excluding sold. */
export function useLatestVehicles(limit = 4) {
  const { data } = usePublicVehicles();

  return {
    data: (data ?? [])
      .filter((v) => v.status !== "Sold")
      .slice(0, limit),
  };
}
