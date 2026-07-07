function weightedAvgConcentration(occupations) {
  let weightedSum = 0;
  let weightUsed = 0;
  for (const o of occupations) {
    const c = o.concentration;
    const w = o.regional_jobs || 0;
    if (c != null && w > 0) {
      weightedSum += c * w;
      weightUsed += w;
    }
  }
  return weightUsed > 0 ? weightedSum / weightUsed : null;
}

export default function ConcentrationStat({ occupations }) {
  if (!occupations || occupations.length === 0) return null;

  const multiple = occupations.length > 1;
  const c = multiple ? weightedAvgConcentration(occupations) : occupations[0].concentration;

  if (c == null) {
    return (
      <div className="stat-card stat-card-empty">
        <p className="stat-empty-note">
          Employment concentration isn't available for the selected occupation(s).
        </p>
      </div>
    );
  }

  const pctDiff = (c - 1) * 100;
  const isAbove = pctDiff > 0.05;
  const isBelow = pctDiff < -0.05;
  const isEven = !isAbove && !isBelow;
  const directionWord = isAbove ? 'more' : isBelow ? 'less' : 'about as';
  const directionClass = isAbove ? 'stat-up' : isBelow ? 'stat-down' : 'stat-flat';

  return (
    <div className="stat-card">
      <span className="eyebrow">Regional employment concentration</span>
      <div className={`stat-headline ${directionClass}`}>
        <span className="stat-number mono">{c.toFixed(2)}×</span>
        <span className="stat-context">the national average share of employment</span>
      </div>
      <p className="stat-detail">
        {multiple ? 'Combined, these occupations make' : 'Workers in this occupation make'}{' '}
        up{' '}
        <strong>
          {isEven ? 'about the same share' : `${Math.abs(pctDiff).toFixed(0)}% ${directionWord}`}
        </strong>{' '}
        of total regional employment than they do nationally
        {!isEven && (
          <> ({isAbove ? 'more concentrated' : 'less concentrated'} in the SB-E region)</>
        )}
        .
      </p>
      <p className="stat-footnote">
        A value of 1.00× means the occupation's share of regional jobs matches its
        share of jobs nationally.
        {multiple &&
          ' This figure is a regional-job-weighted average across the selected occupations.'}{' '}
        Source: Lightcast Q1 2026, 2026 Employment Concentration.
      </p>
    </div>
  );
}
