import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function CounterChart({ historyData }) {
  if (!historyData || historyData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center bg-slate-50 rounded-xl border border-slate-200 border-dashed">
        <p className="text-slate-500 text-sm">Aucune donnée d'historique disponible</p>
      </div>
    );
  }

  // Formatting dates for labels
  const labels = historyData.map(entry => {
    const date = new Date(entry.collectedAt);
    return `${date.getDate()}/${date.getMonth() + 1} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
  });

  const bwData = historyData.map(entry => entry.bwCount);
  const colorData = historyData.map(entry => entry.colorCount);

  const data = {
    labels,
    datasets: [
      {
        label: 'Pages N&B',
        data: bwData,
        borderColor: 'rgb(51, 65, 85)', // slate-700
        backgroundColor: 'rgba(51, 65, 85, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: 'rgb(51, 65, 85)',
        pointRadius: 3,
        pointHoverRadius: 5,
      },
      {
        label: 'Pages Couleur',
        data: colorData,
        borderColor: 'rgb(59, 130, 246)', // blue-500
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointRadius: 3,
        pointHoverRadius: 5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          boxWidth: 8,
          font: {
            family: "'Inter', sans-serif",
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)', // slate-900
        titleFont: { family: "'Inter', sans-serif", size: 13 },
        bodyFont: { family: "'Inter', sans-serif", size: 12 },
        padding: 10,
        cornerRadius: 8,
        displayColors: true,
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 11 },
          color: '#64748b' // slate-500
        }
      },
      y: {
        grid: {
          color: '#f1f5f9', // slate-100
          drawBorder: false,
        },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 11 },
          color: '#64748b' // slate-500
        }
      }
    }
  };

  return (
    <div className="h-80 w-full">
      <Line options={options} data={data} />
    </div>
  );
}
