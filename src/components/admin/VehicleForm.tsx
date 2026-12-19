import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StorageImage } from "@/components/admin/StorageImage";
import {
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
  VEHICLE_STATUSES,
  createVehicle,
  removeVehicleImage,
  updateVehicle,
  uploadVehicleImage,
  uploadVehicleVideo,
  type AdminVehicle,
} from "@/lib/vehicle-admin";

type FormState = {
  vehicle_code: string;
  make: string;
  model: string;
  year: string;
  price: string;
  mileage: string;
  fuel_type: string;
  transmission: string;
  body_type: string;
  camera: string;
automatic_climate_control: boolean | null;
  engine: string;
  exterior_color: string;
  interior_color: string;
  description: string;
  warranty_info: string;
delivery_info: string;
part_exchange_info: string;
  featured: boolean;
  status: (typeof VEHICLE_STATUSES)[number];
  main_image: string | null;
  video_url: string | null;
  gallery_images: string[];
  vehicle_history: string[];
};

const emptyState: FormState = {
   vehicle_code: "",
  make: "",
  model: "",
  year: String(new Date().getFullYear()),
  price: "",
  mileage: "",
  fuel_type: "",
  transmission: "",
  body_type: "",
  camera: "",
automatic_climate_control: null,
  engine: "",
  exterior_color: "",
  interior_color: "",
  description: "",
  warranty_info: "",
delivery_info: "",
part_exchange_info: "",
  featured: false,
  status: "Available",
  main_image: null,
  video_url: null,
  gallery_images: [],
  vehicle_history: [],
};

function toState(v: AdminVehicle): FormState {
  return {
    vehicle_code: v.vehicle_code ?? "",
    make: v.make,
    model: v.model,
    year: String(v.year),
    price: String(v.price),
    mileage: String(v.mileage),
    fuel_type: v.fuel_type ?? "",
    transmission: v.transmission ?? "",
    body_type: v.body_type ?? "",
    camera: v.camera ?? "",
automatic_climate_control: v.automatic_climate_control ?? null,
    engine: v.engine ?? "",
    exterior_color: v.exterior_color ?? "",
    interior_color: v.interior_color ?? "",
    description: v.description ?? "",
    warranty_info: v.warranty_info ?? "",
delivery_info: v.delivery_info ?? "",
part_exchange_info: v.part_exchange_info ?? "",
    featured: v.featured,
    status: v.status,
    main_image: v.main_image,
    video_url: v.video_url ?? null,
    gallery_images: v.gallery_images ?? [],
    vehicle_history: v.vehicle_history ?? [],
  };
}

