interface Props { svgUrl: string; appName: string }

export function BrowserTabPreview({ svgUrl, appName }: Props) {
  const url = `${appName.toLowerCase().replace(/\s+/g,'')}.com`;
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div style={{
        width: 320, height: 440, borderRadius: 10, flexShrink: 0,
        background: '#e8e8e8',
        boxShadow: '0 0 0 1px rgba(0,0,0,0.15), 0 8px 32px rgba(0,0,0,0.25)',
        overflow: 'hidden', display:'flex', flexDirection:'column', boxSizing:'border-box',
      }}>
        {/* Title bar */}
        <div style={{ height:36, background:'linear-gradient(180deg,#e4e4e4 0%,#d6d6d6 100%)', display:'flex', alignItems:'center', padding:'0 14px', gap:8, borderBottom:'1px solid #c2c2c2', flexShrink:0 }}>
          <div style={{ display:'flex', gap:6 }}>
            <div style={{ width:12, height:12, borderRadius:'50%', background:'#ff5f57' }} />
            <div style={{ width:12, height:12, borderRadius:'50%', background:'#febc2e' }} />
            <div style={{ width:12, height:12, borderRadius:'50%', background:'#28c840' }} />
          </div>
        </div>
        {/* Tab strip */}
        <div style={{ height:32, background:'#d2d2d2', display:'flex', alignItems:'flex-end', padding:'0 70px 0 10px', flexShrink:0 }}>
          <div style={{ height:25, width:100, borderRadius:'6px 6px 0 0', background:'#c5c5c5', display:'flex', alignItems:'center', padding:'0 8px', gap:5, marginRight:3 }}>
            <div style={{ width:11, height:11, borderRadius:3, background:'#aaa', flexShrink:0 }} />
            <span style={{ fontSize:9, color:'#666', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>New Tab</span>
          </div>
          <div style={{ height:30, flex:'0 0 160px', borderRadius:'6px 6px 0 0', background:'#f2f2f2', display:'flex', alignItems:'center', padding:'0 10px', gap:6 }}>
            <img src={svgUrl} alt="" style={{ width:13, height:13, objectFit:'contain', flexShrink:0 }} draggable={false} />
            <span style={{ fontSize:10, color:'#333', fontWeight:500, flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{appName}</span>
            <span style={{ fontSize:11, color:'#bbb' }}>×</span>
          </div>
        </div>
        {/* Address bar */}
        <div style={{ height:38, background:'#f0f0f0', display:'flex', alignItems:'center', padding:'0 12px', gap:10, borderBottom:'1px solid #ddd', flexShrink:0 }}>
          {['←','→','↻'].map((a,i) => (
            <div key={i} style={{ width:22, height:22, borderRadius:11, background:'rgba(0,0,0,0.07)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, color:'#666' }}>{a}</div>
          ))}
          <div style={{ flex:1, height:24, borderRadius:13, background:'#fff', border:'1px solid #ddd', display:'flex', alignItems:'center', padding:'0 11px', gap:7 }}>
            <div style={{ width:8, height:8, borderRadius:'50%', background:'#34a853', flexShrink:0 }} />
            <span style={{ fontSize:10, color:'#555' }}>https://{url}</span>
          </div>
        </div>
        {/* Page */}
        <div style={{ flex:1, background:'#fff', display:'flex', flexDirection:'column' }}>
          {/* Nav */}
          <div style={{ height:48, borderBottom:'1px solid #f0f0f0', display:'flex', alignItems:'center', padding:'0 22px', gap:16, flexShrink:0 }}>
            <img src={svgUrl} alt="" style={{ width:20, height:20, objectFit:'contain' }} draggable={false} />
            <span style={{ fontSize:12, fontWeight:700, color:'#111' }}>{appName}</span>
            <div style={{ flex:1 }} />
            {['Docs','Pricing','Login'].map(t => <span key={t} style={{ fontSize:10, color:'#999' }}>{t}</span>)}
            <div style={{ height:28, padding:'0 14px', borderRadius:7, background:'#111', display:'flex', alignItems:'center' }}>
              <span style={{ fontSize:10, color:'#fff', fontWeight:600 }}>Sign up</span>
            </div>
          </div>
          {/* Hero */}
          <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'32px 36px', gap:20 }}>
            {/* White bg so icon is always visible */}
            <div style={{ width:64, height:64, borderRadius:16, overflow:'hidden', background:'#f5f5f5', boxShadow:'0 4px 16px rgba(0,0,0,0.1)', border:'1px solid #eee' }}>
              <img src={svgUrl} alt="" style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontSize:24, fontWeight:800, color:'#111', marginBottom:10, letterSpacing:-0.5 }}>{appName}</div>
              <div style={{ width:180, height:8, background:'#f0f0f0', borderRadius:4, margin:'0 auto 7px' }} />
              <div style={{ width:140, height:8, background:'#f5f5f5', borderRadius:4, margin:'0 auto' }} />
            </div>
            <div style={{ height:36, padding:'0 24px', borderRadius:9, background:'#111', display:'flex', alignItems:'center' }}>
              <span style={{ fontSize:12, color:'#fff', fontWeight:600 }}>Get started free</span>
            </div>
          </div>
        </div>
      </div>
      <span className="text-[11px] text-zinc-400 font-medium">Browser</span>
    </div>
  );
}
