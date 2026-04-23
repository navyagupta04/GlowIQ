export default function Toast({ msg, show }) {
  if (!show) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 28,
        left: "50%",
        transform: "translateX(-50%)",
        background: "#1E1A16",
        color: "#fff",
        padding: "10px 22px",
        borderRadius: 24,
        fontSize: 13,
        fontWeight: 500,
        zIndex: 9999,
        whiteSpace: "nowrap",
        animation: "toastIn .35s ease",
        boxShadow: "0 8px 32px rgba(0,0,0,.18)",
        letterSpacing: 0.3,
      }}
    >
      {msg}
    </div>
  );
}
