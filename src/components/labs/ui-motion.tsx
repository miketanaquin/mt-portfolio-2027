'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Lab, Reset } from './controls';

export default function UIMotion() {
  const [enabled, setEnabled] = useState(false);
  const [tab, setTab] = useState(0);
  const [expanded, setExpanded] = useState(false);
  return <Lab controls={<><p>Try the switch, move between tabs, and expand the details. Use the arrow keys when a tab has focus.</p>
    <Reset onClick={() => { setEnabled(false); setTab(0); setExpanded(false); }} /></>}>
    <div className="ui-demo">
      <button type="button" className="ui-switch" role="switch" aria-checked={enabled} onClick={() => setEnabled(!enabled)}>Notifications <i aria-hidden="true" /></button>
      <div className="ui-segments" data-tab={tab} role="tablist" aria-label="Motion examples">
        {['Overview', 'Details'].map((label, index) => <button type="button" role="tab" aria-selected={tab === index} tabIndex={tab === index ? 0 : -1} id={`motion-tab-${index}`}
          aria-controls={`motion-panel-${index}`} key={label} onClick={() => setTab(index)} onKeyDown={(event) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index;
            setTab(next);
            document.getElementById(`motion-tab-${next}`)?.focus();
          }}>{label}</button>)}
      </div>
      {[0, 1].map((index) => <div key={index} className="ui-disclosure" id={`motion-panel-${index}`} role="tabpanel" aria-labelledby={`motion-tab-${index}`} hidden={tab !== index}>
        {index === 0 ? <>
          <button type="button" aria-expanded={expanded} aria-controls="motion-disclosure" onClick={() => setExpanded(!expanded)}>Expand details <ChevronDown size={17} aria-hidden="true" /></button>
          <div id="motion-disclosure" className="ui-expand" data-open={expanded} aria-hidden={!expanded}><div><p>This panel animates its grid row as the content opens.</p></div></div>
        </> : <p>Keyboard focus follows the selected tab.</p>}
      </div>)}
    </div>
  </Lab>;
}
