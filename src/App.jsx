import { useMemo, useState } from 'react';
import './App.css';
import occupationsRaw from './data/occupations.json';
import OccupationSelector from './OccupationSelector';
import WageChart from './WageChart';
import ConcentrationStat from './ConcentrationStat';

function App() {
  const occupations = useMemo(
    () => occupationsRaw.filter((o) => o.regional_jobs != null),
    []
  );

  const [selectedSocs, setSelectedSocs] = useState(['51-4041']); // Machinists, default

  const toggleSoc = (soc) => {
    setSelectedSocs((prev) =>
      prev.includes(soc) ? prev.filter((s) => s !== soc) : [...prev, soc]
    );
  };

  const selectedOccs = useMemo(
    () =>
      selectedSocs
        .map((soc) => occupations.find((o) => o.soc === soc))
        .filter(Boolean)
        .sort((a, b) => (b.regional_jobs || 0) - (a.regional_jobs || 0)),
    [occupations, selectedSocs]
  );

  return (
    <div className="app">
      <header className="app-header">
        <span className="eyebrow">South Bend–Elkhart Regional Partnership</span>
        <h1>Labor Market Explorer</h1>
        <p className="app-sub">
          Compare regional wages and employment concentration against the U.S. for any
          occupation across the five-county SB-E region. Select several occupations to
          see them side by side on the same chart.
        </p>
      </header>

      <main className="app-main">
        <section className="panel panel-selector">
          <OccupationSelector
            occupations={occupations}
            selectedSocs={selectedSocs}
            onToggle={toggleSoc}
            onSetMany={setSelectedSocs}
          />
        </section>

        <section className="panel panel-results">
          {selectedOccs.length > 0 ? (
            <>
              <ConcentrationStat occupations={selectedOccs} />
              <WageChart occupations={selectedOccs} />
              {selectedOccs.length === 1 && (
                <dl className="detail-grid">
                  <div>
                    <dt>SOC code</dt>
                    <dd className="mono">{selectedOccs[0].soc}</dd>
                  </div>
                  <div>
                    <dt>Regional jobs (2025)</dt>
                    <dd className="mono">
                      {selectedOccs[0].regional_jobs?.toLocaleString() ?? '—'}
                    </dd>
                  </div>
                  <div>
                    <dt>Avg. annual openings</dt>
                    <dd className="mono">
                      {selectedOccs[0].avg_annual_openings != null
                        ? Math.round(selectedOccs[0].avg_annual_openings).toLocaleString()
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt>2020–2026 change</dt>
                    <dd className="mono">
                      {selectedOccs[0].pct_change_20_26 != null
                        ? `${(selectedOccs[0].pct_change_20_26 * 100).toFixed(1)}%`
                        : '—'}
                    </dd>
                  </div>
                </dl>
              )}
            </>
          ) : (
            <p className="empty-note">Select an occupation to see details.</p>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>
          Sources: Lightcast Q1 2026 (5-county region: St. Joseph, Elkhart, Marshall
          counties IN; Berrien, Cass counties MI) &middot; U.S. Bureau of Labor
          Statistics, Occupational Employment and Wage Statistics, May 2025.
        </p>
      </footer>
    </div>
  );
}

export default App;
