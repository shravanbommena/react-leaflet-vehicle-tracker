import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import './App.css'

import iconUrl from "leaflet/dist/images/marker-icon.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
const DefaultIcon = L.icon({ iconUrl, shadowUrl });
L.Marker.prototype.options.icon = DefaultIcon;

//handles map centering on route
function MapAutoFit({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      map.fitBounds(positions);
    }
  }, [positions, map]);
  return null;
}

export default function App() {
  const [routeData, setRouteData] = useState([]);
  const [vehicleIndex, setVehicleIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  //Fetch dummy route data
  useEffect(() => {
    fetch("/dummy-route.json")
      .then((res) => res.json())
      .then((data) => setRouteData(data))
      .catch((err) => console.error("Error loading route:", err));
  }, []);

  //Simulate movement
  useEffect(() => {
    if (!isPlaying || routeData.length === 0) return;
    if (vehicleIndex >= routeData.length - 1) return;

    const timer = setTimeout(() => {
      setVehicleIndex((i) => i + 1);
      setElapsed((e) => e + 5); // assuming 5s between points
    }, 1000); // speed control (1 sec per step)

    return () => clearTimeout(timer);
  }, [isPlaying, vehicleIndex, routeData]);

  if (routeData.length === 0) {
    return <p style={{ textAlign: "center", marginTop: "2rem" }}>Loading map...</p>;
  }

  //Get polyline + current vehicle position
  const positions = routeData.map((p) => [p.latitude, p.longitude]);
  const currentPos = positions[vehicleIndex];

  return (
    <div style={{ height: "100vh", width: "100%", position: "relative" }}>
      <MapContainer
        center={positions[0]}
        zoom={16}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
        />

        {/* Draw the polyline up to current point */}
        <Polyline
          positions={positions.slice(0, vehicleIndex + 1)}
          color="blue"
          weight={5}
        />

        {/* Vehicle marker */}
        <Marker position={currentPos}></Marker>

        {/* Fit map view to route initially */}
        <MapAutoFit positions={positions} />
      </MapContainer>

      {/* Controls */}
      <div
      className="overlay-controls"
        
      >
        <div style={{ marginBottom: "10px" }}>
          <button
            onClick={() => setIsPlaying((p) => !p)}
            style={{
              background: isPlaying ? "#dc2626" : "#16a34a",
              color: "white",
              border: "none",
              borderRadius: "6px",
              padding: "8px 16px",
              cursor: "pointer",
              fontSize: "1rem",
            }}
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setVehicleIndex(0);
              setElapsed(0);
            }}
            style={{
              background: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "6px",
              padding: "8px 16px",
              marginLeft: "10px",
              cursor: "pointer",
              fontSize: "1rem",
            }}
          >
            Reset
          </button>
        </div>

        {/* Metadata */}
        <div style={{ fontSize: "0.9rem" }}>
          <strong>Current Position:</strong>{" "}
          {currentPos[0].toFixed(6)}, {currentPos[1].toFixed(6)} <br />
          <strong>Elapsed Time:</strong> {elapsed}s
        </div>
      </div>
    </div>
  );
}
