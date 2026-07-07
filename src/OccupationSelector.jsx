import { useMemo, useState } from 'react';
import majorGroups from './data/majorGroups.json';

const MAX_SELECTED = 8;

export default function OccupationSelector({ occupations, selectedSocs, onToggle, onSetMany }) {
  const [combineMode, setCombineMode] = useState(false);
  const [activeGroup, setActiveGroup] = useState('51'); // default to Production
  const [search, setSearch] = useState('');

  const availableGroups = useMemo(() => {
    const counts = {};
    for (const o of occupations) {
      counts[o.major_group] = (counts[o.major_group] || 0) + 1;
    }
    return Object.keys(majorGroups)
      .filter((code) => counts[code])
      .map((code) => ({ code, title: majorGroups[code], count: counts[code] }))
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [occupations]);

  const groupOccupations = useMemo(() => {
    return occupations
      .filter((o) => o.major_group === activeGroup)
      .sort((a, b) => (b.regional_jobs || 0) - (a.regional_jobs || 0));
  }, [occupations, activeGroup]);

  const filtered = useMemo(() => {
    if (!search.trim()) return groupOccupations;
    const q = search.toLowerCase();
    return groupOccupations.filter((o) => o.title.toLowerCase().includes(q));
  }, [groupOccupations, search]);

  const handleCombineModeChange = (checked) => {
    setCombineMode(checked);
    if (!checked && selectedSocs.length > 1) {
      // dropping back to single-select: keep just the first selection
      onSetMany(selectedSocs.slice(0, 1));
    }
  };

  const handleRowClick = (soc) => {
    if (combineMode) {
      onToggle(soc);
    } else {
      onSetMany([soc]);
    }
  };

  return (
    <div className="selector">
      <div className="selector-row">
        <label className="selector-label" htmlFor="major-group-select">
          <span className="eyebrow">Step 1</span>
          Occupation category
        </label>
        <select
          id="major-group-select"
          value={activeGroup}
          onChange={(e) => setActiveGroup(e.target.value)}
          className="major-select"
        >
          {availableGroups.map((g) => (
            <option key={g.code} value={g.code}>
              {g.code} — {g.title} ({g.count})
            </option>
          ))}
        </select>
      </div>

      <div className="selector-row">
        <label className="selector-label" htmlFor="occ-search">
          <span className="eyebrow">Step 2</span>
          {combineMode ? 'Choose occupations to combine' : 'Choose an occupation'}
        </label>
        <input
          id="occ-search"
          type="text"
          placeholder="Filter within category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="occ-search"
        />
        <label className="combine-toggle">
          <input
            type="checkbox"
            checked={combineMode}
            onChange={(e) => handleCombineModeChange(e.target.checked)}
          />
          Combine multiple occupations into one weighted average
        </label>
        {combineMode && (
          <span className="selection-count mono">
            {selectedSocs.length}/{MAX_SELECTED} selected
          </span>
        )}
      </div>

      <div
        className="occ-checklist"
        role="listbox"
        aria-label="Occupations"
        aria-multiselectable={combineMode}
      >
        {filtered.length === 0 && (
          <p className="empty-note">No occupations match "{search}" in this category.</p>
        )}
        {filtered.map((o) => {
          const checked = selectedSocs.includes(o.soc);
          const disabled = combineMode && !checked && selectedSocs.length >= MAX_SELECTED;
          return (
            <button
              key={o.soc}
              type="button"
              role="option"
              aria-selected={checked}
              disabled={disabled}
              className={`occ-row ${checked ? 'occ-row-active' : ''} ${disabled ? 'occ-row-disabled' : ''}`}
              onClick={() => !disabled && handleRowClick(o.soc)}
            >
              {combineMode && (
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  readOnly
                  tabIndex={-1}
                />
              )}
              <span className="occ-title">{o.title}</span>
              <span className="occ-meta mono">
                {o.regional_jobs != null ? o.regional_jobs.toLocaleString() : '—'} regional jobs
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
