interface Props { svgUrl: string; appName: string }

const W = 220, H = 440;
const GRAYS = ['#2c2c2c','#353535','#2c2c2c','#3a3a3a','#353535','#2c2c2c','#3a3a3a','#353535'];

export function IosPreview({ svgUrl, appName }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div style={{
        width: W, height: H, borderRadius: 40, flexShrink: 0,
        background: 'linear-gradient(160deg,#6e6e73 0%,#3a3a3c 30%,#1c1c1e 60%,#48484a 100%)',
        padding: 9,
        boxShadow: '0 0 0 1px rgba(255,255,255,0.15), inset 0 1px 0 rgba(255,255,255,0.12), 0 20px 60px rgba(0,0,0,0.55)',
        position: 'relative', boxSizing: 'border-box',
      }}>
        {/* Physical buttons */}
        <div style={{ position:'absolute', left:-3, top:88, width:3, height:18, borderRadius:'2px 0 0 2px', background:'#4a4a4e' }} />
        <div style={{ position:'absolute', left:-3, top:114, width:3, height:36, borderRadius:'2px 0 0 2px', background:'#4a4a4e' }} />
        <div style={{ position:'absolute', left:-3, top:158, width:3, height:36, borderRadius:'2px 0 0 2px', background:'#4a4a4e' }} />
        <div style={{ position:'absolute', right:-3, top:130, width:3, height:52, borderRadius:'0 2px 2px 0', background:'#4a4a4e' }} />

        {/* Screen */}
        <div style={{ height:'100%', borderRadius:32, background:'#141414', overflow:'hidden', display:'flex', flexDirection:'column', position:'relative' }}>
          {/* Dynamic Island */}
          <div style={{ position:'absolute', top:12, left:'50%', transform:'translateX(-50%)', width:72, height:22, borderRadius:14, background:'#000', zIndex:20 }} />

          {/* Status bar */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 18px 0', flexShrink:0, position:'relative', zIndex:5 }}>
            <span style={{ color:'#fff', fontSize:9.5, fontWeight:700 }}>9:41</span>
            <div style={{ display:'flex', gap:4, alignItems:'center' }}>
              <svg width="12" height="8" viewBox="0 0 12 8" fill="white"><rect x="0" y="4.5" width="2.5" height="3.5" rx="0.6"/><rect x="3.5" y="3" width="2.5" height="5" rx="0.6"/><rect x="7" y="1.5" width="2.5" height="6.5" rx="0.6"/><rect x="10.5" y="0" width="1.5" height="8" rx="0.5" opacity="0.4"/></svg>
              <div style={{ width:18, height:8.5, border:'1.2px solid rgba(255,255,255,0.5)', borderRadius:3, padding:'1.5px', display:'flex' }}>
                <div style={{ flex:'0 0 78%', background:'white', borderRadius:1 }} />
              </div>
            </div>
          </div>

          {/* App grid — 3×3, white icon bg so any logo color works */}
          <div style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 14,
            padding: '24px 18px 18px',
            alignContent: 'center',
          }}>
            {GRAYS.slice(0, 4).map((c, i) => (
              <div key={i} style={{ aspectRatio:'1', borderRadius:'22%', background:c }} />
            ))}
            {/* Centre — white bg ensures any logo color is visible */}
            <div style={{ aspectRatio:'1', borderRadius:'22%', overflow:'hidden', background:'#ffffff', boxShadow:'0 3px 14px rgba(0,0,0,0.5)' }}>
              <img src={svgUrl} alt={appName} style={{ width:'100%', height:'100%', objectFit:'contain' }} draggable={false} />
            </div>
            {GRAYS.slice(4).map((c, i) => (
              <div key={i} style={{ aspectRatio:'1', borderRadius:'22%', background:c }} />
            ))}
          </div>

          {/* Neutral dock */}
          <div style={{ margin:'0 12px 10px', borderRadius:22, background:'rgba(255,255,255,0.09)', padding:'10px 14px', display:'flex', justifyContent:'space-around', alignItems:'center', flexShrink:0 }}>
            {['#2c2c2e','#3a3a3c','#2c2c2e','#3a3a3c'].map((c,i) => (
              <div key={i} style={{ width:44, height:44, borderRadius:'22%', background:c }} />
            ))}
          </div>

          {/* Home indicator */}
          <div style={{ display:'flex', justifyContent:'center', paddingBottom:9, flexShrink:0 }}>
            <div style={{ width:58, height:4, borderRadius:2, background:'rgba(255,255,255,0.32)' }} />
          </div>
        </div>
      </div>
      <span className="text-[11px] text-zinc-400 font-medium">iOS</span>
    </div>
  );
}
