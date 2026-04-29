import { OverlayView } from "@react-google-maps/api";

export default function CustomMarker({ position, children, onClick }) {
  return (
    <OverlayView
      position={position}
      mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
    >
      <div
        onClick={onClick}
        style={{
          transform: "translate(-50%, -50%)",
          cursor: "pointer",
        }}
      >
        {children}
      </div>
    </OverlayView>
  );
}