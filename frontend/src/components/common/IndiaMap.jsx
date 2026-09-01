import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Building2, ShieldAlert, CheckCircle2, ChevronRight, Phone } from 'lucide-react';

// Fix Leaflet marker icons in React safely
try {
  if (typeof L !== 'undefined' && L?.Icon?.Default?.prototype) {
    delete L.Icon.Default.prototype._getIconUrl;
  }
} catch (e) {}

const createCustomIcon = (riskCategory) => {
  let color = '#10b981'; // Green
  let iconEmoji = '🟢';
  if (riskCategory === 'High') {
    color = '#ef4444'; // Red
    iconEmoji = '🔴';
  } else if (riskCategory === 'Medium') {
    color = '#f59e0b'; // Amber
    iconEmoji = '🟡';
  }

  if (typeof L === 'undefined' || !L.divIcon) {
    return null;
  }

  return L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="
        background-color: ${color};
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        color: white;
        font-weight: bold;
      ">
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11]
  });
};

function ChangeMapView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function IndiaMap({ projects = [], onSelectProject }) {
  const [center, setCenter] = useState([22.5937, 78.9629]); // Central India
  const [zoom, setZoom] = useState(5);

  return (
    <div className="w-full h-80 rounded-2xl overflow-hidden shadow-inner border border-slate-200 relative z-0">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <ChangeMapView center={center} zoom={zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {projects.map((p) => {
          if (!p.latitude || !p.longitude) return null;
          const icon = createCustomIcon(p.risk_category);

          return (
            <Marker
              key={p.id}
              position={[p.latitude, p.longitude]}
              icon={icon}
            >
              <Popup className="custom-leaflet-popup">
                <div className="p-1 min-w-[200px] text-xs">
                  <div className="font-bold text-slate-900 text-sm leading-snug">{p.name}</div>
                  <div className="text-[11px] text-slate-500">{p.district}, {p.state} • {p.scheme}</div>
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                      p.risk_category === 'High' ? 'bg-rose-100 text-rose-700' :
                      p.risk_category === 'Medium' ? 'bg-amber-100 text-amber-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {p.risk_category} Risk ({p.compliance_score}%)
                    </span>

                    {onSelectProject && (
                      <button
                        onClick={() => onSelectProject(p.id)}
                        className="font-bold text-govnavy-800 hover:underline flex items-center gap-0.5 text-[11px]"
                      >
                        <span>Audit</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
