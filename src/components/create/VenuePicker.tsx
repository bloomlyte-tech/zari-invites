'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Search } from 'lucide-react';

export interface VenueSelection {
  venueName: string;
  address: string;
  placeId?: string;
  lat?: number;
  lng?: number;
  mapUrl?: string;
}

interface PlacePrediction {
  place_id: string;
  description: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
}

interface VenuePickerProps {
  venueName: string;
  address: string;
  mapUrl?: string;
  onChange: (next: VenueSelection) => void;
}

/**
 * Google Places Autocomplete venue picker with zero-error fallback to
 * manual venue/address + https:// Google Maps URL when API key is unset.
 */
export function VenuePicker({ venueName, address, mapUrl, onChange }: VenuePickerProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [query, setQuery] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const serviceReadyRef = useRef(false);

  useEffect(() => {
    if (!apiKey || typeof window === 'undefined') return;
    const w = window as unknown as { google?: { maps?: { places?: unknown } } };
    if (w.google?.maps?.places) {
      serviceReadyRef.current = true;
      return;
    }
    const existing = document.querySelector('script[data-zari-places]');
    if (existing) return;
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.zariPlaces = 'true';
    script.onload = () => {
      serviceReadyRef.current = true;
    };
    document.head.appendChild(script);
  }, [apiKey]);

  const handleSearch = (val: string) => {
    setQuery(val);
    if (!apiKey || !serviceReadyRef.current || val.trim().length < 3) {
      setPredictions([]);
      setShowDropdown(false);
      return;
    }
    try {
      const w = window as unknown as {
        google: {
          maps: {
            places: {
              AutocompleteService: new () => {
                getPlacePredictions: (
                  req: { input: string },
                  cb: (res: PlacePrediction[] | null) => void
                ) => void;
              };
            };
          };
        };
      };
      const svc = new w.google.maps.places.AutocompleteService();
      svc.getPlacePredictions({ input: val }, (res) => {
        setPredictions(res ?? []);
        setShowDropdown(Boolean(res && res.length > 0));
      });
    } catch {
      setPredictions([]);
    }
  };

  const selectPrediction = (pred: PlacePrediction) => {
    const main = pred.structured_formatting?.main_text ?? pred.description.split(',')[0];
    const generatedMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      pred.description
    )}&query_place_id=${encodeURIComponent(pred.place_id)}`;
    onChange({
      venueName: main.trim(),
      address: pred.description,
      placeId: pred.place_id,
      mapUrl: generatedMapUrl,
    });
    setQuery('');
    setPredictions([]);
    setShowDropdown(false);
  };

  return (
    <div className="flex flex-col gap-3">
      {apiKey && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search venue with Google Places..."
            className="min-h-[44px] w-full rounded-lg border ps-9 pe-3 text-sm focus:outline-none"
            style={{
              borderColor: 'var(--portal-border)',
              backgroundColor: 'var(--portal-surface)',
              color: 'var(--portal-ink)',
            }}
          />
          {showDropdown && predictions.length > 0 && (
            <ul
              className="absolute inset-x-0 top-[calc(100%+4px)] z-30 max-h-56 overflow-y-auto rounded-lg border shadow-xl"
              style={{
                borderColor: 'var(--portal-border)',
                backgroundColor: 'var(--portal-surface)',
              }}
            >
              {predictions.map((pred) => (
                <li key={pred.place_id}>
                  <button
                    type="button"
                    onClick={() => selectPrediction(pred)}
                    className="flex min-h-[44px] w-full items-center gap-2 px-3 py-2 text-start text-xs hover:bg-[#C8A24A]/15"
                    style={{ color: 'var(--portal-ink)' }}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--portal-accent)' }} />
                    <span className="truncate">{pred.description}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-start">
          <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
            Venue Name *
          </span>
          <input
            type="text"
            required
            maxLength={160}
            value={venueName}
            onChange={(e) => onChange({ venueName: e.target.value, address, mapUrl })}
            placeholder="e.g. Courtyard Pavilion"
            className="min-h-[44px] rounded-lg border px-3 text-sm focus:outline-none"
            style={{
              borderColor: 'var(--portal-border)',
              backgroundColor: 'var(--portal-surface)',
              color: 'var(--portal-ink)',
            }}
          />
        </label>

        <label className="flex flex-col gap-1 text-start">
          <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
            Google Maps URL (https:// optional)
          </span>
          <input
            type="url"
            value={mapUrl ?? ''}
            onChange={(e) =>
              onChange({
                venueName,
                address,
                mapUrl: e.target.value.trim() || undefined,
              })
            }
            placeholder="https://maps.google.com/..."
            className="min-h-[44px] rounded-lg border px-3 text-sm focus:outline-none"
            style={{
              borderColor: 'var(--portal-border)',
              backgroundColor: 'var(--portal-surface)',
              color: 'var(--portal-ink)',
            }}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-start">
        <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
          Full Address *
        </span>
        <input
          type="text"
          required
          maxLength={320}
          value={address}
          onChange={(e) => onChange({ venueName, address: e.target.value, mapUrl })}
          placeholder="Street, Area, City, Postal Code"
          className="min-h-[44px] rounded-lg border px-3 text-sm focus:outline-none"
          style={{
            borderColor: 'var(--portal-border)',
            backgroundColor: 'var(--portal-surface)',
            color: 'var(--portal-ink)',
          }}
        />
      </label>
    </div>
  );
}
