import { useState, useEffect, useRef } from "react";

// ── 計算ユーティリティ ──────────────────────────
function calcHitProb(spins, rate) {
  return 1 - Math.pow(1 - 1 / rate, spins);
}
function spinsNeededForProb(prob, rate) {
  return Math.ceil(Math.log(1 - prob) / Math.log(1 - 1 / rate));
}
function moneyNeeded(spins, spinsPer1000) {
  return Math.ceil((spins / spinsPer1000) * 1000);
}

const PROB_LEVELS = [
  { prob: 0.3,  label: "30%",      color: "#44aaff" },
  { prob: 0.5,  label: "50%",      color: "#44ddaa" },
  { prob: 0.63, label: "63%（等倍）", color: "#ffcc00" },
  { prob: 0.8,  label: "80%",      color: "#ff8800" },
  { prob: 0.9,  label: "90%",      color: "#ff5500" },
  { prob: 0.95, label: "95%",      color: "#ff3333" },
  { prob: 0.99, label: "99%",      color: "#ff0055" },
];

// ── 共通コンポーネント ──────────────────────────
function Header({ page, setPage }) {
  return (
    <div style={{
      background: "linear-gradient(180deg,#0f0f20 0%,#07070f 100%)",
      borderBottom: "1px solid #ffffff0a",
      padding: "14px 20px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky", top: 0, zIndex: 100,
    }}>
      <div style={{ cursor:"pointer" }} onClick={() => setPage("calc")}>
        <div style={{ fontFamily:"'Zen Dots',monospace", fontSize:16, letterSpacing:3, color:"#fff", textShadow:"0 0 20px #ff444488" }}>
          🎰 PACHINKO CALC
        </div>
        <div style={{ fontSize:9, color:"#ffffffbb", letterSpacing:4 }}>確率シミュレーター</div>
      </div>
      <button
        onClick={() => setPage(page === "calc" ? "guide" : "calc")}
        style={{
          background: page === "guide" ? "#ff444422" : "#ffffff11",
          border: `1px solid ${page === "guide" ? "#ff444444" : "#ffffff22"}`,
          color: page === "guide" ? "#ff8888" : "#ffffff88",
          borderRadius: 10, padding: "6px 14px", fontSize: 12,
          cursor: "pointer", fontFamily:"'Noto Sans JP',sans-serif",
        }}
      >
        {page === "calc" ? "使い方ガイド →" : "← 計算ツール"}
      </button>
    </div>
  );
}

function AnimatedNumber({ value, duration = 600 }) {
  const [display, setDisplay] = useState(value);
  const start = useRef(value);
  const raf = useRef(null);
  useEffect(() => {
    const from = start.current, to = value;
    const startTime = performance.now();
    const animate = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) raf.current = requestAnimationFrame(animate);
      else start.current = to;
    };
    raf.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);
  return <>{display.toLocaleString()}</>;
}

function GaugeArc({ prob }) {
  const r=80, cx=110, cy=100, startAngle=-210, endAngle=30;
  const fillDeg = (endAngle - startAngle) * Math.min(prob, 1);
  const toRad = (d) => d * Math.PI / 180;
  const arcPath = (from, to) => {
    const x1=cx+r*Math.cos(toRad(from)), y1=cy+r*Math.sin(toRad(from));
    const x2=cx+r*Math.cos(toRad(to)),   y2=cy+r*Math.sin(toRad(to));
    return `M ${x1} ${y1} A ${r} ${r} 0 ${to-from>180?1:0} 1 ${x2} ${y2}`;
  };
  const needleAngle = startAngle + fillDeg;
  const nx=cx+(r-12)*Math.cos(toRad(needleAngle)), ny=cy+(r-12)*Math.sin(toRad(needleAngle));
  const pct = Math.round(prob*100);
  const color = pct>=90?"#ff2244":pct>=70?"#ff6600":pct>=50?"#ffcc00":pct>=30?"#44ddaa":"#44aaff";
  return (
    <svg width="220" height="130" style={{ overflow:"visible" }}>
      <path d={arcPath(startAngle,endAngle)} fill="none" stroke="#ffffff0f" strokeWidth={14} strokeLinecap="round"/>
      <path d={arcPath(startAngle,startAngle+fillDeg)} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round"
        style={{ filter:`drop-shadow(0 0 6px ${color})`, transition:"all 0.6s cubic-bezier(.4,0,.2,1)" }}/>
      <circle cx={nx} cy={ny} r={6} fill={color}
        style={{ filter:`drop-shadow(0 0 8px ${color})`, transition:"all 0.6s cubic-bezier(.4,0,.2,1)" }}/>
      <text x={cx} y={cy+8} textAnchor="middle" fill={color} fontSize={32}
        fontFamily="'Zen Dots',monospace" fontWeight="bold" style={{ filter:`drop-shadow(0 0 8px ${color})` }}>
        {pct}%
      </text>
      <text x={cx} y={cy+26} textAnchor="middle" fill="#ffffff44" fontSize={10} fontFamily="'Noto Sans JP',sans-serif">
        当選確率
      </text>
    </svg>
  );
}

function SmallGauge({ prob, label, color }) {
  const r=44, cx=60, cy=56, startAngle=-210, endAngle=30;
  const fillDeg = (endAngle - startAngle) * Math.min(prob, 1);
  const toRad = (d) => d * Math.PI / 180;
  const arcPath = (from, to) => {
    const x1=cx+r*Math.cos(toRad(from)), y1=cy+r*Math.sin(toRad(from));
    const x2=cx+r*Math.cos(toRad(to)),   y2=cy+r*Math.sin(toRad(to));
    return `M ${x1} ${y1} A ${r} ${r} 0 ${to-from>180?1:0} 1 ${x2} ${y2}`;
  };
  const pct = Math.round(prob*100);
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", flex:1 }}>
      <svg width="120" height="74" style={{ overflow:"visible" }}>
        <path d={arcPath(startAngle,endAngle)} fill="none" stroke="#ffffff0f" strokeWidth={8} strokeLinecap="round"/>
        <path d={arcPath(startAngle,startAngle+fillDeg)} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round"
          style={{ filter:`drop-shadow(0 0 4px ${color})`, transition:"all 0.6s cubic-bezier(.4,0,.2,1)" }}/>
        <text x={cx} y={cy+4} textAnchor="middle" fill={color} fontSize={20}
          fontFamily="'Zen Dots',monospace" fontWeight="bold">
          {pct}%
        </text>
      </svg>
      <div style={{ fontSize:11, color:"#ffffffbb", marginTop:-2, textAlign:"center" }}>{label}</div>
    </div>
  );
}

function StepBtn({ label, onClick, color }) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      onPointerDown={()=>setPressed(true)} onPointerUp={()=>setPressed(false)} onPointerLeave={()=>setPressed(false)}
      onClick={onClick}
      style={{
        width:36, height:36, borderRadius:10, border:`1px solid ${color}44`,
        background: pressed ? color+"33" : color+"11", color, fontSize:20, fontWeight:700,
        cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
        flexShrink:0, transition:"background 0.1s", lineHeight:1, userSelect:"none",
      }}
    >{label}</button>
  );
}

function Slider({ label, value, min, max, step=1, onChange, unit, color="#ff4444", showStepper=false }) {
  return (
    <div style={{ marginBottom:20 }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
        <span style={{ fontSize:12, color:"#ffffffcc" }}>{label}</span>
        <span style={{ fontFamily:"'Zen Dots',monospace", fontSize:16, color }}>
          {value.toLocaleString()}<span style={{ fontSize:11, color:"#ffffffbb", marginLeft:2 }}>{unit}</span>
        </span>
      </div>
      {showStepper && (
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
          <StepBtn label="－" color={color} onClick={()=>onChange(Math.max(min,value-step))}/>
          <div style={{ flex:1, textAlign:"center" }}>
            <span style={{ fontFamily:"'Zen Dots',monospace", fontSize:22, color, textShadow:`0 0 10px ${color}88` }}>
              {value.toLocaleString()}
            </span>
            <span style={{ fontSize:11, color:"#ffffffbb", marginLeft:4 }}>{unit}</span>
          </div>
          <StepBtn label="＋" color={color} onClick={()=>onChange(Math.min(max,value+step))}/>
        </div>
      )}
      <div style={{ position:"relative", height:32, display:"flex", alignItems:"center" }}>
        <div style={{ position:"absolute", left:0, right:0, height:6, background:"#ffffff0f", borderRadius:99 }}/>
        <div style={{
          position:"absolute", left:0, width:`${((value-min)/(max-min))*100}%`, height:6,
          background:`linear-gradient(90deg,${color}66,${color})`, borderRadius:99,
          boxShadow:`0 0 8px ${color}88`, transition:"width 0.1s",
        }}/>
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={(e)=>onChange(Number(e.target.value))}
          style={{ position:"absolute", width:"100%", opacity:0, height:32, cursor:"pointer", margin:0 }}/>
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:"#ffffff22", marginTop:2 }}>
        <span>{min.toLocaleString()}</span><span>{max.toLocaleString()}</span>
      </div>
    </div>
  );
}

