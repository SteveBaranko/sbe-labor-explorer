const fmtMoney = (v) => (v == null ? '—' : `$${v.toFixed(2)}`);

function sourceLabelFor(source) {
  if (source === 'manufacturing_sector') return 'U.S. Manufacturing sector (NAICS 31-33)';
  if (source === 'cross_industry_national') return 'U.S. all industries (cross-industry)';
  return null;
}

export default function WageChart({ occupations }) {
  if (!occupations || occupations.length === 0) return null;

  const max = Math.max(
    1,
    ...occupations.map((o) => Math.max(o.regional_median_hourly || 0, o.us_h_median || 0))
  );

  const barPct = (v) => (v == null ? 0 : Math.max((v / max) * 100, 2));

  const sourcesUsed = new Set(occupations.map((o) => o.us_source).filter(Boolean));
  const single = occupations.length === 1;

  return (
    <div className="wage-chart">
      <h3 className="wage-chart-title">Median hourly wage, regional vs. U.S.</h3>
      {single && <p className="wage-chart-sub">{occupations[0].title}</p>}
      {!single && (
        <p className="wage-chart-sub">Comparing {occupations.length} occupations</p>
      )}

      <div className="chart-rows">
        {occupations.map((occ) => (
          <div className="chart-occ-row" key={occ.soc}>
            {!single && <p className="chart-occ-name">{occ.title}</p>}

            <div className="bar-pair">
              <div className="bar-block">
                <div className="bar-label-row">
                  <span className="bar-label">SB-E region</span>
                  <span className="bar-value mono">
                    {fmtMoney(occ.regional_median_hourly)}
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill bar-fill-gold"
                    style={{ width: `${barPct(occ.regional_median_hourly)}%` }}
                  />
                </div>
              </div>

              <div className="bar-block">
                <div className="bar-label-row">
                  <span className="bar-label">U.S.</span>
                  <span className="bar-value mono">{fmtMoney(occ.us_h_median)}</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill bar-fill-navy"
                    style={{ width: `${barPct(occ.us_h_median)}%` }}
                  />
                </div>
              </div>
            </div>

            {occ.us_h_median == null && (
              <p className="chart-note">
                No comparable U.S. wage figure is available — BLS suppressed the
                estimate due to small sample size.
              </p>
            )}
          </div>
        ))}
      </div>

      <p className="chart-source">
        Lightcast Q1 2026 (5-county region)
        {sourcesUsed.size === 1 &&
          ` · BLS OEWS May 2025 — ${sourceLabelFor([...sourcesUsed][0])}`}
        {sourcesUsed.size > 1 &&
          ' · BLS OEWS May 2025 — U.S. figures use manufacturing-sector wages where available, all-industry wages otherwise'}
      </p>
    </div>
  );
}
