const statusClassNames = {
  approved: "status-approved",
  selesai: "status-approved",
  diproses: "status-pending",
  pending: "status-pending",
  "menunggu validasi": "status-pending",
  rejected: "status-rejected",
  ditolak: "status-rejected",
};

export default function StatusBadge({ status }) {
  const label = String(status || "Unknown");
  const className = statusClassNames[label.toLowerCase()] || "status-neutral";

  return <span className={`status-badge ${className}`}>{label}</span>;
}
