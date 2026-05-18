interface Props { svgUrl: string; appName: string }

const NEUTRAL = ['#3a3a3c','#48484a','#636366','#48484a','#3a3a3c'];

export function DockPreview({ svgUrl, appName }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div style={{
        width: 320, height: 440, borderRadius: 10, flexShrink: 0,
        background: 'linear-gradient(160deg,#1a1a2e 0%,#16213e 55%,#0f2040 100%)',
        boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 8px 32px rgba(0,0,0,0.5)',
        overflow: 'hidden', display:'flex', flexDirection:'column', boxSizing:'border-box',
      }}>
        {/* Menubar */}
        <div style={{ height:26, background:'rgba(0,0,0,0.5)', backdropFilter:'blur(20px)', display:'flex', alignItems:'center', padding:'0 16px', gap:16, flexShrink:0 }}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="white"><circle cx="6.5" cy="6.5" r="5.5"/></svg>
          {['Finder','File','Edit','View','Go'].map((m,i) => (
            <span key={m} style={{ fontSize:10, color:'rgba(255,255,255,0.88)', fontWeight:i===0?600:400 }}>{m}</span>
          ))}
          <div style={{ flex:1 }} />
          <span style={{ fontSize:10, color:'rgba(255,255,255,0.5)' }}>9:41 AM</span>
        </div>

        {/* Desktop area */}
        <div style={{ flex:1, position:'relative', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-end', padding:'0 0 12px' }}>
          {/* Desktop icons (top right) */}
          <div style={{ position:'absolute', top:18, right:18, display:'flex', flexDirection:'column', gap:14 }}>
            {[0,1].map(i => (
              <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                <div style={{ width:42, height:42, borderRadius:10, background: i === 0 ? '#ffffff' : 'rgba(255,255,255,0.06)', overflow: i === 0 ? 'hidden' : 'visible' }}>
                  {i === 0
                    ? <img src={svgUrl} alt={appName} style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
                    : null}
                </div>
                <span style={{ fontSize:9, color:'rgba(255,255,255,0.65)', background:'rgba(0,40,80,0.55)', padding:'1px 5px', borderRadius:3, whiteSpace:'nowrap' }}>
                  {i === 0 ? appName.slice(0,9) : 'Untitled'}
                </span>
              </div>
            ))}
          </div>

          {/* Dock */}
          <div style={{
            display:'flex', alignItems:'flex-end', gap:6, padding:'8px 12px 6px',
            borderRadius:16,
            background:'rgba(255,255,255,0.15)',
            backdropFilter:'blur(24px)',
            boxShadow:'inset 0 1px 0 rgba(255,255,255,0.28), 0 2px 20px rgba(0,0,0,0.4)',
            border:'1px solid rgba(255,255,255,0.1)',
          }}>
            {NEUTRAL.map((c,i) => (
              <div key={i} style={{ width:36, height:36, borderRadius:9, background:c, boxShadow:'0 1px 4px rgba(0,0,0,0.3)' }} />
            ))}
            <div style={{ width:1, height:28, background:'rgba(255,255,255,0.22)', margin:'0 3px', alignSelf:'center' }} />
            {/* Real icon elevated — white bg */}
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:3, marginBottom:8 }}>
              <div style={{ width:46, height:46, borderRadius:12, overflow:'hidden', boxShadow:'0 6px 18px rgba(0,0,0,0.5)', background:'#ffffff' }}>
                <img src={svgUrl} alt={appName} style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
              </div>
              <div style={{ width:4, height:4, borderRadius:'50%', background:'rgba(255,255,255,0.7)' }} />
            </div>
            <div style={{ width:1, height:28, background:'rgba(255,255,255,0.22)', margin:'0 3px', alignSelf:'center' }} />
            {NEUTRAL.slice(0,2).map((c,i) => (
              <div key={i} style={{ width:36, height:36, borderRadius:9, background:c, boxShadow:'0 1px 4px rgba(0,0,0,0.3)' }} />
            ))}
          </div>
        </div>
      </div>
      <span className="text-[11px] text-zinc-400 font-medium">macOS Dock</span>
    </div>
  );
}