export function VehicleForm({ vehicle }: { vehicle?: AdminVehicle }) {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(vehicle ? toState(vehicle) : emptyState);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"main" | "gallery" | "video" | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onVideoUpload = async (file: File | undefined) => {
    if (!file || uploading || saving) return;
    setUploading("video");
    try {
      const url = await uploadVehicleVideo(file);
      set("video_url", url);
      toast.success("Video uploaded. Save the vehicle to publish the change.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Video upload failed");
    } finally {
      setUploading(null);
    }
  };

  const onMainUpload = async (file: File | undefined) => {
    if (!file || uploading || saving) return;
    setUploading("main");
    try {
      const path = await uploadVehicleImage(file);
      if (form.main_image) await removeVehicleImage(form.main_image);
      set("main_image", path);
      toast.success("Main image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const onGalleryUpload = async (files: FileList | null) => {
    if (!files?.length || uploading || saving) return;
    setUploading("gallery");
    try {
      const paths = await Promise.all(Array.from(files).map((f) => uploadVehicleImage(f)));
      set("gallery_images", [...form.gallery_images, ...paths]);
      toast.success(`${paths.length} gallery image${paths.length > 1 ? "s" : ""} uploaded`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const removeGalleryItem = async (path: string) => {
    set(
      "gallery_images",
      form.gallery_images.filter((p) => p !== path),
    );
    await removeVehicleImage(path);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || saving) return;
    setSaving(true);
    const payload = {
      vehicle_code: form.vehicle_code.trim() || null,
      make: form.make.trim(),
      model: form.model.trim(),
      year: Number(form.year),
      price: Number(form.price || 0),
      mileage: Number(form.mileage || 0),
      fuel_type: form.fuel_type || null,
      transmission: form.transmission || null,
      body_type: form.body_type || null,
camera: form.camera.trim() || null,
automatic_climate_control: form.automatic_climate_control,
engine: form.engine.trim() || null,
      exterior_color: form.exterior_color.trim() || null,
      interior_color: form.interior_color.trim() || null,
      description: form.description.trim() || null,
    warranty_info: form.warranty_info.trim() || null,
delivery_info: form.delivery_info.trim() || null,
part_exchange_info: form.part_exchange_info.trim() || null,
      featured: form.featured,
      status: form.status,
      main_image: form.main_image,
      video_url: form.video_url,
      gallery_images: form.gallery_images,
    vehicle_history: form.vehicle_history,
    };

    try {
      if (vehicle) {
        await updateVehicle(vehicle.id, payload);
        toast.success("Vehicle updated");
      } else {
        await createVehicle(payload);
        toast.success("Vehicle created");
      }
      navigate({ to: "/admin/vehicles" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save vehicle");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="mt-10 space-y-10" onSubmit={onSubmit}>
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <h2 className="font-display text-xl font-semibold">Vehicle details</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Vehicle Code" required value={form.vehicle_code} onChange={(v) => set("vehicle_code", v)} placeholder="J1-001" />
          <Field label="Make" required value={form.make} onChange={(v) => set("make", v)} />
          <Field label="Model" required value={form.model} onChange={(v) => set("model", v)} />
          <Field label="Year" required type="number" value={form.year} onChange={(v) => set("year", v)} />
          <Field label="Price (£)" required type="number" value={form.price} onChange={(v) => set("price", v)} />
          <Field label="Mileage" required type="number" value={form.mileage} onChange={(v) => set("mileage", v)} />
          <Field label="Engine" value={form.engine} onChange={(v) => set("engine", v)} placeholder="3.0L" />
          <Picker label="Fuel type" value={form.fuel_type} options={FUEL_TYPES} onChange={(v) => set("fuel_type", v)} />
          <Picker
            label="Transmission"
            value={form.transmission}
            options={TRANSMISSIONS}
            onChange={(v) => set("transmission", v)}
          />
          <Picker label="Body type" value={form.body_type} options={BODY_TYPES} onChange={(v) => set("body_type", v)} />
          <Field label="Exterior colour" value={form.exterior_color} onChange={(v) => set("exterior_color", v)} />
          <Field label="Interior colour" value={form.interior_color} onChange={(v) => set("interior_color", v)} />
          
<Field
  label="Camera"
  value={form.camera}
  onChange={(v) => set("camera", v)}
  placeholder="e.g. Reversing Camera"
/>

<Picker
  label="Automatic Climate Control"
  value={
    form.automatic_climate_control === null
      ? "Not specified"
      : form.automatic_climate_control
        ? "Yes"
        : "No"
  }
  options={["Not specified", "Yes", "No"]}
  onChange={(v) =>
    set(
      "automatic_climate_control",
      v === "Not specified" ? null : v === "Yes"
    )
  }
/>
          <Picker
            label="Status"
            value={form.status}
            options={[...VEHICLE_STATUSES]}
            onChange={(v) => set("status", v as FormState["status"])}
          />
        </div>

        <div className="mt-6">
          <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
            Description
          </Label>
          <Textarea
            rows={5}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Specification highlights, service history, warranty…"
          />
        </div>
        
<div className="mt-8 rounded-xl border border-border p-5">
  <h3 className="font-display text-lg font-semibold">
    Vehicle History
  </h3>

  <p className="mt-2 text-sm text-muted-foreground">
    Add verified history details for this vehicle.
  </p>

  <div className="mt-5 space-y-3">
    {form.vehicle_history.map((item, index) => (
      <div key={index} className="flex items-center gap-3">
        <Input
          value={item}
          placeholder="e.g. MOT valid until..."
          onChange={(e) => {
            const updated = [...form.vehicle_history];
            updated[index] = e.target.value;
            set("vehicle_history", updated);
          }}
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            set(
              "vehicle_history",
              form.vehicle_history.filter((_, i) => i !== index)
            )
          }
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    ))}
  </div>

  <Button
    type="button"
    variant="outline"
    className="mt-4"
    onClick={() =>
      set("vehicle_history", [...form.vehicle_history, ""])
    }
  >
    <Plus className="h-4 w-4" />
    Add History Point
  </Button>
</div>

<div className="mt-8 rounded-xl border border-border p-5">
  <h3 className="font-display text-lg font-semibold">
    Vehicle Benefits & Terms
  </h3>

  <p className="mt-2 text-sm text-muted-foreground">
    Enter the confirmed terms for this specific vehicle.
    Leave a field blank if it does not apply.
  </p>

  <div className="mt-5 space-y-4">
    <div>
      <Label className="mb-2 block text-sm">
        Warranty
      </Label>
      <Textarea
        rows={2}
        value={form.warranty_info}
        onChange={(e) => set("warranty_info", e.target.value)}
        placeholder="e.g. 12-month warranty included"
      />
    </div>

    <div>
      <Label className="mb-2 block text-sm">
        Delivery
      </Label>
      <Textarea
        rows={2}
        value={form.delivery_info}
        onChange={(e) => set("delivery_info", e.target.value)}
        placeholder="e.g. Free nationwide delivery"
      />
    </div>

    <div>
      <Label className="mb-2 block text-sm">
        Part Exchange
      </Label>
      <Textarea
        rows={2}
        value={form.part_exchange_info}
        onChange={(e) => set("part_exchange_info", e.target.value)}
        placeholder="e.g. Part exchange welcome"
      />
    </div>
  </div>
</div>

        <div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3">
          <Switch checked={form.featured} onCheckedChange={(v) => set("featured", v)} id="featured" />
          <Label htmlFor="featured" className="cursor-pointer text-sm">
            Feature this vehicle on the homepage
          </Label>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <h2 className="font-display text-xl font-semibold">Imagery</h2>

        <div className="mt-6">
          <Label className="mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
            Main image
          </Label>
          <div className="flex flex-wrap items-center gap-4">
            {form.main_image && (
              <StorageImage
                path={form.main_image}
                alt="Main vehicle image"
                className="h-24 w-36 rounded-xl border border-border"
              />
            )}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm transition-colors hover:bg-muted">
              {uploading === "main" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {form.main_image ? "Replace image" : "Upload image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void onMainUpload(e.target.files?.[0])}
              />
            </label>
            {form.main_image && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={async () => {
                  const path = form.main_image!;
                  set("main_image", null);
                  await removeVehicleImage(path);
                }}
              >
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            )}
          </div>
        </div>

        <div className="mt-8">
          <Label className="mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
            Gallery images
          </Label>
          <div className="flex flex-wrap gap-3">
            {form.gallery_images.map((path) => (
              <div key={path} className="group relative">
                <StorageImage path={path} alt="Gallery image" className="h-20 w-28 rounded-lg border border-border" />
                <button
                  type="button"
                  onClick={() => void removeGalleryItem(path)}
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-background/90 text-destructive opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Remove gallery image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <label className="grid h-20 w-28 cursor-pointer place-items-center rounded-lg border border-dashed border-border text-muted-foreground transition-colors hover:bg-muted">
              {uploading === "gallery" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => void onGalleryUpload(e.target.files)}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <h2 className="font-display text-xl font-semibold">Vehicle Video</h2>
        <p className="mt-2 text-sm text-muted-foreground">Optional walkaround video. MP4 recommended, WebM or MOV accepted. Maximum 50 MB.</p>
        {form.video_url && (
          <video src={form.video_url} controls playsInline preload="metadata" className="mt-4 w-full max-w-xl rounded-xl bg-black" />
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm">
            {uploading === "video" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading === "video" ? "Uploading..." : form.video_url ? "Replace video" : "Upload video"}
            <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" disabled={saving || uploading !== null} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; void onVideoUpload(file); }} />
          </label>
          {form.video_url && <Button type="button" variant="outline" disabled={saving || uploading !== null} onClick={() => set("video_url", null)}><Trash2 className="h-4 w-4" /> Remove video</Button>}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" variant="accent" disabled={saving || uploading !== null}>
          {saving && <Loader2 className="animate-spin" />}
          {vehicle ? "Save changes" : "Create vehicle"}
        </Button>
        <Button type="button" size="lg" variant="outline" onClick={() => navigate({ to: "/admin/vehicles" })}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">{label}</Label>
      <Input
        type={type}
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function Picker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">{label}</Label>
      <Select {...(value ? { value } : {})} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
