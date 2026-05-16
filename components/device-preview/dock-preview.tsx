interface Props { svgUrl: string; appName: string }

const SHELL_H = 340;
const NEUTRAL = ['#3a3a3c','#48484a','#636366','#48484a','#3a3a3c'];

export function DockPreview({ svgUrl, appName }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div style={{
        width: 300, height: SHELL_H, borderRadius: 10, flexShrink: 0,
        background: 'linear-gradient(160deg,#1a1a2e 0%,#16213e 50%,#1a1a2e 100%)',
        boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 8px 32px rgba(0,0,0,0.5)',
        overflow: 'hidden', display:'flex', flexDirection:'column', boxSizing:'border-box',
      }}>
        {/* Menubar */}
        <div style={{ height:24, background:'rgba(0,0,0,0.45)', backdropFilter:'blur(20px)', display:'flex', alignItems:'center', padding:'0 14px', gap:14, flexShrink:0 }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="white"><circle cx="6" cy="6" r="5"/></svg>
          {['Finder','File','Edit','View','Go'].map((m,i) => <span key={m} style={{ fontSize:9, color:'rgba(255,255,255,0.85)', fontWeight:i===0?600:400 }}>{m}</span>)}
          <div style={{ flex:1 }} />
          <span style={{ fontSize:9, color:'rgba(255,255,255,0.55)' }}>9:41 AM</span>
        </div>
        {/* Desktop */}
        <div style={{ flex:1, position:'relative', display:'flex', alignItems:'flex-end', justifyContent:'center' }}>
          {/* Desktop icon */}
          <div style={{ position:'absolute', top:20, right:18, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
            <div style={{ width:36, height:36, borderRadius:9, overflow:'hidden', background:'rgba(255,255,255,0.06)' }}>
              <img src={svgUrl} alt="" style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
            </div>
            <span style={{ fontSize:8, color:'rgba(255,255,255,0.7)', background:'rgba(0,50,100,0.5)', padding:'1px 4px', borderRadius:3 }}>{appName.slice(0,8)}</span>
          </div>
          {/* Dock */}
          <div style={{ marginBottom:8, display:'flex', alignItems:'flex-end', gap:5, padding:'7px 10px 5px', borderRadius:14, background:'rgba(255,255,255,0.14)', backdropFilter:'blur(20px)', boxShadow:'inset 0 1px 0 rgba(255,255,255,0.22), 0 2px 16px rgba(0,0,0,0.35)', border:'1px solid rgba(255,255,255,0.1)' }}>
            {NEUTRAL.map((c,i) => (
              <div key={i} style={{ width:32, height:32, borderRadius:8, background:c }} />
            ))}
            <div style={{ width:1, height:24, background:'rgba(255,255,255,0.2)', margin:'0 2px', alignSelf:'center' }} />
            {/* Real icon — elevated */}
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2, marginBottom:6 }}>
              <div style={{ width:40, height:40, borderRadius:10, overflow:'hidden', boxShadow:'0 4px 14px rgba(0,0,0,0.5)', background:'#111' }}>
                <img src={svgUrl} alt={appName} style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
              </div>
              <div style={{ width:3, height:3, borderRadius:'50%', background:'rgba(255,255,255,0.6)' }} />
            </div>
            <div style={{ width:1, height:24, background:'rgba(255,255,255,0.2)', margin:'0 2px', alignSelf:'center' }} />
            {NEUTRAL.slice(0,2).map((c,i) => (
              <div key={i} style={{ width:32, height:32, borderRadius:8, background:c }} />
            ))}
          </div>
        </div>
      </div>
      <span className="text-[11px] text-zinc-400 font-medium">macOS Dock</span>
    </div>
  );
}
