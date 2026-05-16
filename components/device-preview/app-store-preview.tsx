interface Props { svgUrl: string; appName: string }

export function AppStorePreview({ svgUrl, appName }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div style={{
        width: 260, height: 440, borderRadius: 16, flexShrink: 0,
        background: '#f2f2f7',
        boxShadow: '0 0 0 1px rgba(0,0,0,0.1), 0 8px 32px rgba(0,0,0,0.15)',
        overflow: 'hidden', display:'flex', flexDirection:'column', boxSizing:'border-box',
      }}>
        {/* Header */}
        <div style={{ padding:'16px 18px 10px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
          <span style={{ fontSize:22, fontWeight:700, color:'#000', letterSpacing:-0.5 }}>Today</span>
          <div style={{ width:30, height:30, borderRadius:'50%', background:'#007aff', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <span style={{ color:'white', fontSize:13, fontWeight:700 }}>A</span>
          </div>
        </div>

        {/* Featured card */}
        <div style={{ margin:'0 14px 12px', borderRadius:18, overflow:'hidden', boxShadow:'0 2px 12px rgba(0,0,0,0.12)', flexShrink:0 }}>
          <div style={{ height:130, background:'linear-gradient(135deg,#2c2c2e 0%,#3a3a3c 100%)', display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
            <span style={{ position:'absolute', top:10, left:14, fontSize:9, color:'rgba(255,255,255,0.55)', fontWeight:600, textTransform:'uppercase', letterSpacing:1 }}>App of the Day</span>
            {/* White bg for icon visibility */}
            <div style={{ width:72, height:72, borderRadius:18, overflow:'hidden', boxShadow:'0 6px 20px rgba(0,0,0,0.4)', background:'#ffffff' }}>
              <img src={svgUrl} alt={appName} style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
            </div>
          </div>
          <div style={{ background:'#fff', padding:'11px 14px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <p style={{ fontSize:14, fontWeight:700, color:'#000', marginBottom:2 }}>{appName}</p>
              <p style={{ fontSize:11, color:'#888' }}>Developer Tools</p>
            </div>
            <div style={{ height:26, padding:'0 16px', borderRadius:13, background:'#007aff', display:'flex', alignItems:'center' }}>
              <span style={{ fontSize:12, color:'#fff', fontWeight:600 }}>GET</span>
            </div>
          </div>
        </div>

        {/* List rows */}
        {[{label:'Linea',emoji:'⚡',sub:'Productivity'},{label:'Arc',emoji:'🌐',sub:'Browser'},{label:'Linear',emoji:'◈',sub:'Project Mgmt'}].map((row,i) => (
          <div key={i} style={{ margin:'0 14px 10px', borderRadius:14, background:'#fff', padding:'10px 12px', display:'flex', alignItems:'center', gap:12, boxShadow:'0 1px 5px rgba(0,0,0,0.07)', flexShrink:0 }}>
            <div style={{ width:44, height:44, borderRadius:11, background:'#e5e5ea', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontSize:20 }}>{row.emoji}</span>
            </div>
            <div style={{ flex:1 }}>
              <p style={{ fontSize:13, fontWeight:600, color:'#000', marginBottom:1 }}>{row.label}</p>
              <p style={{ fontSize:10, color:'#888', marginBottom:2 }}>{row.sub}</p>
              <div style={{ display:'flex', gap:1 }}>
                {[1,2,3,4,5].map(s => <span key={s} style={{ fontSize:9, color:s<=4?'#ff9f0a':'#ccc' }}>★</span>)}
              </div>
            </div>
            <div style={{ height:24, padding:'0 12px', borderRadius:12, background:'rgba(0,122,255,0.1)', display:'flex', alignItems:'center' }}>
              <span style={{ fontSize:11, color:'#007aff', fontWeight:600 }}>GET</span>
            </div>
          </div>
        ))}
      </div>
      <span className="text-[11px] text-zinc-400 font-medium">App Store</span>
    </div>
  );
}
