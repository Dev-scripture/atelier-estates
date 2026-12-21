import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ArrowUpRight, X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { formatPrice, thumb } from '../lib/format.js';

function markerIcon(active) {
  return L.divIcon({
    className: `atelier-marker ${active ? 'is-active' : ''}`,
    html: '<span></span>',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function MapFocus({ properties, single }) {
  const map = useMap();
  useEffect(() => {
    if (!properties.length) return;
    if (single || properties.length === 1) {
      const property = properties[0];
      if (property.latitude && property.longitude) {
        map.setView([property.latitude, property.longitude], 13, { animate: false });
      }
      return;
    }
    const points = properties
      .filter((property) => property.latitude && property.longitude)
      .map((property) => [property.latitude, property.longitude]);
    if (!points.length) return;
    map.fitBounds(L.latLngBounds(points).pad(0.18), { maxZoom: 11, animate: false });
  }, [map, properties, single]);
  return null;
}

export default function MapView({ properties = [], single = false, height = '560px' }) {
  const [selectedId, setSelectedId] = useState(single ? properties[0]?.id : null);
  const selected = useMemo(
    () => properties.find((property) => property.id === selectedId) || null,
    [properties, selectedId],
  );

  const center = properties[0]?.latitude
    ? [properties[0].latitude, properties[0].longitude]
    : [30, 10];

  return (
    <div className={`map-shell ${single ? 'map-shell-single' : ''}`} style={{ '--map-height': height }}>
      <MapContainer
        center={center}
        zoom={single ? 13 : 2}
        scrollWheelZoom={false}
        className="atelier-map"
        aria-label="Map of property locations"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles"
        />
        <MapFocus properties={properties} single={single} />
        {properties.map((property) =>
          property.latitude && property.longitude ? (
            <Marker
              key={property.id}
              position={[property.latitude, property.longitude]}
              icon={markerIcon(selectedId === property.id)}
              eventHandlers={{
                click: () => setSelectedId(property.id),
              }}
            />
          ) : null,
        )}
      </MapContainer>

      {selected ? (
        <div className="map-preview">
          <Link to={`/properties/${selected.slug}`} className="map-preview-image">
            <img src={thumb(selected.images?.[0]?.url)} alt={selected.images?.[0]?.alt || selected.title} />
          </Link>
          <div className="map-preview-body">
            <p className="eyebrow">{selected.location}</p>
            <h3>{selected.title}</h3>
            <p className="map-preview-price">{formatPrice(selected.price, selected.listingType)}</p>
            <Link to={`/properties/${selected.slug}`} className="text-link">
              View property <ArrowUpRight size={13} strokeWidth={1.4} />
            </Link>
          </div>
          {!single ? (
            <button type="button" className="map-preview-close" onClick={() => setSelectedId(null)} aria-label="Close preview">
              <X size={14} />
            </button>
          ) : null}
        </div>
      ) : (
        <div className="map-hint">Select a marker to preview a property</div>
      )}
    </div>
  );
}
