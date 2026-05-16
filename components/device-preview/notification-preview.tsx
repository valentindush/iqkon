interface Props { svgUrl: string; appName: string }

const W = 220, H = 440;

export function NotificationPreview({ svgUrl, appName }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div style={{
        width: W, height: H, borderRadius: 40, flexShrink: 0,
        background: 'linear-gradient(160deg,#6e6e73 0%,#3a3a3c 30%,#1c1c1e 60%,#48484a 100%)',
        padding: 9,
        boxShadow: '0 0 0 1px rgba(255,255,255,0.15), inset 0 1px 0 rgba(255,255,255,0.12), 0 20px 60px rgba(0,0,0,0.55)',
        position: 'relative', boxSizing: 'border-box',
      }}>
        <div style={{ position:'absolute', left:-3, top:88, width:3, height:18, borderRadius:'2px 0 0 2px', background:'#4a4a4e' }} />
        <div style={{ position:'absolute', left:-3, top:114, width:3, height:36, borderRadius:'2px 0 0 2px', background:'#4a4a4e' }} />
        <div style={{ position:'absolute', left:-3, top:158, width:3, height:36, borderRadius:'2px 0 0 2px', background:'#4a4a4e' }} />
        <div style={{ position:'absolute', right:-3, top:130, width:3, height:52, borderRadius:'0 2px 2px 0', background:'#4a4a4e' }} />

        <div style={{ height:'100%', borderRadius:32, overflow:'hidden', display:'flex', flexDirection:'column', background:'linear-gradient(170deg,#2c2c2e 0%,#1c1c1e 100%)', position:'relative' }}>
          <div style={{ position:'absolute', top:12, left:'50%', transform:'translateX(-50%)', width:72, height:22, borderRadius:14, background:'#000', zIndex:20 }} />

          {/* Status bar */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 18px 0', flexShrink:0 }}>
            <span style={{ color:'#fff', fontSize:9.5, fontWeight:700 }}>9:41</span>
            <div style={{ width:18, height:8.5, border:'1.2px solid rgba(255,255,255,0.5)', borderRadius:3, padding:'1.5px', display:'flex' }}>
              <div style={{ flex:'0 0 78%', background:'white', borderRadius:1 }} />
            </div>
          </div>

          {/* Clock */}
          <div style={{ textAlign:'center', padding:'28px 0 22px', flexShrink:0 }}>
            <p style={{ fontSize:56, fontWeight:200, color:'#fff', letterSpacing:-3, lineHeight:1 }}>9:41</p>
            <p style={{ fontSize:11, color:'rgba(255,255,255,0.55)', marginTop:6 }}>Friday, May 16</p>
          </div>

          {/* Notifications */}
          <div style={{ flex:1, padding:'0 14px', display:'flex', flexDirection:'column', gap:8, justifyContent:'flex-start' }}>
            {/* Real app notification */}
            <div style={{ borderRadius:18, background:'rgba(255,255,255,0.15)', backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,0.1)', padding:'11px 12px', display:'flex', alignItems:'flex-start', gap:10 }}>
              {/* White bg on icon for visibility */}
              <div style={{ width:34, height:34, borderRadius:9, overflow:'hidden', flexShrink:0, background:'#ffffff', boxShadow:'0 2px 8px rgba(0,0,0,0.3)' }}>
                <img src={svgUrl} alt={appName} style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                  <span style={{ fontSize:9, fontWeight:600, color:'rgba(255,255,255,0.85)', textTransform:'uppercase', letterSpacing:0.4 }}>{appName.slice(0,12)}</span>
                  <span style={{ fontSize:8.5, color:'rgba(255,255,255,0.4)' }}>now</span>
                </div>
                <p style={{ fontSize:10, color:'rgba(255,255,255,0.75)', lineHeight:1.45, margin:0 }}>Your icon is ready to ship 🚀</p>
              </div>
            </div>

            {/* Ghost notification */}
            <div style={{ borderRadius:18, background:'rgba(255,255,255,0.07)', padding:'10px 12px', display:'flex', alignItems:'center', gap:10, opacity:0.5 }}>
              <div style={{ width:34, height:34, borderRadius:9, background:'#48484a', flexShrink:0 }} />
              <div style={{ flex:1 }}>
                <div style={{ height:6, background:'rgba(255,255,255,0.3)', borderRadius:3, width:'52%', marginBottom:6 }} />
                <div style={{ height:6, background:'rgba(255,255,255,0.2)', borderRadius:3, width:'70%' }} />
              </div>
            </div>
          </div>

          {/* Home indicator */}
          <div style={{ display:'flex', justifyContent:'center', padding:'10px 0 9px', flexShrink:0 }}>
            <div style={{ width:58, height:4, borderRadius:2, background:'rgba(255,255,255,0.32)' }} />
          </div>
        </div>
      </div>
      <span className="text-[11px] text-zinc-400 font-medium">Lock Screen</span>
    </div>
  );
}
