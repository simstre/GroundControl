"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { createField, updateField, deleteField } from "@/lib/actions/field-actions";
import { Trash2 } from "lucide-react";

const fieldTypes = [
  { value: "soccer_turf", label: "Soccer Turf" },
  { value: "grass", label: "Grass" },
  { value: "gravel", label: "Gravel" },
  { value: "school_gym", label: "School Gym" },
  { value: "box", label: "Box" },
];

const fieldSizes = [
  { value: "full", label: "Full" },
  { value: "three_quarter", label: "Three Quarter" },
  { value: "half", label: "Half" },
];

interface FieldFormProps {
  field?: {
    id: string;
    name: string;
    location: string;
    city: string;
    fieldType: string;
    fieldSize: string;
    floorType: string;
    covered: boolean;
    lighted: boolean;
    amenities: string;
    imageUrl: string;
    notes: string;
  };
}

export function FieldForm({ field }: FieldFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(field?.name || "");
  const [location, setLocation] = useState(field?.location || "");
  const [city, setCity] = useState(field?.city || "");
  const [fieldType, setFieldType] = useState(field?.fieldType || "grass");
  const [fieldSize, setFieldSize] = useState(field?.fieldSize || "full");
  const [floorType, setFloorType] = useState(field?.floorType || "");
  const [covered, setCovered] = useState(field?.covered || false);
  const [lighted, setLighted] = useState(field?.lighted || false);
  const [notes, setNotes] = useState(field?.notes || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = {
        name,
        location,
        city,
        fieldType: fieldType as "soccer_turf" | "grass" | "gravel" | "school_gym" | "box",
        fieldSize: fieldSize as "full" | "three_quarter" | "half",
        floorType,
        covered,
        lighted,
        amenities: "[]",
        imageUrl: "",
        notes,
      };

      if (field) {
        await updateField(field.id, data);
      } else {
        await createField(data);
      }
    } catch (err: any) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;
      setError(err.message || "Failed to save field");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Field Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Field Name *</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fieldType">Field Type</Label>
              <select
                id="fieldType"
                value={fieldType}
                onChange={(e) => setFieldType(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {fieldTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fieldSize">Field Size</Label>
              <select
                id="fieldSize"
                value={fieldSize}
                onChange={(e) => setFieldSize(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {fieldSizes.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
          {fieldType === "school_gym" && (
            <div className="space-y-2">
              <Label htmlFor="floorType">Floor Type</Label>
              <Input id="floorType" value={floorType} onChange={(e) => setFloorType(e.target.value)} placeholder="e.g. Hardwood, Rubber" />
            </div>
          )}
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <Checkbox id="covered" checked={covered} onCheckedChange={(v) => setCovered(v === true)} />
              <Label htmlFor="covered">Covered</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="lighted" checked={lighted} onCheckedChange={(v) => setLighted(v === true)} />
              <Label htmlFor="lighted">Lighted</Label>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : field ? "Update Field" : "Create Field"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        {field && (
          <Button
            type="button"
            variant="destructive"
            className="ml-auto"
            onClick={async () => {
              if (confirm("Delete this field? This cannot be undone.")) {
                await deleteField(field.id);
              }
            }}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        )}
      </div>
    </form>
  );
}
