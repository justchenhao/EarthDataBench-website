const labels = ['0.0', '0.2', '0.4', '0.6', '0.8', '1.0'];

export function ScoreDistribution({ counts }: { counts: number[] }) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  return (
    <div className="distribution-chart">
      <div className="distribution-plot" role="img" aria-label={`Score distribution across ${total} Base outcomes: ${counts.map((count, index) => `${labels[index]}: ${(count / total * 100).toFixed(1)} percent`).join(', ')}`}>
        {counts.map((count, index) => {
          const percent = count / total * 100;
          return (
            <div className="distribution-column" key={labels[index]}>
              <span className="distribution-value">{percent.toFixed(1)}</span>
              <div className="distribution-track">
                <div className={`distribution-bar distribution-bar-${index}`} style={{ height: `${Math.max(percent * 1.7, 1.5)}%` }} />
              </div>
              <span className="distribution-label">{labels[index]}</span>
            </div>
          );
        })}
      </div>
      <div className="chart-axis-label">Scientific quality score</div>
    </div>
  );
}
