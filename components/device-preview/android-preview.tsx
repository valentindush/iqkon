interface Props { svgUrl: string; appName: string }

const W = 220, H = 440;
const GRAYS = ['#2c2c2c','#363636','#2c2c2c','#303030','#363636','#2c2c2c','#303030','#363636'];

export function AndroidPreview({ svgUrl, appName }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div style={{
        width: W, height: H, borderRadius: 34, flexShrink: 0,
        background: 'linear-gradient(160deg,#2e2e2e 0%,#1a1a1a 50%,#242424 100%)',
        padding: 9,
        boxShadow: '0 0 0 1px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.05), 0 20px 60px rgba(0,0,0,0.65)',
        position: 'relative', boxSizing: 'border-box',
      }}>
        <div style={{ position:'absolute', right:-3, top:110, width:3, height:28, borderRadius:'0 2px 2px 0', background:'#333' }} />
        <div style={{ position:'absolute', right:-3, top:148, width:3, height:48, borderRadius:'0 2px 2px 0', background:'#333' }} />

        {/* Screen */}
        <div style={{ height:'100%', borderRadius:26, background:'#0d0d0d', overflow:'hidden', display:'flex', flexDirection:'column', position:'relative' }}>
          {/* Punch-hole */}
          <div style={{ position:'absolute', top:14, left:'50%', transform:'translateX(-50%)', width:10, height:10, borderRadius:'50%', background:'#181818', zIndex:20, border:'1px solid #222' }} />

          {/* Status bar */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 18px 0', flexShrink:0, position:'relative', zIndex:5 }}>
            <span style={{ color:'#fff', fontSize:9.5, fontWeight:500 }}>9:41</span>
            <div style={{ display:'flex', gap:4, alignItems:'center' }}>
              <svg width="12" height="8" viewBox="0 0 12 8" fill="white"><rect x="0" y="4.5" width="2.5" height="3.5" rx="0.6"/><rect x="3.5" y="3" width="2.5" height="5" rx="0.6"/><rect x="7" y="1.5" width="2.5" height="6.5" rx="0.6"/></svg>
              <div style={{ width:18, height:8.5, border:'1.2px solid rgba(255,255,255,0.45)', borderRadius:3, padding:'1.5px', display:'flex' }}>
                <div style={{ flex:'0 0 76%', background:'white', borderRadius:1 }} />
              </div>
            </div>
          </div>

          {/* 3×3 round icon grid */}
          <div style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 14,
            padding: '24px 18px 18px',
            alignContent: 'center',
          }}>
            {GRAYS.slice(0, 4).map((c, i) => (
              <div key={i} style={{ aspectRatio:'1', borderRadius:'50%', background:c }} />
            ))}
            {/* Centre — white bg for visibility */}
            <div style={{ aspectRatio:'1', borderRadius:'50%', overflow:'hidden', background:'#ffffff', boxShadow:'0 3px 14px rgba(0,0,0,0.6)' }}>
              <img src={svgUrl} alt={appName} style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
            </div>
            {GRAYS.slice(4).map((c, i) => (
              <div key={i} style={{ aspectRatio:'1', borderRadius:'50%', background:c }} />
            ))}
          </div>

          {/* Gesture bar */}
          <div style={{ height:36, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, borderTop:'1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ width:52, height:4, borderRadius:2, background:'rgba(255,255,255,0.25)' }} />
          </div>
        </div>
      </div>
      <span className="text-[11px] text-zinc-400 font-medium">Android</span>
    </div>
  );
}
