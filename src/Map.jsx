import { useRef, useState, useCallback } from "react";
import {
  GoogleMap,
  useLoadScript,
  Marker,
  InfoWindow,
} from "@react-google-maps/api";
import CustomMarker from "./CustomMarker";

const center = { lat: 39.5, lng: -98.35 };

const stateMap = {
  texas: "TX",
  florida: "FL",
  california: "CA",
  washington: "WA",
  pennsylvania: "PA",
  ohio: "OH",
  indiana: "IN",
  tennessee: "TN",
  "puerto rico": "PR",
};

const getStateCode = (state) =>
  stateMap[state?.toLowerCase()] || state?.slice(0, 2).toUpperCase();

const formatCount = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : n);

export default function Map() {
  const [data, setData] = useState([]);
  const [type, setType] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  const mapRef = useRef();
  const cache = useRef({});
  const BASE_URL = import.meta.env.VITE_API_BASE_URL;

  console.log(`BASE_URL:`, BASE_URL);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  const fetchData = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    const bounds = map.getBounds();
    if (!bounds) return;

    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();
    const zoom = map.getZoom();

    const key = `${ne.lat().toFixed(2)}-${sw.lat().toFixed(2)}-${zoom}`;

    if (cache.current[key]) {
      setData(cache.current[key].data);
      setType(cache.current[key].type);
      return;
    }
    setLoading(true);

    fetch(
      `${BASE_URL}/stores?neLat=${ne.lat()}&neLng=${ne.lng()}&swLat=${sw.lat()}&swLng=${sw.lng()}&zoom=${zoom}`,
    )
      .then((res) => res.json())
      .then((res) => {
        cache.current[key] = res;
        setData(res.data);
        setType(res.type);
      })
      .catch((e) => {
        console.log(`Map data loading error:`, e.message);
        alert(e.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const onLoad = (map) => {
    mapRef.current = map;
    setTimeout(() => {
      fetchData();
    }, 500);
  };

  const onIdle = () => {
    fetchData();
  };

  if (!isLoaded) return <div>Loading...</div>;

  return (
    <div>
      {loading && (
        <div
          style={{
            position: "absolute",
            top: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            padding: "8px 16px",
            borderRadius: "20px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            fontSize: "13px",
            zIndex: 1000,
          }}
        >
          Loading stores...
        </div>
      )}
      <GoogleMap
        center={center}
        zoom={4}
        mapContainerStyle={{ width: "100%", height: "100vh" }}
        onLoad={onLoad}
        onIdle={onIdle}
      >
        {type === "state" &&
          data.map((s, i) => (
            <CustomMarker
              key={i}
              position={{ lat: s.lat, lng: s.lng }}
              onClick={() => {
                mapRef.current.panTo({ lat: s.lat, lng: s.lng });
                mapRef.current.setZoom(7);
              }}
            >
              <div
                style={{
                  width: "55px",
                  height: "55px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #1E88E5, #1565C0)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                  border: "2px solid #fff",
                  gap: "2px",
                }}
              >
                <div style={{ fontSize: "14px", fontWeight: "700" }}>
                  {getStateCode(s.state)}
                </div>
                <div style={{ fontSize: "12px", opacity: 0.9 }}>
                  {formatCount(s.count)}
                </div>
              </div>
            </CustomMarker>
          ))}

        {type === "cluster" &&
          data.map((c, i) => (
            <Marker
              key={i}
              position={{ lat: c.lat, lng: c.lng }}
              label={{
                text: formatCount(c.label),
                color: "#fff",
                fontSize: "12px",
                fontWeight: "bold",
              }}
              icon={{
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 25,
                fillColor: "#43A047",
                fillOpacity: 0.9,
                strokeColor: "#fff",
                strokeWeight: 2,
              }}
              onClick={(e) => {
                mapRef.current.panTo(e.latLng);
                mapRef.current.setZoom(mapRef.current.getZoom() + 3);
              }}
            />
          ))}

        {type === "store" &&
          data.map((s, i) => (
            <Marker
              key={i}
              position={{ lat: s.lat, lng: s.lng }}
              icon={{
                url: "/logos/myStoreLogo.png",
                scaledSize: new window.google.maps.Size(55, 55),
              }}
              label={{
                text: s.brand,
                color: "#333",
                fontSize: "12px",
                fontWeight: "bold",
              }}
              onClick={() => setSelected(s)}
            />
          ))}

        {selected && (
          <InfoWindow
            position={{ lat: selected.lat, lng: selected.lng }}
            onCloseClick={() => setSelected(null)}
            options={{
              pixelOffset: new window.google.maps.Size(0, -50),
            }}
          >
            <div style={{ position: "relative", width: "220px" }}>
              {/* CARD */}
              <div
                style={{
                  fontFamily: "Inter, Arial, sans-serif",
                  borderRadius: "12px",
                  overflow: "hidden",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.15)",
                  background: "#fff",
                }}
              >
                {/* Top */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px",
                    borderBottom: "1px solid #eee",
                  }}
                >
                  <img
                    src="/logos/myStoreLogo.png"
                    alt="store"
                    style={{ width: 40, height: 40, borderRadius: "8px" }}
                  />
                  <div>
                    <div style={{ fontWeight: "600", fontSize: "14px" }}>
                      {selected.brand}
                    </div>
                    <div style={{ fontSize: "12px", color: "#666" }}>
                      {selected.city}, {selected.state}
                    </div>
                  </div>
                </div>

                {/* Bottom */}
                <div style={{ padding: "10px" }}>
                  <span
                    style={{
                      fontSize: "11px",
                      padding: "4px 8px",
                      borderRadius: "20px",
                      background:
                        selected.status === "Active" ? "#e6f4ea" : "#fdecea",
                      color:
                        selected.status === "Active" ? "#1e7d34" : "#c62828",
                      fontWeight: "500",
                    }}
                  >
                    {selected.status}
                  </span>
                </div>
              </div>

              {/* Arrow Pointer */}
              <div
                style={{
                  position: "absolute",
                  bottom: "-8px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 0,
                  height: 0,
                  borderLeft: "8px solid transparent",
                  borderRight: "8px solid transparent",
                  borderTop: "8px solid white",
                  filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.1))",
                }}
              />
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}
