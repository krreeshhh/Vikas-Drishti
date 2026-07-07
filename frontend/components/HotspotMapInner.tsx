'use client';

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { PipelineResult } from '../lib/api';
import { useLanguage } from './LanguageContext';
import Link from 'next/link';

// Coordinate lookup for TN locations
const COORDINATES: Record<string, [number, number]> = {
  kinathukadavu: [10.8220, 77.0205],
  valparai: [10.3734, 76.9558],
  sulur: [11.0264, 77.1232],
  pollachi: [10.6588, 77.0094],
  annur: [11.2335, 77.1009],
  thondamuthur: [10.9930, 76.8285],
  mettur: [11.7862, 77.8010],
  melur: [10.0463, 78.3374],
  palayamkottai: [8.7186, 77.7479],
  lalgudi: [10.8690, 78.8286],
  thanjavur: [10.7870, 79.1378],
  vellore: [12.9165, 79.1325],
  erode: [11.3410, 77.7172],
};

const DEFAULT_CENTER: [number, number] = [10.85, 77.20]; // Coimbatore region center

interface InnerProps {
  requests: PipelineResult[];
  topThreeIds: string[];
}

// Recenter component to move map when filter changes
function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function HotspotMapInner({ requests, topThreeIds }: InnerProps) {
  const { t } = useLanguage();

  // Determine average center of eligible requests
  let center: [number, number] = DEFAULT_CENTER;
  const pins = requests.map((r) => {
    const locKey = r.location.trim().toLowerCase();
    const coords = COORDINATES[locKey] || COORDINATES['coimbatore'] || DEFAULT_CENTER;
    return { ...r, coords };
  });

  if (pins.length > 0) {
    const avgLat = pins.reduce((sum, p) => sum + p.coords[0], 0) / pins.length;
    const avgLng = pins.reduce((sum, p) => sum + p.coords[1], 0) / pins.length;
    center = [avgLat, avgLng];
  }

  // Helper to create Leaflet DivIcon
  const createDivIcon = (req: PipelineResult) => {
    const isEligible = req.rules_verdict.is_eligible;
    const isTopThree = topThreeIds.includes(req.id);
    const score = req.ranking_info.score;
    
    // Choose status colors
    let pinColor = 'bg-status-green';
    if (!isEligible) pinColor = 'bg-status-red';
    else if (req.scheme_matches.length > 0) pinColor = 'bg-status-amber';

    const glowClass = isTopThree ? 'map-glow-pin border-2 border-white' : 'border border-white/50';
    
    return L.divIcon({
      html: `
        <div class="relative flex items-center justify-center w-8 h-8 rounded-full ${pinColor} ${glowClass} shadow-md text-white font-bold text-xs select-none" style="cursor: pointer;">
          ${score > 0 ? Math.round(score) : '✕'}
        </div>
      `,
      className: 'custom-leaflet-pin',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16]
    });
  };

  return (
    <div className="h-full min-h-[560px] w-full relative">
      <MapContainer
        center={center}
        zoom={9.5}
        scrollWheelZoom={false}
        className="h-full w-full rounded-b-2xl border-0 z-0 absolute inset-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={center} />
        
        {pins.map((p) => (
          <Marker 
            key={p.id} 
            position={p.coords} 
            icon={createDivIcon(p)}
          >
            <Popup className="custom-leaflet-popup">
              <div className="p-1 max-w-[240px] font-sans">
                <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-border">
                  <span className="font-bold text-sm text-text-primary">{p.id}</span>
                  <span className="text-[10px] text-text-secondary font-semibold">{p.location}</span>
                </div>
                
                <h4 className="font-heading font-semibold text-xs text-text-primary mb-1 leading-snug">
                  {p.extraction.summary_en}
                </h4>
                
                <p className="text-[10px] text-text-secondary italic mb-2 font-tamil leading-tight" lang="ta">
                  {p.extraction.summary_ta}
                </p>
                
                <div className="flex items-center justify-between text-[10px] mt-2">
                  <span className="font-semibold text-text-primary">Est: ₹{p.extraction.cost_estimate}L</span>
                  <Link 
                    href={`/request/${p.id}`}
                    className="text-primary hover:underline font-bold"
                  >
                    {t('list.trace')} &rarr;
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
