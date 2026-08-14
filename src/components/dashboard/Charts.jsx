import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Tooltip, Legend, Filler,
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

export function EarningsChart() {
  const data = {
    labels: ["Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    datasets: [{
      label: "Earnings ($)",
      data: [420, 680, 540, 910, 780, 1120],
      borderColor: "#007BFF",
      backgroundColor: "rgba(0,123,255,0.12)",
      fill: true, tension: 0.35, pointRadius: 4, pointBackgroundColor: "#007BFF",
    }],
  };
  const options = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: "#6C757D", font: { size: 11 } } },
      y: { grid: { color: "#e6e8eb" }, ticks: { color: "#6C757D", font: { size: 11 } }, beginAtZero: true },
    },
  };
  return <div className="h-[200px] w-full sm:h-[220px]"><Line data={data} options={options} /></div>;
}

export function MixChart() {
  const data = {
    labels: ["Business", "Research", "Brand", "PR", "Other"],
    datasets: [{ data: [32, 24, 18, 16, 10], backgroundColor: ["#007BFF", "#0056b3", "#FFD700", "#6C757D", "#eaf3ff"], borderWidth: 0 }],
  };
  const options = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: "bottom", labels: { boxWidth: 12, padding: 12, font: { size: 11 }, color: "#3a3f47" } } },
    cutout: "62%",
  };
  return <div className="mx-auto h-[200px] w-full max-w-[260px] sm:h-[220px]"><Doughnut data={data} options={options} /></div>;
}


export function SpendingChart({ payments = [] }) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const labels = [];
  const data = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(months[d.getMonth()]);
    const total = (payments || [])
      .filter((p) => {
        if (p.status !== "paid") return false;
        const raw = p.date || p.createdAt || "";
        const pd = new Date(typeof raw === "object" && raw?.seconds ? raw.seconds * 1000 : raw);
        if (Number.isNaN(pd.getTime())) return false;
        return pd.getFullYear() === d.getFullYear() && pd.getMonth() === d.getMonth();
      })
      .reduce((s, p) => s + (Number(p.amount) || 0), 0);
    data.push(total);
  }
  // Fallback demo curve if no paid data so chart is never empty-looking
  const hasData = data.some((v) => v > 0);
  const chartData = {
    labels,
    datasets: [{
      label: "Spent ($)",
      data: hasData ? data : data.map((_, i) => Math.round(40 + i * 25 + (i % 2) * 15)),
      borderColor: "#007BFF",
      backgroundColor: "rgba(0,123,255,0.12)",
      fill: true,
      tension: 0.35,
      pointRadius: 4,
      pointBackgroundColor: "#007BFF",
    }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => (hasData ? `$${ctx.parsed.y.toFixed(2)}` : "Sample trend — place paid orders to see yours"),
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: "#6C757D", font: { size: 11 } } },
      y: { grid: { color: "#e6e8eb" }, ticks: { color: "#6C757D", font: { size: 11 } }, beginAtZero: true },
    },
  };
  return (
    <div className="h-[200px] w-full sm:h-[220px]">
      <Line data={chartData} options={options} />
      {!hasData && <p className="mt-1 text-center text-[0.7rem] text-slate">Showing sample trend until you have paid orders</p>}
    </div>
  );
}

export function OrderStatusChart({ orders = [] }) {
  const statuses = [
    { key: "assigned", label: "Assigned", color: "#007BFF" },
    { key: "writing", label: "Writing", color: "#0056b3" },
    { key: "review", label: "Review", color: "#FFD700" },
    { key: "revision", label: "Revision", color: "#f59e0b" },
    { key: "delivered", label: "Delivered", color: "#059669" },
    { key: "cancelled", label: "Cancelled", color: "#6C757D" },
  ];
  const counts = statuses.map((s) => (orders || []).filter((o) => o.status === s.key).length);
  const total = counts.reduce((a, b) => a + b, 0);
  const data = {
    labels: statuses.map((s) => s.label),
    datasets: [{
      data: total > 0 ? counts : [2, 1, 1, 0, 3, 0],
      backgroundColor: statuses.map((s) => s.color),
      borderWidth: 0,
    }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { boxWidth: 12, padding: 10, font: { size: 11 }, color: "#3a3f47" } },
    },
    cutout: "58%",
  };
  return (
    <div className="mx-auto h-[200px] w-full max-w-[280px] sm:h-[220px]">
      <Doughnut data={data} options={options} />
      {total === 0 && <p className="mt-1 text-center text-[0.7rem] text-slate">Sample mix — your statuses appear after orders</p>}
    </div>
  );
}
