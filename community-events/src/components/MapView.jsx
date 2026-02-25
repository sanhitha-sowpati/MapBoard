import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";
import locationPinIcon from "../assets/location-pin.png";

// Event pin icon using location-pin.png from assets
const eventPinIcon = new L.Icon({
  iconUrl: locationPinIcon,
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -40]
});

// Category-specific pins (using the same location-pin.png but with different colors via CSS filters)
const icons = {
  Study: new L.Icon({ 
    iconUrl: locationPinIcon, 
    iconSize: [30, 40], 
    iconAnchor: [15, 40],
    className: 'study-pin'
  }),
  Sale: new L.Icon({ 
    iconUrl: locationPinIcon, 
    iconSize: [30, 40], 
    iconAnchor: [15, 40],
    className: 'sale-pin'
  }),
  Club: new L.Icon({ 
    iconUrl: locationPinIcon, 
    iconSize: [30, 40], 
    iconAnchor: [15, 40],
    className: 'club-pin'
  }),
  Meetup: new L.Icon({ 
    iconUrl: locationPinIcon, 
    iconSize: [30, 40], 
    iconAnchor: [15, 40],
    className: 'meetup-pin'
  }),
};

// Search location marker icon
const searchIcon = new L.Icon({
  iconUrl: "data:image/svg+xml;base64," + btoa(`
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 12.5 12.5 28.5 12.5 28.5s12.5-16 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="#ff4444"/>
      <circle cx="12.5" cy="12.5" r="8" fill="white"/>
      <circle cx="12.5" cy="12.5" r="4" fill="#ff4444"/>
    </svg>
  `),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [0, -41]
});

// Temporary pin icon (using location-pin.png with pulsing effect)
const tempPinIcon = new L.Icon({
  iconUrl: locationPinIcon,
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -40],
  className: 'temp-pin'
});

// Component to handle map view changes with smooth animation
function MapController({ center, zoom }) {
  const map = useMap();

  useEffect(() => {
    if (map && center && zoom) {
      // Smooth fly to the new location with animation
      map.flyTo(center, zoom, {
        animate: true,
        duration: 1.5, // Animation duration in seconds
        easeLinearity: 0.1
      });
    }
  }, [map, center, zoom]);

  return null;
}

// Component to handle map clicks
function MapClickHandler({ isAddingPin, onMapClick }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const handleClick = (e) => {
      console.log('Map clicked!', e.latlng, 'isAddingPin:', isAddingPin);
      if (isAddingPin && onMapClick) {
        const { lat, lng } = e.latlng;
        console.log('Calling onMapClick with:', lat, lng);
        onMapClick(lat, lng);
      }
    };

    map.on('click', handleClick);

    return () => {
      map.off('click', handleClick);
    };
  }, [map, isAddingPin, onMapClick]);

  return null;
}

export default function MapView({ events, center = [17.385, 78.486], zoom = 14, searchLocation = null, isAddingPin = false, onMapClick = null }) {
  return (
    <MapContainer 
      center={center} 
      zoom={zoom} 
      style={{ height: '600px', width: '100%' }} 
      className={`rounded-lg ${isAddingPin ? 'cursor-crosshair' : ''}`}
    >
      <MapController center={center} zoom={zoom} />
      <MapClickHandler isAddingPin={isAddingPin} onMapClick={onMapClick} />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      
      {/* Search location marker */}
      {searchLocation && (
        <Marker position={searchLocation} icon={searchIcon}>
          <Popup>
            <strong>📍 Searched Location</strong>
            <br />
            You searched for this location
          </Popup>
        </Marker>
      )}
      
      {/* Event markers */}
      {events.map((ev) => (
        <Marker
          key={ev.id}
          position={[ev.location.lat, ev.location.lng]}
          icon={ev.isTemporary ? tempPinIcon : (icons[ev.category] || icons.Study)}
        >
          <Popup>
            <strong>{ev.title}</strong>
            <br />
            {ev.date} {ev.time}
            <br />
            {ev.description || ""}
            {ev.isTemporary && (
              <div className="mt-2 text-xs text-orange-600 font-medium">
                ⚠️ Temporary - Fill form to save
              </div>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
