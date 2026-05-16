interface Props { svgUrl: string; appName: string }

const SHELL_H = 340;

export function BrowserTabPreview({ svgUrl, appName }: Props) {
  const url = `${appName.toLowerCase().replace(/\s+/g,'')}.com`;
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div style={{
        width: 300, height: SHELL_H, borderRadius: 10, flexShrink: 0,
        background: '#e8e8e8',
        boxShadow: '0 0 0 1px rgba(0,0,0,0.15), 0 8px 32px rgba(0,0,0,0.25)',
        overflow: 'hidden', display:'flex', flexDirection:'column', boxSizing:'border-box',
      }}>
        {/* Title bar */}
        <div style={{ height:32, background:'linear-gradient(180deg,#e2e2e2 0%,#d5d5d5 100%)', display:'flex', alignItems:'center', padding:'0 12px', gap:8, borderBottom:'1px solid #c0c0c0', flexShrink:0 }}>
          <div style={{ display:'flex', gap:5 }}>
            <div style={{ width:10, height:10, borderRadius:'50%', background:'#ff5f57' }} />
            <div style={{ width:10, height:10, borderRadius:'50%', background:'#febc2e' }} />
            <div style={{ width:10, height:10, borderRadius:'50%', background:'#28c840' }} />
          </div>
        </div>
        {/* Tab strip */}
        <div style={{ height:28, background:'#d0d0d0', display:'flex', alignItems:'flex-end', padding:'0 60px 0 8px', flexShrink:0 }}>
          <div style={{ height:22, width:90, borderRadius:'6px 6px 0 0', background:'#c3c3c3', display:'flex', alignItems:'center', padding:'0 8px', gap:4, marginRight:2 }}>
            <div style={{ width:10, height:10, borderRadius:2, background:'#aaa', flexShrink:0 }} />
            <span style={{ fontSize:9, color:'#666', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>New Tab</span>
          </div>
          <div style={{ height:26, flex:'0 0 140px', borderRadius:'6px 6px 0 0', background:'#f0f0f0', display:'flex', alignItems:'center', padding:'0 8px', gap:5 }}>
            <img src={svgUrl} alt="" style={{ width:12, height:12, objectFit:'contain', flexShrink:0 }} draggable={false} />
            <span style={{ fontSize:9, color:'#333', fontWeight:500, flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{appName}</span>
            <span style={{ fontSize:10, color:'#aaa' }}>×</span>
          </div>
        </div>
        {/* Address bar */}
        <div style={{ height:34, background:'#f0f0f0', display:'flex', alignItems:'center', padding:'0 10px', gap:8, borderBottom:'1px solid #ddd', flexShrink:0 }}>
          {['←','→'].map((a,i) => (
            <div key={i} style={{ width:20, height:20, borderRadius:10, background:'rgba(0,0,0,0.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:'#666' }}>{a}</div>
          ))}
          <div style={{ flex:1, height:22, borderRadius:12, background:'#fff', border:'1px solid #ddd', display:'flex', alignItems:'center', padding:'0 10px', gap:6 }}>
            <div style={{ width:7, height:7, borderRadius:'50%', background:'#34a853', flexShrink:0 }} />
            <span style={{ fontSize:9, color:'#555' }}>https://{url}</span>
          </div>
        </div>
        {/* Page */}
        <div style={{ flex:1, background:'#fff', display:'flex', flexDirection:'column' }}>
          {/* Nav */}
          <div style={{ height:44, borderBottom:'1px solid #f0f0f0', display:'flex', alignItems:'center', padding:'0 20px', gap:14, flexShrink:0 }}>
            <img src={svgUrl} alt="" style={{ width:18, height:18, objectFit:'contain' }} draggable={false} />
            <span style={{ fontSize:11, fontWeight:600, color:'#111' }}>{appName}</span>
            <div style={{ flex:1 }} />
            {['Docs','Pricing','Login'].map(t => <span key={t} style={{ fontSize:9, color:'#888' }}>{t}</span>)}
            <div style={{ height:24, padding:'0 12px', borderRadius:6, background:'#111', display:'flex', alignItems:'center' }}>
              <span style={{ fontSize:9, color:'#fff', fontWeight:500 }}>Sign up</span>
            </div>
          </div>
          {/* Hero */}
          <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'24px 32px', gap:16 }}>
            <div style={{ width:52, height:52, borderRadius:13, overflow:'hidden', background:'#f5f5f5', boxShadow:'0 2px 12px rgba(0,0,0,0.1)' }}>
              <img src={svgUrl} alt="" style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontSize:20, fontWeight:700, color:'#111', marginBottom:8 }}>{appName}</div>
              <div style={{ width:160, height:7, background:'#f0f0f0', borderRadius:4, margin:'0 auto 6px' }} />
              <div style={{ width:120, height:7, background:'#f5f5f5', borderRadius:4, margin:'0 auto' }} />
            </div>
            <div style={{ height:32, padding:'0 20px', borderRadius:8, background:'#111', display:'flex', alignItems:'center' }}>
              <span style={{ fontSize:11, color:'#fff', fontWeight:500 }}>Get started free</span>
            </div>
          </div>
        </div>
      </div>
      <span className="text-[11px] text-zinc-400 font-medium">Browser</span>
    </div>
  );
}