// ── 計算ツールページ ────────────────────────────
function CalcPage({ setPage }) {
  const [rate, setRate] = useState(399);
  const [spinsPer1000, setSpinsPer1000] = useState(20);
  const [budget, setBudget] = useState(5000);
  const [showOption, setShowOption] = useState(false);
  const [rushEntryRate, setRushEntryRate] = useState(60);

  const spins = Math.floor((budget/1000)*spinsPer1000);
  const prob = calcHitProb(spins, rate);
  const rushProb = 1 - Math.pow(1 - (rushEntryRate / 100) / rate, spins);

  return (
    <div style={{ maxWidth:480, margin:"0 auto", padding:"0 20px" }}>
      {/* 広告 */}
      <div style={{ textAlign:"center", margin:"16px 0 0" }}>
        <a href="https://px.a8.net/svt/ejp?a8mat=4B3U71+GHL8G2+2SY6+BXQOH" rel="nofollow">
          <img border="0" width="234" height="60" alt="" src="https://www21.a8.net/svt/bgt?aid=260519581997&wid=003&eno=01&mid=s00000013083002005000&mc=1"/>
        </a>
        <img border="0" width="1" height="1" src="https://www13.a8.net/0.gif?a8mat=4B3U71+GHL8G2+2SY6+BXQOH" alt=""/>
      </div>

      {/* Gauge */}
      <div style={{
        margin:"20px 0 0", background:"linear-gradient(135deg,#0f0f22,#12121e)",
        border:"1px solid #ffffff0f", borderRadius:20, padding:"20px 20px 12px",
        display:"flex", flexDirection:"column", alignItems:"center",
      }}>
        {!showOption ? (
          <>
            <GaugeArc prob={prob}/>
            <div style={{ display:"flex", gap:16, marginTop:4, fontSize:12, color:"#ffffffbb",
              borderTop:"1px solid #ffffff0a", paddingTop:12, width:"100%", justifyContent:"center" }}>
              <span><b style={{ color:"#fff", fontFamily:"'Zen Dots',monospace" }}><AnimatedNumber value={spins}/></b> 回転</span>
              <span style={{ color:"#ffffff22" }}>·</span>
              <span>予算 <b style={{ color:"#fff", fontFamily:"'Zen Dots',monospace" }}><AnimatedNumber value={budget}/></b> 円</span>
            </div>
          </>
        ) : (
          <>
            <div style={{ display:"flex", gap:16, justifyContent:"center", width:"100%" }}>
              <SmallGauge prob={prob} label="初当たり確率" color="#44aaff"/>
              <SmallGauge prob={rushProb} label="RUSH到達確率" color="#ff4444"/>
            </div>
            <div style={{ fontSize:11, color:"#ffffffbb", marginTop:8, textAlign:"center" }}>
              予算 {budget.toLocaleString()}円 / {spins.toLocaleString()}回転
            </div>
          </>
        )}
      </div>

      {/* オプション展開ボタン */}
      <button onClick={() => setShowOption(v => !v)} style={{
        width:"100%", marginTop:8, padding:"9px 0", borderRadius:12, fontSize:12,
        background: showOption ? "#ff444411" : "#ffffff0f",
        border: showOption ? "1px solid #ff444433" : "1px solid #ffffff22",
        color: showOption ? "#ff8888cc" : "#ffffff66",
        cursor:"pointer", fontFamily:"'Noto Sans JP',sans-serif",
        transition:"all 0.2s",
      }}>
        {showOption ? "▲ RUSH突入率設定を閉じる" : <span className="rainbow-btn">⚙️ RUSH突入率を設定する（上位当たり）</span>}
      </button>

      {/* オプション：RUSH突入率設定 */}
      {showOption && (
        <div style={{ background:"#0f0f22", border:"1px solid #ff444422", borderRadius:16, padding:"16px 20px", marginTop:4 }}>
          <div style={{ fontSize:11, color:"#ff8888aa", letterSpacing:1, marginBottom:14 }}>RUSH突入率設定</div>
          <Slider label="RUSH突入率（台のスペック表で確認）" value={rushEntryRate} min={1} max={100} step={1}
            onChange={setRushEntryRate} unit="%" color="#ff4444" showStepper/>
          <div style={{ fontSize:11, color:"#ffffffbb", lineHeight:1.7 }}>
            ※ 当たりの中でRUSHに入る割合です。<br/>
            台のスペック表や「データロボサイトセブン」で確認できます。
          </div>
        </div>
      )}

      {/* Sliders */}
      <div style={{ margin:"10px 0", background:"#0f0f22", border:"1px solid #ffffff0f", borderRadius:20, padding:"20px" }}>
        <Slider label="大当り確率の分母" value={rate} min={99} max={799} step={1}
          onChange={setRate} unit="分の1" color="#44aaff" showStepper/>
        <Slider label="1000円あたりの回転数" value={spinsPer1000} min={10} max={200} step={1}
          onChange={setSpinsPer1000} unit="回転" color="#44ddaa" showStepper/>
        <Slider label="予算" value={budget} min={500} max={50000} step={500}
          onChange={setBudget} unit="円" color="#ff8800" showStepper/>
      </div>

      {/* 確率テーブル */}
      <div style={{ background:"#0f0f22", border:"1px solid #ffffff0f", borderRadius:20, padding:"16px 20px", marginBottom:14 }}>
        <div style={{ fontSize:11, color:"#ffffffbb", letterSpacing:2, marginBottom:12 }}>
          各確率に必要な金額（1000円 {spinsPer1000}回転の場合）
        </div>
        {PROB_LEVELS.map(({ prob:p, label, color }) => {
          const s = spinsNeededForProb(p, rate);
          const m = moneyNeeded(s, spinsPer1000);
          const isCurrent = budget >= m;
          return (
            <div key={label} style={{
              display:"flex", alignItems:"center", justifyContent:"space-between",
              padding:"9px 10px", borderRadius:10, marginBottom:4,
              background: isCurrent ? color+"12" : "transparent",
              border: isCurrent ? `1px solid ${color}33` : "1px solid transparent",
              transition:"all 0.3s",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background:color, boxShadow:`0 0 6px ${color}` }}/>
                <span style={{ fontSize:12, color: isCurrent ? color : "#ffffff55" }}>{label}</span>
              </div>
              <div style={{ textAlign:"right" }}>
                <span style={{ fontFamily:"'Zen Dots',monospace", fontSize:15, color: isCurrent ? color : "#ffffff44" }}>
                  {m.toLocaleString()}円
                </span>
                <span style={{ fontSize:10, color:"#ffffffbb", marginLeft:6 }}>({s.toLocaleString()}回転)</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* インサイト */}
      <div style={{
        background:"linear-gradient(135deg,#1a0808,#1a1008)",
        border:"1px solid #ff440022", borderRadius:16, padding:"14px 16px",
        fontSize:13, color:"#ffffffdd", lineHeight:1.7,
      }}>
        {(() => {
          const pct = Math.round(prob*100);
          const moneyFor63 = moneyNeeded(spinsNeededForProb(0.63,rate), spinsPer1000);
          if (pct>=80) return <>
            <span style={{ color:"#ff4444" }}>⚡ 予算内でかなり有利です。</span><br/>
            {rate}分の1の台を{spinsPer1000}回転/1000円で回せるなら、{budget.toLocaleString()}円で当たる確率は<b style={{ color:"#ff4444" }}>{pct}%</b>あります。
          </>;
          if (pct>=50) return <>
            <span style={{ color:"#ffcc00" }}>📊 五分五分より有利です。</span><br/>
            63%（等倍）まで持っていくにはあと <b style={{ color:"#ffcc00" }}>{Math.max(0,moneyFor63-budget).toLocaleString()}円</b> 必要です。
          </>;
          return <>
            <span style={{ color:"#44aaff" }}>💡 まだ序盤です。</span><br/>
            50%を超えるには <b style={{ color:"#44aaff" }}>{Math.max(0,moneyNeeded(spinsNeededForProb(0.5,rate),spinsPer1000)-budget).toLocaleString()}円</b>、
            63%には <b style={{ color:"#ffcc00" }}>{Math.max(0,moneyFor63-budget).toLocaleString()}円</b> あと必要です。
          </>;
        })()}
      </div>

      <div style={{ marginTop:12, textAlign:"center" }}>
        <button onClick={()=>setPage("guide")} style={{
          background:"none", border:"none", color:"#ffffffbb", fontSize:12,
          cursor:"pointer", textDecoration:"underline", padding:"8px 0",
        }}>使い方・確率の説明を読む</button>
      </div>

      <div style={{ marginTop:8, fontSize:10, color:"#ffffffbb", textAlign:"center", lineHeight:1.8, paddingBottom:40 }}>
        ※ 確率は独立試行のため、過去の回転数は結果に影響しません。<br/>
        このツールは期待値の理解を目的としています。
      </div>
    </div>
  );
}

// ── ガイドページ ────────────────────────────────
function GuidePage({ setPage }) {
  return (
    <div style={{ maxWidth:480, margin:"0 auto", padding:"20px 20px 0" }}>
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20, fontWeight:900, margin:"0 0 8px", color:"#fff" }}>
          パチンコ確率シミュレーターとは
        </h1>
        <p style={{ color:"#ffffffdd", fontSize:14, lineHeight:1.8, margin:0 }}>
          「予算〇〇円で当たる確率は？」「この台は得か損か？」をその場で計算できるツールです。感覚じゃなく数字で台を判断できるようになります。
        </p>
      </div>

      {[
        {
          tag:"基本のき", tagColor:"#44aaff",
          title:"パチンコの当たりは「毎回独立」",
          body:"1/399の台なら、1回転ごとに399分の1の抽選が行われます。前の回転の結果は次に一切影響しません。コインを投げるのと同じで、100回表が続いても次の確率はやっぱり1/2です。",
          note:{ color:"#44aaff", text:"💡 「ハマってるから当たりやすい」は数学的には正しくありません。ただし釘の良い台を選ぶことは意味があります。" },
        },
      ].map(({ tag, tagColor, title, body, note }) => (
        <Card key={title} tag={tag} tagColor={tagColor} title={title}>
          <p style={{ color:"#ffffffcc", fontSize:13, lineHeight:1.8, margin:"0 0 10px" }}>{body}</p>
          {note && (
            <div style={{ background:note.color+"11", border:`1px solid ${note.color}22`, borderRadius:10, padding:"10px 14px", fontSize:13, color:note.color+"cc" }}>
              {note.text}
            </div>
          )}
        </Card>
      ))}

      <Card tag="使い方" tagColor="#44ddaa" title="3つの数字を入れるだけ">
        {[
          { label:"大当り確率の分母", desc:"台の液晶や島の看板に書いてある数字。1/319なら319、1/399なら399。", color:"#44aaff" },
          { label:"1000円あたりの回転数", desc:"釘の良し悪しを表す数字。ホール内のデータカウンターや「データロボサイトセブン」などのパチンコデータアプリで確認できます。4円パチの平均は18〜22回転、1円パチは50〜100回転が目安です。", color:"#44ddaa" },
          { label:"予算", desc:"今日使える金額を入れるだけ。500円刻みで調整できます。", color:"#ff8800" },
        ].map((item) => (
          <div key={item.label} style={{ display:"flex", gap:12, marginBottom:14 }}>
            <div style={{ width:4, borderRadius:99, background:item.color, flexShrink:0, boxShadow:`0 0 8px ${item.color}` }}/>
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:item.color, marginBottom:4 }}>{item.label}</div>
              <div style={{ fontSize:12, color:"#ffffffcc", lineHeight:1.7 }}>{item.desc}</div>
            </div>
          </div>
        ))}
      </Card>

      <Card tag="読み方" tagColor="#ffcc00" title="確率の表の見方">
        <p style={{ color:"#ffffffcc", fontSize:13, margin:"0 0 10px" }}>
          下の表は「この金額まで使えば何%の確率で当たっているか」を示しています。
        </p>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr>
              <th style={{ textAlign:"left", color:"#ffffffbb", fontWeight:400, padding:"6px 8px", borderBottom:"1px solid #ffffff0f", fontSize:11 }}>確率</th>
              <th style={{ textAlign:"left", color:"#ffffffbb", fontWeight:400, padding:"6px 8px", borderBottom:"1px solid #ffffff0f", fontSize:11 }}>意味</th>
            </tr>
          </thead>
          <tbody>
            {[
              { prob:"30%",   mean:"3回に1回しか当たらない序盤",       color:"#44aaff" },
              { prob:"50%",   mean:"五分五分。ここが損益分岐点の目安", color:"#44ddaa" },
              { prob:"63%",   mean:"確率通りに1回当たる金額（等倍）", color:"#ffcc00" },
              { prob:"80%",   mean:"5回に4回は当たる水準",             color:"#ff8800" },
              { prob:"95%〜", mean:"ほぼ当たるが費用が大きい",         color:"#ff4444" },
            ].map((row) => (
              <tr key={row.prob}>
                <td style={{ padding:"8px 8px", borderBottom:"1px solid #ffffff08", color:row.color, fontFamily:"'Zen Dots',monospace", fontWeight:700 }}>{row.prob}</td>
                <td style={{ padding:"8px 8px", borderBottom:"1px solid #ffffff08", color:"#ccc", fontSize:12 }}>{row.mean}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card tag="釘読み" tagColor="#ff8800" title="回転数が一番重要な理由">
        <p style={{ color:"#ffffffcc", fontSize:13, margin:"0 0 10px" }}>
          同じ1/399の台でも、回転数が違うと必要な金額が大きく変わります。
        </p>
        <p style={{ color:"#ffffffbb", fontSize:11, margin:"0 0 8px" }}>▼ 4円パチ</p>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, marginBottom:14 }}>
          <thead>
            <tr>
              {["1000円の回転数","50%に必要な金額","評価"].map(h=>(
                <th key={h} style={{ textAlign:"left", color:"#ffffffbb", fontWeight:400, padding:"6px 8px", borderBottom:"1px solid #ffffff0f", fontSize:11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { spin:"15回転", money:"約18,500円", eval:"❌ 悪い",  color:"#ff4444" },
              { spin:"18回転", money:"約15,400円", eval:"△ 普通",  color:"#ffcc00" },
              { spin:"22回転", money:"約12,600円", eval:"○ 良い",  color:"#44ddaa" },
              { spin:"25回転", money:"約11,100円", eval:"◎ 優良",  color:"#44aaff" },
            ].map((row) => (
              <tr key={row.spin}>
                <td style={{ padding:"8px 8px", borderBottom:"1px solid #ffffff08", color:"#ccc", fontFamily:"'Zen Dots',monospace", fontSize:12 }}>{row.spin}</td>
                <td style={{ padding:"8px 8px", borderBottom:"1px solid #ffffff08", color:"#ccc", fontSize:12 }}>{row.money}</td>
                <td style={{ padding:"8px 8px", borderBottom:"1px solid #ffffff08", color:row.color, fontWeight:700, fontSize:12 }}>{row.eval}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ color:"#ffffffbb", fontSize:11, margin:"0 0 8px" }}>▼ 1円パチ</p>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr>
              {["1000円の回転数","50%に必要な金額","評価"].map(h=>(
                <th key={h} style={{ textAlign:"left", color:"#ffffffbb", fontWeight:400, padding:"6px 8px", borderBottom:"1px solid #ffffff0f", fontSize:11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { spin:"50回転",  money:"約4,700円", eval:"❌ 悪い",  color:"#ff4444" },
              { spin:"70回転",  money:"約3,300円", eval:"△ 普通",  color:"#ffcc00" },
              { spin:"90回転",  money:"約2,600円", eval:"○ 良い",  color:"#44ddaa" },
              { spin:"120回転", money:"約1,950円", eval:"◎ 優良",  color:"#44aaff" },
            ].map((row) => (
              <tr key={row.spin}>
                <td style={{ padding:"8px 8px", borderBottom:"1px solid #ffffff08", color:"#ccc", fontFamily:"'Zen Dots',monospace", fontSize:12 }}>{row.spin}</td>
                <td style={{ padding:"8px 8px", borderBottom:"1px solid #ffffff08", color:"#ccc", fontSize:12 }}>{row.money}</td>
                <td style={{ padding:"8px 8px", borderBottom:"1px solid #ffffff08", color:row.color, fontWeight:700, fontSize:12 }}>{row.eval}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ color:"#ffffffbb", fontSize:11, marginTop:10, marginBottom:0 }}>※ 1/399の台で計算</p>
      </Card>

      <Card tag="上位当たり" tagColor="#ff4444" title="RUSH突入率とは">
        <p style={{ color:"#ffffffcc", fontSize:13, lineHeight:1.8, margin:"0 0 10px" }}>
          パチンコは「当たり」の中にランクがあります。当たっても外れ扱いになる「通常当たり」と、RUSHに突入する「上位当たり」です。
        </p>
        {[
          { label:"RUSH突入率の確認方法", desc:"台のスペック表（液晶横の説明板や公式サイト）に「RUSH突入率〇〇%」と記載されています。「データロボサイトセブン」などのアプリでも確認できます。", color:"#ff4444" },
          { label:"設定の使い方", desc:"計算ツールの「RUSH突入率を設定する」ボタンを開いて、台のRUSH突入率を入力してください。初当たり確率とRUSH到達確率の2つが同時に表示されます。", color:"#ff8800" },
          { label:"計算の仕組み", desc:"1回転ごとに「この回転でRUSHに入る確率 = 1÷確率分母 × RUSH突入率」として計算しています。複数回当たる可能性も考慮した正確な確率です。", color:"#ffcc00" },
        ].map((item) => (
          <div key={item.label} style={{ display:"flex", gap:12, marginBottom:14 }}>
            <div style={{ width:4, borderRadius:99, background:item.color, flexShrink:0, boxShadow:`0 0 8px ${item.color}` }}/>
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:item.color, marginBottom:4 }}>{item.label}</div>
              <div style={{ fontSize:12, color:"#ffffffcc", lineHeight:1.7 }}>{item.desc}</div>
            </div>
          </div>
        ))}
        <div style={{ background:"#ff444411", border:"1px solid #ff444422", borderRadius:10, padding:"10px 14px", fontSize:12, color:"#ff4444aa", lineHeight:1.7 }}>
          💡 例：1/399でRUSH突入率60%の台なら、予算内で複数回当たる可能性も含めてRUSH到達確率を計算します。
        </div>
      </Card>

      <Card tag="注意" tagColor="#ff4444" title="このツールでできないこと">
        {["次の回転が当たるかどうかの予測","ハマり台が「そろそろ当たる」の保証","収支をプラスにする方法の提供"].map(text=>(
          <div key={text} style={{ display:"flex", gap:8, alignItems:"flex-start", marginBottom:8 }}>
            <span style={{ color:"#ff4444", flexShrink:0 }}>✕</span>
            <span style={{ fontSize:13, color:"#ffffffcc" }}>{text}</span>
          </div>
        ))}
        <div style={{ marginTop:12, background:"#ff444411", border:"1px solid #ff444422", borderRadius:10, padding:"10px 14px", fontSize:12, color:"#ff4444aa", lineHeight:1.7 }}>
          パチンコは長期的にホール側が有利な構造になっています。このツールは期待値の理解と予算管理を目的としています。無理のない範囲で楽しみましょう。
        </div>
      </Card>

      <div style={{ textAlign:"center", padding:"20px 0" }}>
        <button onClick={()=>setPage("calc")} style={{
          display:"inline-block", background:"linear-gradient(135deg,#ff4444,#ff8800)",
          color:"#fff", fontWeight:700, fontSize:15, padding:"14px 40px", borderRadius:14,
          border:"none", cursor:"pointer", boxShadow:"0 4px 20px #ff444444",
        }}>
          🎰 計算ツールを使う
        </button>
      </div>

      <div style={{ fontSize:10, color:"#ffffff1a", textAlign:"center", lineHeight:1.8, paddingBottom:40 }}>
        当サイトはパチンコの確率計算を目的とした情報提供サービスです。<br/>
        ギャンブル依存症に関する相談は「ギャンブル等依存症相談窓口」をご利用ください。
      </div>
    </div>
  );
}

// ── プライバシーポリシーページ ──────────────────
function PrivacyPage({ setPage }) {
  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth()+1}月${today.getDate()}日`;

  const sections = [
    { title:"個人情報の収集について", body:"当サイト（PACHINKO CALC）は、ユーザーが直接入力した情報（確率・回転数・予算）をサーバーに送信・保存することはありません。すべての計算はお使いのブラウザ上でのみ行われます。" },
    { title:"アクセス解析ツールについて", body:"当サイトでは、Googleによるアクセス解析ツール「Googleアナリティクス」を使用する場合があります。このGoogleアナリティクスはデータ収集のためにCookieを使用しています。このデータは匿名で収集されており、個人を特定するものではありません。この機能はCookieを無効にすることで収集を拒否できます。詳しくはGoogleのプライバシーポリシーをご確認ください。" },
    { title:"広告について", body:"当サイトは、第三者配信の広告サービス（Google AdSense）を利用する場合があります。広告配信事業者はCookieを使用して、ユーザーが過去にアクセスしたサイトの情報に基づいて広告を配信することがあります。GoogleがCookieを使用することにより、ユーザーがそのサイトや他のサイトにアクセスした際の情報に基づいて広告を配信することを、Googleの広告設定ページからオプトアウトできます。" },
    { title:"免責事項", body:"当サイトに掲載している計算結果・情報の正確性には万全を期しておりますが、その内容を保証するものではありません。当サイトの情報を利用して生じた損害について、一切の責任を負いかねます。また、パチンコは独立試行のため、当サイトの計算結果は将来の当選を保証するものではありません。パチンコ・パチスロは適度に楽しみ、のめり込まないようご注意ください。" },
    { title:"著作権について", body:"当サイトに掲載されているコンテンツ（テキスト・デザイン・プログラム等）の著作権は当サイト管理者に帰属します。無断転載・複製はご遠慮ください。" },
    { title:"プライバシーポリシーの変更", body:"当サイトは、必要に応じて本プライバシーポリシーを変更することがあります。変更後のプライバシーポリシーは当ページに掲示された時点より効力を生じるものとします。" },
  ];

  return (
    <div style={{ maxWidth:480, margin:"0 auto", padding:"20px 20px 0" }}>
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20, fontWeight:900, margin:"0 0 8px", color:"#fff" }}>プライバシーポリシー</h1>
        <p style={{ color:"#ffffffbb", fontSize:12, margin:0 }}>制定日：{dateStr}</p>
      </div>
      {sections.map(({ title, body }) => (
        <div key={title} style={{ background:"#0f0f22", border:"1px solid #ffffff0f", borderRadius:16, padding:20, marginBottom:12 }}>
          <h2 style={{ fontSize:14, fontWeight:700, color:"#ffffffdd", margin:"0 0 10px" }}>{title}</h2>
          <p style={{ fontSize:13, color:"#ffffffbb", lineHeight:1.8, margin:0 }}>{body}</p>
        </div>
      ))}
      <div style={{ background:"#ff444409", border:"1px solid #ff444422", borderRadius:16, padding:20, marginBottom:12 }}>
        <h2 style={{ fontSize:14, fontWeight:700, color:"#ff6666aa", margin:"0 0 10px" }}>ギャンブル依存症でお悩みの方へ</h2>
        <p style={{ fontSize:13, color:"#ffffffbb", lineHeight:1.8, margin:"0 0 10px" }}>ギャンブル等依存症に関するご相談は、以下の公的機関をご利用ください。</p>
        <div style={{ fontSize:13, color:"#ff6666aa", lineHeight:2 }}>
          <div>・ギャンブル等依存症相談窓口（各都道府県）</div>
          <div>・GA（ギャンブラーズ・アノニマス）日本</div>
          <div>・依存症対策全国センター</div>
        </div>
      </div>
      <div style={{ textAlign:"center", padding:"20px 0 40px" }}>
        <button onClick={()=>setPage("calc")} style={{
          display:"inline-block", background:"linear-gradient(135deg,#ff4444,#ff8800)",
          color:"#fff", fontWeight:700, fontSize:15, padding:"14px 40px", borderRadius:14,
          border:"none", cursor:"pointer", boxShadow:"0 4px 20px #ff444444",
        }}>🎰 計算ツールを使う</button>
      </div>
    </div>
  );
}

function Card({ tag, tagColor, title, children }) {
  return (
    <div style={{ background:"#0f0f22", border:"1px solid #ffffff0f", borderRadius:16, padding:20, marginBottom:14 }}>
      <div style={{ display:"inline-block", fontSize:10, padding:"2px 10px", borderRadius:99, fontWeight:700,
        letterSpacing:1, marginBottom:10, background:tagColor+"22", color:tagColor, border:`1px solid ${tagColor}33` }}>
        {tag}
      </div>
      <h2 style={{ fontSize:16, color:"#fff", margin:"0 0 12px" }}>{title}</h2>
      {children}
    </div>
  );
}

// ── 用語集ページ ────────────────────────────────
function GlossaryPage({ setPage }) {
  const terms = [
    { term:"大当り確率", reading:"おおあたりかくりつ", color:"#44aaff", desc:"1回転ごとに行われる抽選で当たりが出る確率。「1/399」なら1回転で399分の1の確率で当たる。分母が小さいほど当たりやすい。" },
    { term:"ST（スペシャルタイム）", reading:"エスティー", color:"#ff4444", desc:"通常より確率が上がった状態のこと。ST中は大当り確率が高くなり、連チャンしやすくなる。「ST100回転」なら100回転の間、高確率が続く。" },
    { term:"RUSH（ラッシュ）", reading:"ラッシュ", color:"#ff8800", desc:"STと同じく高確率状態のこと。最近の台ではSTよりRUSHと呼ぶことが多い。RUSHに入ると連チャンが期待できる。" },
    { term:"LT（ラッキートリガー）", reading:"エルティー", color:"#ff44aa", desc:"比較的新しい仕様で、通常時でもRUSHに突入できる仕組み。特定の条件を満たすとLTが発動してRUSHに入れることがある。" },
    { term:"確変（確率変動）", reading:"かくへん", color:"#ffcc00", desc:"大当り後に確率が変動してSTやRUSHに入る仕組み。「確変突入率60%」なら当たりの60%が上位当たりでRUSHに入れる。" },
    { term:"ボーダー", reading:"ボーダー", color:"#44ddaa", desc:"損益分岐点となる1000円あたりの回転数のこと。ボーダー以上回れば期待値プラス、以下なら期待値マイナスの台と判断できる。" },
    { term:"回転数", reading:"かいてんすう", color:"#44ddaa", desc:"1000円あたりに何回転するかを表す数字。釘の調整で変わる。4円パチは平均18〜22回転、1円パチは50〜100回転が目安。" },
    { term:"ハマり", reading:"ハマり", color:"#ff5500", desc:"確率の分母を大きく超えても当たらない状態のこと。1/399の台で800回転以上当たらない場合など。ただし確率は独立試行なので「そろそろ当たる」は数学的に正しくない。" },
    { term:"釘（くぎ）", reading:"くぎ", color:"#ffffffdd", desc:"盤面にある金属の釘のこと。釘の調整次第で回転数が変わる。釘が開いている＝回転数が多い＝有利な台。" },
    { term:"等倍（とうばい）", reading:"とうばい", color:"#ffcc00", desc:"確率通りに1回当たるのに必要な金額を使った状態。63%の当選確率に相当する。等倍以上回せている台は比較的釘が良い。" },
    { term:"4円パチ（よえんぱち）", reading:"よえんぱち", color:"#44aaff", desc:"1玉4円で遊ぶ通常のパチンコ。射幸性が高く、大きく勝つこともあるが負けも大きい。" },
    { term:"1円パチ（いちえんぱち）", reading:"いちえんぱち", color:"#44ddaa", desc:"1玉1円で遊ぶパチンコ。4円パチより安く長く遊べるが、出玉の価値も4分の1になる。" },
  ];

  return (
    <div style={{ maxWidth:480, margin:"0 auto", padding:"20px 20px 0" }}>
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20, fontWeight:900, margin:"0 0 8px", color:"#fff" }}>パチンコ用語集</h1>
        <p style={{ color:"#ffffffdd", fontSize:14, lineHeight:1.8, margin:0 }}>
          パチンコでよく使われる用語をわかりやすく解説します。
        </p>
      </div>

      {terms.map(({ term, reading, color, desc }) => (
        <div key={term} style={{ background:"#0f0f22", border:"1px solid #ffffff0f", borderRadius:16, padding:"16px 20px", marginBottom:10 }}>
          <div style={{ display:"flex", alignItems:"baseline", gap:8, marginBottom:8 }}>
            <span style={{ fontSize:16, fontWeight:900, color }}>{term}</span>
            <span style={{ fontSize:11, color:"#ffffffbb" }}>（{reading}）</span>
          </div>
          <p style={{ fontSize:13, color:"#ffffffcc", lineHeight:1.8, margin:0 }}>{desc}</p>
        </div>
      ))}

      <div style={{ textAlign:"center", padding:"20px 0 40px" }}>
        <button onClick={()=>setPage("calc")} style={{
          display:"inline-block", background:"linear-gradient(135deg,#ff4444,#ff8800)",
          color:"#fff", fontWeight:700, fontSize:15, padding:"14px 40px", borderRadius:14,
          border:"none", cursor:"pointer", boxShadow:"0 4px 20px #ff444444",
        }}>🎰 計算ツールを使う</button>
      </div>
    </div>
  );
}

// ── スペック解説ページ ──────────────────────────
function SpecPage({ setPage }) {
  const specs = [
    {
      name:"ライトミドル", color:"#44aaff",
      rate:"1/199〜1/250", rush:"60〜80%", st:"100回転前後",
      desc:"初心者から中級者向けの人気スペック。当たりやすくRUSH突入率も高め。バランスがよく長く遊びやすい。",
    },
    {
      name:"ミドル", color:"#ffcc00",
      rate:"1/319〜1/399", rush:"60〜80%", st:"100回転前後",
      desc:"パチンコの標準スペック。当たりにくいが出玉が大きい。ある程度の資金が必要で上級者向け。",
    },
    {
      name:"ハイミドル", color:"#ff8800",
      rate:"1/350〜1/450", rush:"70〜100%", st:"100〜150回転",
      desc:"ミドルより当たりにくいが出玉が多め。RUSHに入ると大量出玉が期待できるロマン仕様。",
    },
    {
      name:"甘デジ（ライト）", color:"#44ddaa",
      rate:"1/99〜1/150", rush:"50〜65%", st:"50〜100回転",
      desc:"当たりやすく少ない予算でも楽しめる。出玉は少なめだが回転率が高く長時間遊べる。1パチと相性がいい。",
    },
    {
      name:"MAX（マックス）", color:"#ff4444",
      rate:"1/500以上", rush:"80〜100%", st:"100回転以上",
      desc:"最も当たりにくいスペック。一発逆転を狙うロマン台。資金に余裕がある上級者向け。",
    },
  ];

  return (
    <div style={{ maxWidth:480, margin:"0 auto", padding:"20px 20px 0" }}>
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:20, fontWeight:900, margin:"0 0 8px", color:"#fff" }}>パチンコスペック解説</h1>
        <p style={{ color:"#ffffffdd", fontSize:14, lineHeight:1.8, margin:0 }}>
          台のスペックの種類と特徴をまとめました。自分のスタイルに合った台選びの参考にしてください。
        </p>
      </div>

      {specs.map(({ name, color, rate, rush, st, desc }) => (
        <div key={name} style={{ background:"#0f0f22", border:`1px solid ${color}22`, borderRadius:16, padding:"16px 20px", marginBottom:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
            <div style={{ width:4, borderRadius:99, alignSelf:"stretch", background:color, boxShadow:`0 0 8px ${color}` }}/>
            <h2 style={{ fontSize:16, fontWeight:900, color, margin:0 }}>{name}</h2>
          </div>
          <div style={{ display:"flex", gap:8, marginBottom:12, flexWrap:"wrap" }}>
            {[
              { label:"大当り確率", value:rate },
              { label:"RUSH突入率", value:rush },
              { label:"ST回転数", value:st },
            ].map(({ label, value }) => (
              <div key={label} style={{ background:color+"11", border:`1px solid ${color}22`, borderRadius:8, padding:"6px 10px" }}>
                <div style={{ fontSize:10, color:color+"88", marginBottom:2 }}>{label}</div>
                <div style={{ fontSize:13, fontWeight:700, color, fontFamily:"'Zen Dots',monospace" }}>{value}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize:13, color:"#ffffffcc", lineHeight:1.8, margin:0 }}>{desc}</p>
        </div>
      ))}

      <div style={{ background:"#ffffff08", border:"1px solid #ffffff11", borderRadius:16, padding:"16px 20px", marginBottom:14 }}>
        <div style={{ fontSize:13, fontWeight:700, color:"#ffffffdd", marginBottom:10 }}>💡 台選びのポイント</div>
        {[
          "予算が少ない → 甘デジ・ライトミドル",
          "バランスよく遊びたい → ライトミドル・ミドル",
          "一発逆転を狙いたい → ハイミドル・MAX",
          "1パチで遊ぶ → 甘デジが特におすすめ",
        ].map(text => (
          <div key={text} style={{ display:"flex", gap:8, marginBottom:6, fontSize:13, color:"#ffffffbb" }}>
            <span style={{ color:"#44ddaa", flexShrink:0 }}>✓</span>
            <span>{text}</span>
          </div>
        ))}
      </div>

      <div style={{ textAlign:"center", padding:"20px 0 40px" }}>
        <button onClick={()=>setPage("calc")} style={{
          display:"inline-block", background:"linear-gradient(135deg,#ff4444,#ff8800)",
          color:"#fff", fontWeight:700, fontSize:15, padding:"14px 40px", borderRadius:14,
          border:"none", cursor:"pointer", boxShadow:"0 4px 20px #ff444444",
        }}>🎰 計算ツールを使う</button>
      </div>
    </div>
  );
}

// ── 仮想台シミュレーター ────────────────────────
// pay は [出玉, 重み] の配列。重みの比率でランダムに選ばれる（出玉はすべて仮の数値）
//   normal: RUSHに入らなかった当たり / entry: RUSH突入時の当たり / chain: RUSH中の1回あたり
// MAX用: 9000玉+上乗せ。上乗せは約50%で続くので、3000玉ずつ重みが半分になる（1日の上限9万5千玉まで）
const MAX_LOOP = Array.from({ length: 28 }, (_, i) => [12000 + 3000 * i, 200 / Math.pow(2, i + 1)]);
const SIM_MACHINES = [
  { id:"light", name:"ライト甘デジ", sub:"1/99.9タイプ", rate:99.9, entry:0.33, stRate:99.9, stSpins:144, color:"#44ddaa", desc:"RUSH突入率は低めだが、入れば継続率約77%の長丁場",
    pay:{ normal:[[300,1]], entry:[[300,1]], chain:[[2100,50],[300,50]] } },
  { id:"mid199", name:"ライトミドル", sub:"1/199.9タイプ", rate:199.9, entry:0.70, stRate:59.9, stSpins:54, color:"#33ccff", desc:"RUSH突入率70%、継続率約60%。出玉は300玉と大量出玉の2種類",
    pay:{ normal:[[300,99],[1500,1]], entry:[[300,50],[1500,50]], chain:[[3000,50],[1500,30],[300,20]] } },
  { id:"mid",   name:"ミドル",       sub:"1/319タイプ", rate:319.9, entry:0.64, stRate:97.7, stSpins:159, color:"#ffcc00", desc:"RUSH突入率約64%、継続率約81%の長丁場。初当たり450玉、RUSH中は毎回1500玉",
    pay:{ normal:[[450,1]], entry:[[450,1]], chain:[[1500,1]] } },
  { id:"mid2",  name:"ミドルプラス", sub:"1/349.9タイプ", rate:349.9, entry:0.55, stRate:99.9, stSpins:145, color:"#aa77ff", desc:"RUSH突入率55%、継続率約77%の王道スペック。RUSH中は1500玉が中心で、たまに3000玉",
    pay:{ normal:[[1500,1]], entry:[[3000,1]], chain:[[3000,25],[1500,55],[300,20]] } },
  { id:"himid", name:"ハイミドル",   sub:"1/399タイプ(合算1/199.9)", rate:199.9, rateShow:"大当たり1/399(チャージ込み1/199.9)", entry:0.255, entryShow:"約50%(大当たり時)", stRate:95.3, stSpins:130, color:"#ff8800", desc:"大当たりは1/399、チャージ込みで1/199.9。大当たりの約50%がRUSH突入で、継続率約75%。RUSH中は毎回3000玉以上",
    pay:{ normal:[[300,49.5,"チャージ"],[1500,25,"大当たり"]], entry:[[1500,25,"大当たり"],[300,0.5,"チャージ"]], chain:[[3000,97],[6000,3]] } },
  { id:"max",   name:"MAX",          sub:"1/999タイプ(合算1/349.9)", rate:349.9, rateShow:"図柄揃い1/999(チャージ込み1/349.9)", entry:0.178, entryShow:"約50%(図柄揃い時)", stRate:7.7, stSpins:5, color:"#ff4444", desc:"図柄揃いは約1/999、チャージ込みで1/349.9。図柄揃いの約50%がRUSH突入で、RUSH中は毎回3000玉以上、継続率約50%",
    pay:{ normal:[[300,64.7,"チャージ"],[3000,17.5,"大当たり"]], entry:[[7500,17.5,"大当たり"],[7500,0.33,"チャージ"]], chain:[[3000,800],[6000,400],[9000,200],...MAX_LOOP] } },
];

// 4円パチ想定：1000円＝250玉、1000円あたり20回転 → 1回転あたり12.5玉の投資
const BALLS_PER_SPIN = 12.5;

// 実機のコンプリート機能：パチンコの1日の出玉上限（到達すると遊技終了）
const COMPLETE_LIMIT = 95000;

const INIT_SIM = { mode:"normal", stLeft:0, total:0, firstHits:0, rushIn:0, chain:0, maxChain:0, since:0, maxHama:0, normalSpins:0, balls:0, rushBalls:0, maxRush:0, log:[] };

function pickItem(list) {
  const tot = list.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * tot;
  for (const it of list) { r -= it[1]; if (r < 0) return it; }
  return list[list.length - 1];
}
function pickPay(list) {
  const tot = list.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * tot;
  for (const [v, w] of list) { r -= w; if (r < 0) return v; }
  return list[list.length - 1][0];
}

function runSpins(s, m, n) {
  const st = { ...s };
  const events = [];
  for (let i = 0; i < n; i++) {
    st.total++;
    if (st.mode === "normal") {
      st.normalSpins++;
      st.since++;
      if (st.since > st.maxHama) st.maxHama = st.since;
      if (Math.random() < 1 / m.rate) {
        st.firstHits++;
        events.push({ type:"hit", at:st.total, since:st.since });
        st.since = 0;
        if (Math.random() < m.entry) {
          const eItem = pickItem(m.pay.entry);
          const pay = eItem[0];
          st.mode = "rush"; st.stLeft = m.stSpins; st.chain = 1; st.rushIn++;
          st.balls += pay; st.rushBalls = pay;
          if (st.maxChain < 1) st.maxChain = 1;
          events[events.length - 1].label = eItem[2];
          events.push({ type:"rush", at:st.total, pay, label:eItem[2] });
        } else {
          const item = pickItem(m.pay.normal);   // [出玉, 重み, 呼び名(任意)]
          const pay = item[0];
          st.balls += pay;
          events[events.length - 1].label = item[2];
          events.push({ type:"normal", at:st.total, pay, label:item[2] });
        }
      }
    } else {
      st.stLeft--;
      if (Math.random() < 1 / m.stRate) {
        const pay = pickPay(m.pay.chain);
        st.chain++;
        if (st.chain > st.maxChain) st.maxChain = st.chain;
        st.stLeft = m.stSpins;
        st.balls += pay; st.rushBalls += pay;
        events.push({ type:"chain", at:st.total, chain:st.chain, pay });
      } else if (st.stLeft <= 0) {
        if (st.rushBalls > st.maxRush) st.maxRush = st.rushBalls;
        events.push({ type:"end", at:st.total, chain:st.chain, total:st.rushBalls });
        st.mode = "normal"; st.chain = 0; st.since = 0; st.rushBalls = 0;
      }
    }
    // 当たり・RUSH終了が出たらそこで一旦止める（次を選べるように）
    if (events.length > 0) break;
  }
  return { st, events };
}

function eventToLog(e) {
  const p = (e.pay || 0).toLocaleString();
  if (e.type === "hit")    return { text:`${e.at}回転目　${e.label || "大当たり"}！（${e.since}回転ハマり）`, color:"#ffcc00" };
  if (e.type === "rush")   return { text:`${e.at}回転目　${e.label === "チャージ" ? "チャージ → " : ""}RUSH突入！　+${p}玉`, color:"#ff4444" };
  if (e.type === "normal") return { text:`${e.at}回転目　${e.label ? e.label + "（RUSHなし）" : "通常当たり（RUSHなし）"}　+${p}玉`, color:"#44aaff" };
  if (e.type === "chain")  return { text:`${e.at}回転目　${e.chain}連目！　+${p}玉`, color:"#ff8800" };
  return { text:`${e.at}回転目　RUSH終了（${e.chain}連・計${e.total.toLocaleString()}玉）`, color:"#ffffffcc" };
}

// ── 仮想台のスペック計算（理論値） ──
const avgPay = (l) => l.reduce((a, [v, w]) => a + v * w, 0) / l.reduce((a, [, w]) => a + w, 0);
function payText(l) {
  const vs = l.map(([v]) => v);
  const lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo === hi) return `約${lo.toLocaleString()}玉`;
  return `約${lo.toLocaleString()}〜${hi.toLocaleString()}玉（平均${Math.round(avgPay(l)).toLocaleString()}玉）`;
}
function specOf(m) {
  const p = 1 - Math.pow(1 - 1 / m.stRate, m.stSpins);          // RUSH継続率
  const avgChain = 1 / (1 - p);                                   // 平均連チャン数
  const rushPay = avgPay(m.pay.entry) + (p / (1 - p)) * avgPay(m.pay.chain); // 1RUSHの期待出玉
  const perHit = m.entry * rushPay + (1 - m.entry) * avgPay(m.pay.normal);   // 初当たり1回の期待出玉
  const border = m.rate * 250 / perHit;                           // 等価ボーダー（回転/1000円）
  const payback = perHit / (m.rate * BALLS_PER_SPIN);             // 1000円20回転での回収率
  return { p, avgChain, rushPay, perHit, border, payback };
}

// ── 効果音（ブラウザで音を合成するので音声ファイルは不要） ──
let _audioCtx = null;
function getAudio() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    if (!_audioCtx) _audioCtx = new AC();
    if (_audioCtx.state === "suspended") _audioCtx.resume();
    return _audioCtx;
  } catch (e) { return null; }
}
function playTones(notes) {
  const ac = getAudio();
  if (!ac) return;
  const now = ac.currentTime;
  notes.forEach(({ f, t = 0, d = 0.15, type = "square", vol = 0.1 }) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, now + t);
    g.gain.setValueAtTime(0.0001, now + t);
    g.gain.exponentialRampToValueAtTime(vol, now + t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + t + d);
    o.connect(g);
    g.connect(ac.destination);
    o.start(now + t);
    o.stop(now + t + d + 0.05);
  });
}
const NOTE = { G4:392, C5:523.25, E5:659.25, G5:783.99, C6:1046.5, E6:1318.5, G6:1567.98 };
const arp = (names, step, d, type, vol) => names.map((n, i) => ({ f:NOTE[n], t:i * step, d, type, vol }));
const SOUNDS = {
  // 通常当たり：短いファンファーレ
  hit: () => playTones([
    ...arp(["C5", "E5", "G5", "C6"], 0.09, 0.16, "square", 0.09),
    { f:NOTE.C6, t:0.4, d:0.5, type:"triangle", vol:0.12 },
    { f:NOTE.E6, t:0.4, d:0.5, type:"triangle", vol:0.08 },
    { f:NOTE.G5, t:0.4, d:0.5, type:"triangle", vol:0.08 },
  ]),
  // RUSH突入：駆け上がる派手な音
  rush: () => playTones([
    ...arp(["C5", "E5", "G5", "C6", "E6", "G6"], 0.07, 0.15, "square", 0.09),
    { f:NOTE.C6, t:0.5, d:0.9, type:"triangle", vol:0.13 },
    { f:NOTE.E6, t:0.5, d:0.9, type:"triangle", vol:0.09 },
    { f:NOTE.G6, t:0.5, d:0.9, type:"triangle", vol:0.08 },
    { f:NOTE.C5, t:0.5, d:0.9, type:"sawtooth", vol:0.05 },
  ]),
  // 連チャン：ピロリン
  chain: () => playTones(arp(["G5", "C6", "E6"], 0.09, 0.2, "square", 0.09)),
  // RUSH終了：下がる音
  end: () => playTones(arp(["G5", "E5", "C5", "G4"], 0.12, 0.22, "triangle", 0.1)),
  // ONにしたときの確認音
  ping: () => playTones([{ f:NOTE.C6, d:0.12, type:"triangle", vol:0.08 }]),
};

// 当たったときの紙吹雪（位置・色・速さをランダムに作る）
const CONFETTI_COLORS = ["#ff4444", "#ff8800", "#ffee00", "#44dd66", "#44aaff", "#aa44ff", "#ff44aa", "#ffffff"];
function makeConfetti(n) {
  return Array.from({ length:n }, () => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.4,
    dur: 1.1 + Math.random() * 1.0,
    w: 6 + Math.round(Math.random() * 5),
    h: 9 + Math.round(Math.random() * 7),
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
  }));
}

function SimPage({ setPage }) {
  const [soundOn, setSoundOn] = useState(true);
  const [vibOn, setVibOn] = useState(true);
  const canVibrate = typeof navigator !== "undefined" && "vibrate" in navigator;
  const [showSpec, setShowSpec] = useState(false);
  const [mid, setMid] = useState("mid");
  const [sim, setSim] = useState(INIT_SIM);
  const [msg, setMsg] = useState(null);
  const [msgKey, setMsgKey] = useState(0);
  const limit = COMPLETE_LIMIT;
  const m = SIM_MACHINES.find(x => x.id === mid);
  const complete = sim.balls >= limit;

  const resetAll = () => { setSim(INIT_SIM); setMsg(null); };
  const selectMachine = (id) => { setMid(id); setSim(INIT_SIM); setMsg(null); };

  const spin = (n) => {
    if (complete) return;
    const { st, events } = runSpins(sim, m, n);
    const newLogs = events.map(eventToLog).reverse();
    st.log = [...newLogs, ...sim.log].slice(0, 30);
    setSim(st);

    // 当たり・RUSH終了が出た時点で止まるので、events は最大でその1回転分
    const spun = st.total - sim.total;
    const hits = events.filter(e => e.type === "hit").length;
    const rushes = events.filter(e => e.type === "rush").length;
    const chainEv = events.find(e => e.type === "chain");
    const ended = events.find(e => e.type === "end");
    const gain = events.reduce((a, e) => a + (e.pay || 0), 0);
    const gainText = gain > 0 ? `・出玉+${gain.toLocaleString()}玉` : "";
    const hitEv = events.find(e => e.type === "hit");
    const hitWhen = hitEv ? `${hitEv.since}回転目で当たりました` : spun === 1 ? "当たりました" : `${spun}回転で当たりました`;
    let next;
    if (events.length === 0 && st.mode === "normal") {
      next = { big:"ハズレ", sub: spun === 1 ? "1回転しました" : `${spun}回転しましたが当たりませんでした`, color:"#ffffffbb" };
    } else if (events.length === 0) {
      next = { big:"RUSH継続中", sub:`${spun}回転　現在${st.chain}連`, color:"#ff8800" };
    } else if (hits > 0) {
      next = {
        big: rushes > 0 ? "🔥 大当たり！RUSH突入！" : `🎉 ${hitEv.label || "大当たり"}！`,
        sub: `${hitWhen}${gainText}`,
        color: rushes > 0 ? "#ff4444" : "#ffcc00",
        rainbow: true,
        confetti: makeConfetti(rushes > 0 ? 70 : 36),
      };
    } else if (chainEv) {
      next = { big:`🔥 ${chainEv.chain}連目！`, sub:`${hitWhen}${gainText}`, color:"#ff8800", rainbow: true, confetti: makeConfetti(30) };
    } else {
      next = { big:"RUSH終了", sub:`${ended.chain}連　RUSHで${ended.total.toLocaleString()}玉獲得`, color:"#ffffffdd" };
    }
    setMsg(next);
    setMsgKey(k => k + 1);

    // 当たったらスマホを振動（対応端末のみ。iPhoneのSafariは非対応）
    if (canVibrate && vibOn) {
      try {
        if (rushes > 0)      navigator.vibrate([300, 100, 300, 100, 500]); // RUSH突入
        else if (hits > 0)   navigator.vibrate([200, 100, 200]);           // 通常当たり
        else if (chainEv)    navigator.vibrate([150, 80, 150]);            // 連チャン
      } catch (e) { /* 振動できなくても無視 */ }
    }

    // 効果音（回転ボタンを押した操作の中で鳴らすので、スマホでも再生できる）
    if (soundOn) {
      if (rushes > 0)      SOUNDS.rush();
      else if (hits > 0)   SOUNDS.hit();
      else if (chainEv)    SOUNDS.chain();
      else if (ended)      SOUNDS.end();
    }
  };

  // 投資は通常時の回転のみ（RUSH中は玉が減らない想定）
  const money = Math.round(sim.normalSpins * BALLS_PER_SPIN * 4);
  const balance = sim.balls * 4 - money;
  const hitRate = sim.firstHits > 0 ? Math.round(sim.total / sim.firstHits) : null;

  return (
    <div style={{ maxWidth:480, margin:"0 auto", padding:"20px 20px 0" }}>
      <div style={{ marginBottom:16 }}>
        <h1 style={{ fontSize:20, fontWeight:900, margin:"0 0 8px", color:"#fff" }}>仮想台で確率を体感</h1>
        <p style={{ color:"#ffffffdd", fontSize:13, lineHeight:1.8, margin:0 }}>
          台を選んで回すだけ。確率通りに当たるのか、ハマるのかを無料で体感できます。実際のお金は一切かかりません。
        </p>
      </div>

      {/* 台選択 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
        {SIM_MACHINES.map(x => (
          <button key={x.id} onClick={() => selectMachine(x.id)} style={{
            textAlign:"left", padding:"12px 14px", borderRadius:14, cursor:"pointer",
            fontFamily:"'Noto Sans JP',sans-serif",
            background: mid === x.id ? x.color + "18" : "#ffffff08",
            border: mid === x.id ? `1px solid ${x.color}66` : "1px solid #ffffff11",
            color: mid === x.id ? x.color : "#ffffff66",
          }}>
            <div style={{ fontSize:14, fontWeight:900 }}>{x.name}</div>
            <div style={{ fontSize:11, opacity:0.8 }}>{x.sub}</div>
          </button>
        ))}
      </div>
      <div style={{ fontSize:11, color:"#ffffffbb", marginBottom:8, lineHeight:1.7 }}>{m.desc}</div>
      <button onClick={() => setShowSpec(v => !v)} style={{
        width:"100%", padding:"8px 0", borderRadius:12, fontSize:12, cursor:"pointer", marginBottom:12,
        fontFamily:"'Noto Sans JP',sans-serif",
        background: showSpec ? m.color + "14" : "#ffffff0f",
        border: showSpec ? `1px solid ${m.color}55` : "1px solid #ffffff22",
        color: showSpec ? m.color : "#ffffff77",
      }}>{showSpec ? "▲ スペックを閉じる" : "📋 この台のスペックを見る"}</button>
      {showSpec && (() => {
        const sp = specOf(m);
        const rows = [
          { label:"大当り確率", value: m.rateShow || `1/${m.rate}` },
          { label:"RUSH突入率", value: m.entryShow || `${Math.round(m.entry * 100)}%` },
          { label:"RUSH中の確率", value:`1/${m.stRate}` },
          { label:"RUSH回転数（ST）", value:`${m.stSpins}回転` },
          { label:"RUSH継続率", value:`約${Math.round(sp.p * 100)}%` },
          { label:"平均連チャン数", value:`約${sp.avgChain.toFixed(1)}連` },
          ...(m.entry < 1 ? [{ label:"通常当たりの出玉", value:payText(m.pay.normal) }] : []),
          { label:"RUSH突入時の出玉", value:payText(m.pay.entry.filter(x => x[2] !== "チャージ")) },
          { label:"RUSH中の出玉（1回）", value:payText(m.pay.chain) },
          { label:"1RUSHの期待出玉", value:`約${Math.round(sp.rushPay).toLocaleString()}玉` },
          { label:"初当たり1回の期待出玉", value:`約${Math.round(sp.perHit).toLocaleString()}玉` },
          { label:"ボーダー（等価・通常時）", value:`約${sp.border.toFixed(1)}回転/1000円` },
          { label:"理論回収率（1000円20回転）", value:`約${Math.round(sp.payback * 100)}%` },
        ];
        return (
          <div style={{ background:"#0f0f22", border:`1px solid ${m.color}33`, borderRadius:16, padding:"14px 18px", marginBottom:12 }}>
            <div style={{ fontSize:13, fontWeight:900, color:m.color, marginBottom:8 }}>{m.name}（{m.sub}）</div>
            {rows.map(({ label, value }) => (
              <div key={label} style={{ display:"flex", justifyContent:"space-between", gap:10, padding:"6px 0", borderBottom:"1px solid #ffffff08", fontSize:12 }}>
                <span style={{ color:"#ffffffbb" }}>{label}</span>
                <span style={{ color:"#fff", fontFamily:"'Zen Dots',monospace", textAlign:"right", fontSize:11 }}>{value}</span>
              </div>
            ))}
            <div style={{ fontSize:10, color:"#ffffffbb", marginTop:8, lineHeight:1.7 }}>
              ※ 仮想台の設定から計算した理論値です。実際の機種のスペックとは異なります。
            </div>
          </div>
        );
      })()}

      {/* 表示パネル（当たったときは揺れる・光る・紙吹雪） */}
      <div key={msg && msg.rainbow ? msgKey : "idle"} className={msg && msg.rainbow ? "shake" : undefined}>
      <div className={msg && msg.rainbow ? "rainbow-glow" : undefined} style={{
        position:"relative", overflow:"hidden",
        background:"linear-gradient(135deg,#0f0f22,#12121e)", border:`1px solid ${m.color}33`,
        borderRadius:20, padding:"20px", textAlign:"center", marginBottom:12, minHeight:150,
        display:"flex", flexDirection:"column", justifyContent:"center",
      }}>
        {msg && msg.rainbow && <div className="flash"/>}
        {msg && msg.confetti && msg.confetti.map((c, i) => (
          <span key={i} className="confetti-piece" style={{
            left:`${c.left}%`, width:c.w, height:c.h, background:c.color,
            animationDelay:`${c.delay}s`, animationDuration:`${c.dur}s`,
          }}/>
        ))}
        <div style={{ fontSize:11, color:"#ffffffbb", marginBottom:6 }}>
          {sim.mode === "rush" ? `RUSH中　${sim.chain}連　残りST ${sim.stLeft}回転　累計${sim.rushBalls.toLocaleString()}玉` : `通常時　現在 ${sim.since}回転`}
        </div>
        {msg ? (
          <div key={msgKey} className={msg.rainbow ? "bigpop" : "pop"}>
            <div className={msg.rainbow ? "rainbow-text" : undefined} style={{ fontSize: msg.rainbow ? 32 : 26, fontWeight:900, color:msg.color, textShadow: msg.rainbow || msg.color === "#ffffff55" ? "none" : `0 0 20px ${msg.color}88` }}>{msg.big}</div>
            <div style={{ fontSize:12, color:"#ffffffdd", marginTop:6 }}>{msg.sub}</div>
          </div>
        ) : (
          <div style={{ fontSize:14, color:"#ffffffbb" }}>下のボタンで回してみよう</div>
        )}
      </div>
      </div>

      {/* コンプリート（1日の出玉上限） */}
      <div style={{ background:"#0f0f22", border:"1px solid #ffcc0022", borderRadius:16, padding:"12px 16px", marginBottom:12 }}>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, marginBottom:6 }}>
          <span style={{ color:"#ffcc00aa" }}>🏆 コンプリートまで（1日の出玉上限）</span>
          <span style={{ color:"#fff", fontFamily:"'Zen Dots',monospace" }}>
            {Math.min(sim.balls, limit).toLocaleString()} / {limit.toLocaleString()}玉
          </span>
        </div>
        <div style={{ height:8, background:"#ffffff0f", borderRadius:99, overflow:"hidden", marginBottom:10 }}>
          <div style={{
            height:"100%", width:`${Math.min(100, sim.balls / limit * 100)}%`,
            background:"linear-gradient(90deg,#ffcc0066,#ffcc00)", boxShadow:"0 0 8px #ffcc0088", transition:"width 0.4s",
          }}/>
        </div>
        <div style={{ fontSize:10, color:"#ffffffbb", lineHeight:1.6 }}>
          実際のパチンコ店と同じ、1日の出玉上限（{limit.toLocaleString()}玉）です。届くと遊技終了になります。
        </div>
      </div>

      {complete && (
        <div className="pop" style={{
          background:"linear-gradient(135deg,#1a1508,#1a0f08)", border:"1px solid #ffcc0066",
          borderRadius:20, padding:"20px", textAlign:"center", marginBottom:12, boxShadow:"0 0 30px #ffcc0022",
        }}>
          <div style={{ fontSize:28, fontWeight:900, color:"#ffcc00", textShadow:"0 0 20px #ffcc0088" }}>🏆 コンプリート！</div>
          <div style={{ fontSize:12, color:"#ffffffdd", margin:"6px 0 14px" }}>
            出玉が上限（{limit.toLocaleString()}玉）に到達しました
          </div>
          {[
            { label:"台", value:`${m.name}（${m.sub}）` },
            { label:"総回転数", value:`${sim.total.toLocaleString()}回転` },
            { label:"総出玉", value:`${sim.balls.toLocaleString()}玉` },
            { label:"収支（概算）", value:`${balance >= 0 ? "+" : "−"}${Math.abs(balance).toLocaleString()}円` },
            { label:"最高連チャン", value: sim.maxChain ? `${sim.maxChain}連` : "-" },
            { label:"最大ハマり", value: sim.maxHama ? `${sim.maxHama}回転` : "-" },
          ].map(({ label, value }) => (
            <div key={label} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", borderBottom:"1px solid #ffffff10", fontSize:12 }}>
              <span style={{ color:"#ffffffcc" }}>{label}</span>
              <span style={{ color:"#fff", fontFamily:"'Zen Dots',monospace" }}>{value}</span>
            </div>
          ))}
          <button onClick={resetAll} style={{
            width:"100%", marginTop:14, padding:"13px 0", borderRadius:14, fontSize:15, fontWeight:900, cursor:"pointer",
            fontFamily:"'Noto Sans JP',sans-serif", color:"#fff", border:"none",
            background:"linear-gradient(135deg,#ff4444,#ff8800)", boxShadow:"0 4px 16px #ff444433",
          }}>リセットしてもう一度遊ぶ</button>
        </div>
      )}

      {/* 回すボタン */}
      <div style={{ display:"flex", gap:8, marginBottom:8 }}>
        {[1, 10, 100].map(n => (
          <button key={n} onClick={() => spin(n)} disabled={complete} style={{
            flex:1, padding:"14px 0", borderRadius:14, fontSize:15, fontWeight:900,
            cursor: complete ? "not-allowed" : "pointer",
            fontFamily:"'Noto Sans JP',sans-serif", border:"none",
            color: complete ? "#ffffff33" : "#fff",
            background: complete ? "#ffffff0f" : "linear-gradient(135deg,#ff4444,#ff8800)",
            boxShadow: complete ? "none" : "0 4px 16px #ff444433",
          }}>{n}回転</button>
        ))}
      </div>
      <div style={{ fontSize:11, color:"#ffffffbb", textAlign:"center", marginBottom:8 }}>
        10・100回転は、当たりが出たらそこで止まります
      </div>
      <div style={{ display:"flex", justifyContent:"center", gap:8, marginBottom:8, flexWrap:"wrap" }}>
        <button onClick={() => { const next = !soundOn; setSoundOn(next); if (next) SOUNDS.ping(); }} style={{
          padding:"5px 14px", borderRadius:99, fontSize:11, cursor:"pointer",
          fontFamily:"'Noto Sans JP',sans-serif",
          background: soundOn ? "#ffcc0014" : "#ffffff08",
          border: soundOn ? "1px solid #ffcc0055" : "1px solid #ffffff11",
          color: soundOn ? "#ffcc00" : "#ffffff55",
        }}>🔊 音：{soundOn ? "ON" : "OFF"}</button>
        {canVibrate && (
          <button onClick={() => setVibOn(v => !v)} style={{
            padding:"5px 14px", borderRadius:99, fontSize:11, cursor:"pointer",
            fontFamily:"'Noto Sans JP',sans-serif",
            background: vibOn ? "#ffcc0014" : "#ffffff08",
            border: vibOn ? "1px solid #ffcc0055" : "1px solid #ffffff11",
            color: vibOn ? "#ffcc00" : "#ffffff55",
          }}>📳 振動：{vibOn ? "ON" : "OFF"}</button>
        )}
      </div>
      <button onClick={() => { setSim(INIT_SIM); setMsg(null); }} style={{
        width:"100%", padding:"9px 0", borderRadius:12, fontSize:12, cursor:"pointer", marginBottom:14,
        background:"#ffffff0f", border:"1px solid #ffffff22", color:"#ffffffcc", fontFamily:"'Noto Sans JP',sans-serif",
      }}>リセット</button>

      {/* 成績 */}
      <div style={{ background:"#0f0f22", border:"1px solid #ffffff0f", borderRadius:16, padding:"16px 20px", marginBottom:12 }}>
        <div style={{ fontSize:11, color:"#ffffffbb", letterSpacing:2, marginBottom:10 }}>成績</div>
        {[
          { label:"総回転数", value:`${sim.total.toLocaleString()}回転` },
          { label:"投資（通常時・1000円20回転）", value:`約${money.toLocaleString()}円` },
          { label:"総出玉", value:`${sim.balls.toLocaleString()}玉` },
          { label:"収支（概算）", value:`${balance >= 0 ? "+" : "−"}${Math.abs(balance).toLocaleString()}円`, color: sim.total === 0 ? null : balance >= 0 ? "#44ddaa" : "#ff6666" },
          { label:"最高RUSH出玉", value: sim.maxRush ? `${sim.maxRush.toLocaleString()}玉` : "-" },
          { label:"大当たり回数", value:`${sim.firstHits}回` },
          { label:"実際の初当たり確率", value: hitRate ? `1/${hitRate}（設定 1/${m.rate}）` : "-" },
          { label:"RUSH突入回数", value:`${sim.rushIn}回` },
          { label:"最高連チャン", value: sim.maxChain ? `${sim.maxChain}連` : "-" },
          { label:"最大ハマり", value: sim.maxHama ? `${sim.maxHama}回転` : "-" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #ffffff08", fontSize:12 }}>
            <span style={{ color:"#ffffffbb" }}>{label}</span>
            <span style={{ color: color || "#fff", fontFamily:"'Zen Dots',monospace" }}>{value}</span>
          </div>
        ))}
      </div>

      {/* 履歴 */}
      {sim.log.length > 0 && (
        <div style={{ background:"#0f0f22", border:"1px solid #ffffff0f", borderRadius:16, padding:"16px 20px", marginBottom:12 }}>
          <div style={{ fontSize:11, color:"#ffffffbb", letterSpacing:2, marginBottom:10 }}>履歴（新しい順）</div>
          {sim.log.map((l, i) => (
            <div key={i} style={{ fontSize:12, color:l.color, padding:"4px 0" }}>{l.text}</div>
          ))}
        </div>
      )}

      <div style={{ background:"#ffffff08", border:"1px solid #ffffff11", borderRadius:12, padding:"12px 16px", fontSize:11, color:"#ffffffbb", lineHeight:1.8, marginBottom:14 }}>
        ※ 出玉・収支は4円パチ（1000円＝250玉・通常時1000円20回転・RUSH中は玉が減らない・等価交換）で計算した概算で、出玉数は仮の数値です。実際の機種の出玉・収支とは異なります。<br/>
        ※ このシミュレーターは確率を体感するためのもので、実在の機種・メーカーとは関係ありません。現金や景品の獲得はできません。ギャンブル等依存症に関するご相談は各都道府県の相談窓口をご利用ください。
      </div>

      <div style={{ textAlign:"center", padding:"10px 0 40px" }}>
        <button onClick={()=>setPage("calc")} style={{
          display:"inline-block", background:"linear-gradient(135deg,#ff4444,#ff8800)",
          color:"#fff", fontWeight:700, fontSize:15, padding:"14px 40px", borderRadius:14,
          border:"none", cursor:"pointer", boxShadow:"0 4px 20px #ff444444",
        }}>🎰 確率計算ツールを使う</button>
      </div>
    </div>
  );
}

function Footer({ setPage }) {
  return (
    <div style={{ borderTop:"1px solid #ffffff08", padding:"16px 20px", marginTop:20 }}>
      <div style={{ display:"flex", justifyContent:"center", gap:20, flexWrap:"wrap" }}>
        {[
          { label:"仮想台で遊ぶ", page:"sim" },
          { label:"用語集", page:"glossary" },
          { label:"スペック解説", page:"spec" },
          { label:"プライバシーポリシー", page:"privacy" },
        ].map(({ label, page }) => (
          <button key={page} onClick={() => setPage(page)} style={{
            background:"none", border:"none", color:"#ffffffbb", fontSize:11,
            cursor:"pointer", textDecoration:"underline", fontFamily:"'Noto Sans JP',sans-serif",
          }}>{label}</button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("calc");

  // ページを切り替えたら一番上までスクロールする
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <div style={{ minHeight:"100vh", background:"#07070f", color:"#e8e8f0", fontFamily:"'Noto Sans JP',sans-serif", paddingBottom:60 }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;900&family=Zen+Dots&display=swap" rel="stylesheet"/>
      <style>{`input[type=range]{-webkit-appearance:none;appearance:none}*{box-sizing:border-box}@keyframes rainbow{0%{color:#ff4444}14%{color:#ff8800}28%{color:#ffcc00}42%{color:#44ddaa}57%{color:#44aaff}71%{color:#aa44ff}85%{color:#ff44aa}100%{color:#ff4444}}.rainbow-btn{animation:rainbow 3s linear infinite}@keyframes pop{0%{transform:scale(.8);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1)}}.pop{animation:pop .35s ease-out}@keyframes rainbowText{0%{background-position:0% 50%}100%{background-position:200% 50%}}.rainbow-text{background:linear-gradient(90deg,#ff4444,#ff8800,#ffee00,#44dd66,#44aaff,#aa44ff,#ff44aa,#ff4444);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:rainbowText 1.5s linear infinite;filter:drop-shadow(0 0 8px #ffffff44)}@keyframes rainbowGlow{0%{border-color:#ff4444;box-shadow:0 0 24px #ff444466}17%{border-color:#ff8800;box-shadow:0 0 24px #ff880066}33%{border-color:#ffee00;box-shadow:0 0 24px #ffee0066}50%{border-color:#44dd66;box-shadow:0 0 24px #44dd6666}67%{border-color:#44aaff;box-shadow:0 0 24px #44aaff66}83%{border-color:#aa44ff;box-shadow:0 0 24px #aa44ff66}100%{border-color:#ff4444;box-shadow:0 0 24px #ff444466}}.rainbow-glow{animation:rainbowGlow 2s linear infinite}@keyframes confetti{0%{transform:translateY(-20px) rotate(0deg);opacity:1}100%{transform:translateY(230px) rotate(720deg);opacity:0}}.confetti-piece{position:absolute;top:0;border-radius:2px;pointer-events:none;opacity:0;animation-name:confetti;animation-timing-function:ease-in;animation-fill-mode:forwards}@keyframes flash{0%{opacity:.6}100%{opacity:0}}.flash{position:absolute;inset:0;background:#fff;pointer-events:none;animation:flash .45s ease-out forwards}@keyframes shake{0%,100%{transform:translate(0,0)}10%{transform:translate(-6px,2px)}20%{transform:translate(6px,-3px)}30%{transform:translate(-5px,-2px)}40%{transform:translate(5px,3px)}50%{transform:translate(-4px,1px)}60%{transform:translate(4px,-2px)}70%{transform:translate(-2px,2px)}80%{transform:translate(2px,-1px)}}.shake{animation:shake .5s ease-in-out}@keyframes bigpop{0%{transform:scale(.3);opacity:0}50%{transform:scale(1.3)}70%{transform:scale(.95)}100%{transform:scale(1);opacity:1}}.bigpop{animation:bigpop .6s ease-out}@media (prefers-reduced-motion:reduce){.confetti-piece,.flash,.shake,.bigpop{animation:none}.confetti-piece{display:none}}`}</style>
      <Header page={page} setPage={setPage}/>
      {page === "calc" && <CalcPage setPage={setPage}/>}
      {page === "guide" && <GuidePage setPage={setPage}/>}
      {page === "glossary" && <GlossaryPage setPage={setPage}/>}
      {page === "spec" && <SpecPage setPage={setPage}/>}
      {page === "sim" && <SimPage setPage={setPage}/>}
      {page === "privacy" && <PrivacyPage setPage={setPage}/>}
      <Footer setPage={setPage}/>
    </div>
  );
}
