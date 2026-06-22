import React,{useState,useEffect,useCallback}from"react";
import{motion,AnimatePresence}from"framer-motion";
import{LayoutDashboard,Wifi,Phone,Tv,ArrowUpRight,RefreshCw,Settings,Key,Copy,CheckCheck,ChevronRight,TrendingUp,AlertCircle,Clock,CheckCircle2,XCircle,Eye,EyeOff,LogOut,Menu,X,Zap,BarChart3,Activity,Wallet,ArrowRight,Shield,Loader2,Search,Download,ArrowLeft,Building2,Info,Lock,Mail,User,Phone as PhoneIcon,Briefcase}from"lucide-react";
import{fetchDashboard,fetchTransactions,fetchPlans,buyData,buyAirtime,buyCable,updatePricing,fetchBalance,getApiKeys,rotateApiKey,resellerLogin,resellerLogout,resellerRegister,resellerForgotPassword,resellerResetPassword}from"../api/resellerApi.js";
import{useResellerAuth}from"../context/ResellerAuthContext.jsx";

const S=`
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=IBM+Plex+Mono:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');
:root{--ink:#0A0A0A;--ink2:#111111;--ink3:#1A1A1A;--ink4:#242424;--line:rgba(255,255,255,0.06);--line2:rgba(255,255,255,0.11);--line3:rgba(255,255,255,0.18);--amber:#F5A623;--amber2:#FFB84D;--amber-d:rgba(245,166,35,0.12);--amber-g:rgba(245,166,35,0.22);--lime:#A3E635;--lime-d:rgba(163,230,53,0.12);--red:#FF4444;--red-d:rgba(255,68,68,0.12);--sky:#38BDF8;--sky-d:rgba(56,189,248,0.12);--purple:#C084FC;--purple-d:rgba(192,132,252,0.12);--snow:#F5F5F0;--mist:#8A8A82;--fog:#4A4A42;--mono:'IBM Plex Mono',monospace;--sans:'Space Grotesk',sans-serif;--r:6px;--r2:10px;--r3:16px;}
.pw *{box-sizing:border-box;margin:0;padding:0;}.pw a{text-decoration:none;color:inherit;}.pw button{cursor:pointer;font-family:var(--sans);}
.pw{background:var(--ink);color:var(--snow);font-family:var(--sans);font-size:14px;min-height:100vh;display:flex;overflow:hidden;position:relative;}
.pw::before{content:'';position:fixed;top:-200px;left:-100px;width:600px;height:600px;background:radial-gradient(ellipse,rgba(245,166,35,0.055) 0%,transparent 65%);pointer-events:none;z-index:0;}
.pw::after{content:'';position:fixed;bottom:-200px;right:-100px;width:500px;height:500px;background:radial-gradient(ellipse,rgba(56,189,248,0.04) 0%,transparent 65%);pointer-events:none;z-index:0;}
.side{width:240px;flex-shrink:0;background:var(--ink2);border-right:1px solid var(--line2);display:flex;flex-direction:column;position:relative;z-index:10;}
.side-brand{padding:24px 20px;border-bottom:1px solid var(--line2);display:flex;align-items:center;gap:12px;}
.bmark{width:38px;height:38px;background:var(--amber);border-radius:var(--r);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.bmark svg{color:var(--ink);}
.bname{font-size:16px;font-weight:700;color:var(--snow);letter-spacing:-0.3px;}
.bname span{color:var(--amber);}
.btag{font-family:var(--mono);font-size:9px;color:var(--fog);letter-spacing:1.5px;text-transform:uppercase;margin-top:1px;}
.snav{flex:1;padding:16px 12px;display:flex;flex-direction:column;gap:2px;overflow-y:auto;}
.snav::-webkit-scrollbar{width:3px;}.snav::-webkit-scrollbar-thumb{background:var(--line2);}
.nsec{font-family:var(--mono);font-size:9px;color:var(--fog);letter-spacing:2px;text-transform:uppercase;padding:12px 10px 6px;}
.nbtn{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r2);border:1px solid transparent;background:transparent;color:var(--mist);font-size:13.5px;font-weight:500;transition:all 0.14s;width:100%;text-align:left;}
.nbtn:hover{background:var(--ink3);color:var(--snow);}
.nbtn.on{background:var(--amber-d);border-color:rgba(245,166,35,0.25);color:var(--amber);font-weight:600;}
.nbtn svg{flex-shrink:0;opacity:0.7;}.nbtn.on svg{color:var(--amber);opacity:1;}
.ndiv{height:1px;background:var(--line);margin:8px 12px;}
.sfoot{padding:14px 12px;border-top:1px solid var(--line2);}
.urow{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r2);background:var(--ink3);border:1px solid var(--line);}
.uavt{width:30px;height:30px;border-radius:var(--r);background:var(--amber);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:var(--ink);flex-shrink:0;}
.uname{font-size:12.5px;font-weight:600;color:var(--snow);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;}
.uemail{font-size:10px;color:var(--fog);}
.udot{width:7px;height:7px;border-radius:50%;background:var(--lime);flex-shrink:0;animation:blink 2.2s ease infinite;}
.udot.pend{background:var(--amber);}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
.main{flex:1;display:flex;flex-direction:column;overflow:hidden;min-width:0;position:relative;z-index:1;}
.topbar{height:60px;background:var(--ink2);border-bottom:1px solid var(--line2);display:flex;align-items:center;justify-content:space-between;padding:0 24px;flex-shrink:0;}
.tleft{display:flex;align-items:center;gap:14px;}
.ptitle{font-size:17px;font-weight:700;color:var(--snow);letter-spacing:-0.3px;}
.psub{font-family:var(--mono);font-size:11px;color:var(--fog);margin-top:1px;}
.tright{display:flex;align-items:center;gap:10px;}
.schip{display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:var(--r);border:1px solid var(--line2);background:var(--ink3);font-family:var(--mono);font-size:11px;color:var(--mist);}
.content{flex:1;overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:20px;}
.content::-webkit-scrollbar{width:3px;}.content::-webkit-scrollbar-thumb{background:var(--line2);}
.card{background:var(--ink2);border:1px solid var(--line2);border-radius:var(--r3);}
.cp{padding:22px;}
.ctitle{font-size:13px;font-weight:700;color:var(--snow);letter-spacing:-0.2px;}
.csub{font-family:var(--mono);font-size:11px;color:var(--fog);margin-top:3px;}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;}
@media(max-width:1100px){.stats{grid-template-columns:repeat(2,1fr);}}
@media(max-width:600px){.stats{grid-template-columns:1fr;}}
.stat{background:var(--ink2);border:1px solid var(--line2);border-radius:var(--r3);padding:20px;position:relative;overflow:hidden;transition:border-color 0.2s;}
.stat:hover{border-color:var(--line3);}
.sacc{position:absolute;top:0;left:0;width:100%;height:2px;border-radius:2px 2px 0 0;}
.sico{width:34px;height:34px;border-radius:var(--r);display:flex;align-items:center;justify-content:center;margin-bottom:16px;}
.slbl{font-family:var(--mono);font-size:10px;color:var(--fog);letter-spacing:1.2px;text-transform:uppercase;margin-bottom:8px;}
.sval{font-family:var(--mono);font-size:26px;font-weight:600;color:var(--snow);letter-spacing:-1px;line-height:1;margin-bottom:10px;}
.smeta{font-family:var(--mono);font-size:11px;color:var(--fog);}
.badge{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:4px;font-family:var(--mono);font-size:10px;font-weight:500;letter-spacing:0.5px;text-transform:uppercase;}
.badge.success{background:var(--lime-d);color:var(--lime);border:1px solid rgba(163,230,53,0.2);}
.badge.failed{background:var(--red-d);color:var(--red);border:1px solid rgba(255,68,68,0.2);}
.badge.pending{background:var(--amber-d);color:var(--amber);border:1px solid rgba(245,166,35,0.2);}
.badge.processing{background:var(--sky-d);color:var(--sky);border:1px solid rgba(56,189,248,0.2);}
.btn{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:var(--r2);font-size:13.5px;font-weight:600;border:none;transition:all 0.15s;font-family:var(--sans);white-space:nowrap;}
.ba{background:var(--amber);color:var(--ink);}
.ba:hover:not(:disabled){background:var(--amber2);transform:translateY(-1px);box-shadow:0 6px 20px var(--amber-g);}
.ba:disabled{opacity:0.45;cursor:not-allowed;}
.bg{background:var(--ink3);color:var(--snow);border:1px solid var(--line2);}
.bg:hover{background:var(--ink4);border-color:var(--line3);}
.bdanger{background:var(--red-d);color:var(--red);border:1px solid rgba(255,68,68,0.2);}
.bdanger:hover{background:rgba(255,68,68,0.2);}
.bsm{padding:6px 12px;font-size:12.5px;}
.bxs{padding:4px 9px;font-size:12px;border-radius:var(--r);}
.bfull{width:100%;justify-content:center;}
.field{display:flex;flex-direction:column;gap:6px;}
.lbl{font-family:var(--mono);font-size:10.5px;color:var(--mist);letter-spacing:0.8px;text-transform:uppercase;}
.inp{background:var(--ink3);border:1.5px solid var(--line2);border-radius:var(--r2);padding:10px 13px;font-size:14px;font-family:var(--sans);color:var(--snow);width:100%;outline:none;transition:border-color 0.18s;}
.inp:focus{border-color:rgba(245,166,35,0.45);}
.inp::placeholder{color:var(--fog);}
.inpm{font-family:var(--mono);font-size:13px;letter-spacing:0.5px;}
.twrap{overflow-x:auto;border-radius:var(--r3);border:1px solid var(--line2);}
.tbl{width:100%;border-collapse:collapse;min-width:600px;}
.tbl th{padding:11px 14px;font-family:var(--mono);font-size:10px;color:var(--fog);letter-spacing:1.2px;text-transform:uppercase;text-align:left;border-bottom:1px solid var(--line2);background:var(--ink2);white-space:nowrap;}
.tbl td{padding:13px 14px;font-size:13px;border-bottom:1px solid rgba(255,255,255,0.03);color:var(--snow);}
.tbl tbody tr{transition:background 0.12s;}.tbl tbody tr:hover{background:rgba(255,255,255,0.025);}
.tbl tbody tr:last-child td{border-bottom:none;}
.nets{display:flex;gap:8px;flex-wrap:wrap;}
.net{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:var(--r2);border:1.5px solid var(--line2);background:var(--ink3);color:var(--mist);font-size:13px;font-weight:500;transition:all 0.15s;}
.net:hover{border-color:var(--line3);color:var(--snow);}
.net.on{border-color:rgba(245,166,35,0.5);background:var(--amber-d);color:var(--amber);font-weight:600;}
.net img{width:20px;height:20px;border-radius:50%;}
.planrow{padding:13px 15px;border-radius:var(--r2);border:1.5px solid var(--line);background:var(--ink3);cursor:pointer;display:flex;justify-content:space-between;align-items:center;transition:all 0.14s;}
.planrow:hover{border-color:var(--line3);}.planrow.on{border-color:rgba(245,166,35,0.5);background:var(--amber-d);}
.pname{font-size:13.5px;font-weight:600;}.planrow.on .pname{color:var(--amber);}
.pvld{font-family:var(--mono);font-size:11px;color:var(--fog);margin-top:2px;}
.pprice{font-family:var(--mono);font-size:15px;font-weight:600;color:var(--amber);text-align:right;}
.pbase{font-family:var(--mono);font-size:10px;color:var(--fog);margin-top:2px;}
.achips{display:flex;gap:6px;flex-wrap:wrap;}
.achip{padding:6px 13px;border-radius:var(--r);border:1.5px solid var(--line2);background:var(--ink3);color:var(--mist);font-family:var(--mono);font-size:12px;transition:all 0.14s;}
.achip:hover{border-color:var(--line3);color:var(--snow);}.achip.on{border-color:rgba(245,166,35,0.5);background:var(--amber-d);color:var(--amber);font-weight:600;}
.prog{height:4px;background:var(--ink3);border-radius:4px;overflow:hidden;}
.progf{height:100%;border-radius:4px;transition:width 0.7s cubic-bezier(.4,0,.2,1);}
.kcode{background:var(--ink);border:1px solid var(--line2);border-radius:var(--r2);padding:14px 16px;font-family:var(--mono);font-size:11.5px;color:var(--amber2);word-break:break-all;line-height:1.8;}
.toasts{position:fixed;top:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:8px;pointer-events:none;}
.toast{display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:var(--r2);font-size:13px;font-weight:500;pointer-events:all;max-width:340px;box-shadow:0 12px 40px rgba(0,0,0,0.5);backdrop-filter:blur(16px);border:1px solid;}
.toast.success{background:rgba(163,230,53,0.1);border-color:rgba(163,230,53,0.25);color:var(--lime);}
.toast.error{background:rgba(255,68,68,0.1);border-color:rgba(255,68,68,0.25);color:var(--red);}
.toast.info{background:rgba(245,166,35,0.1);border-color:rgba(245,166,35,0.25);color:var(--amber);}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,0.75);backdrop-filter:blur(8px);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;}
.modal{background:var(--ink2);border:1px solid var(--line3);border-radius:var(--r3);padding:28px;width:100%;max-width:480px;max-height:90vh;overflow-y:auto;}
.mtitle{font-size:18px;font-weight:700;color:var(--snow);letter-spacing:-0.3px;margin-bottom:6px;}
.msub{font-family:var(--mono);font-size:11.5px;color:var(--fog);line-height:1.7;margin-bottom:22px;}
.skel{background:linear-gradient(90deg,var(--ink3) 25%,rgba(255,255,255,0.04) 50%,var(--ink3) 75%);background-size:200% 100%;animation:shimmer 1.5s infinite;border-radius:var(--r);}
@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
.empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:56px 20px;color:var(--fog);gap:10px;text-align:center;}
.empty svg{opacity:0.25;}
.chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;}
.chips::-webkit-scrollbar{display:none;}
.chip{padding:6px 13px;border-radius:var(--r);border:1.5px solid var(--line2);background:var(--ink3);color:var(--mist);font-family:var(--mono);font-size:11px;white-space:nowrap;flex-shrink:0;transition:all 0.14s;}
.chip:hover{border-color:var(--line3);color:var(--snow);}.chip.on{border-color:rgba(245,166,35,0.5);background:var(--amber-d);color:var(--amber);font-weight:600;}
.result{border-radius:var(--r3);padding:18px 20px;display:flex;flex-direction:column;gap:8px;border:1px solid;}
.result.ok{background:rgba(163,230,53,0.06);border-color:rgba(163,230,53,0.2);}
.result.err{background:rgba(255,68,68,0.06);border-color:rgba(255,68,68,0.2);}
.summ{background:var(--ink3);border-radius:var(--r2);padding:14px 16px;display:flex;flex-direction:column;gap:9px;}
.srow{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;}
.srow span:first-child{color:var(--fog);}.srow span:last-child{font-weight:600;font-family:var(--mono);}
.ham{display:none;}
@media(max-width:900px){.side{position:fixed;inset:0 auto 0 0;transform:translateX(-100%);transition:transform 0.25s;z-index:200;}.side.open{transform:translateX(0);}.mobov{display:block!important;}.ham{display:flex;}}
.mobov{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:199;}
.pw ::-webkit-scrollbar{width:3px;height:3px;}.pw ::-webkit-scrollbar-thumb{background:var(--line2);border-radius:2px;}
.pccard{background:var(--ink2);border:1px solid var(--line2);border-radius:var(--r3);padding:20px;display:flex;flex-direction:column;gap:16px;}
.pcshead{display:flex;align-items:center;gap:12px;}
.pcico{width:38px;height:38px;border-radius:var(--r);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.pcprev{background:var(--ink3);border-radius:var(--r);padding:10px 13px;font-family:var(--mono);font-size:11.5px;color:var(--fog);line-height:1.6;}
.kcard{background:var(--ink2);border:1px solid var(--line2);border-radius:var(--r3);padding:20px;display:flex;flex-direction:column;gap:16px;}
.krow{display:flex;align-items:center;gap:8px;}
.kval{flex:1;background:var(--ink);border:1px solid var(--line2);border-radius:var(--r);padding:10px 13px;font-family:var(--mono);font-size:11px;color:var(--amber2);word-break:break-all;line-height:1.5;}
.vacard{background:linear-gradient(135deg,rgba(245,166,35,0.08),rgba(245,166,35,0.03));border:1px solid rgba(245,166,35,0.25);border-radius:var(--r3);padding:22px;}
.varow{display:flex;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid var(--line);font-size:13px;}
.varow:last-child{border-bottom:none;}
@media(max-width:900px){.content{padding:16px;padding-bottom:80px;}.topbar{padding:0 16px;}.stats{grid-template-columns:1fr 1fr;}}
@media(max-width:480px){.stats{grid-template-columns:1fr;}}
@keyframes spin{to{transform:rotate(360deg)}}.spin{animation:spin .9s linear infinite;}
.awrap{min-height:100vh;background:var(--ink);display:flex;align-items:center;justify-content:center;padding:20px;font-family:var(--sans);position:relative;overflow:hidden;}
.awrap::before{content:'';position:absolute;top:-200px;left:50%;transform:translateX(-50%);width:700px;height:400px;background:radial-gradient(ellipse,rgba(245,166,35,0.07) 0%,transparent 65%);pointer-events:none;}
.agrid{width:100%;max-width:440px;display:flex;flex-direction:column;position:relative;}
.alogo{display:flex;flex-direction:column;align-items:center;gap:14px;margin-bottom:28px;}
.amark{width:52px;height:52px;background:var(--amber);border-radius:var(--r2);display:flex;align-items:center;justify-content:center;}
.acard{background:var(--ink2);border:1px solid var(--line3);border-radius:var(--r3);padding:32px;}
.tabbar{display:flex;background:var(--ink3);border-radius:var(--r2);padding:3px;gap:3px;margin-bottom:24px;}
.tab{flex:1;padding:9px;border-radius:var(--r);border:none;font-family:var(--sans);font-size:13px;font-weight:600;transition:all 0.15s;background:transparent;color:var(--fog);}
.tab.on{background:var(--ink2);color:var(--snow);box-shadow:0 1px 4px rgba(0,0,0,0.3);}
.ebox{display:flex;align-items:flex-start;gap:8px;padding:10px 13px;background:var(--red-d);border:1px solid rgba(255,68,68,0.2);border-radius:var(--r2);color:var(--red);font-size:12.5px;margin-bottom:16px;}
.sbox{display:flex;align-items:flex-start;gap:8px;padding:10px 13px;background:var(--lime-d);border:1px solid rgba(163,230,53,0.2);border-radius:var(--r2);color:var(--lime);font-size:12.5px;margin-bottom:16px;}
.iico{position:relative;}.iico input{padding-left:38px!important;}
.iicoEl{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--fog);pointer-events:none;}
.ieye{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--fog);cursor:pointer;display:flex;padding:0;}
`;

const fmt=n=>Number(n||0).toLocaleString("en-NG",{minimumFractionDigits:2});
const fmtS=n=>{const v=Number(n||0);if(v>=1e6)return`₦${(v/1e6).toFixed(1)}M`;if(v>=1000)return`₦${(v/1000).toFixed(1)}K`;return`₦${v.toLocaleString()}`;};
const fmtDate=d=>new Date(d).toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"});
const fmtTime=d=>new Date(d).toLocaleTimeString("en-NG",{hour:"2-digit",minute:"2-digit"});
const Sk=({w,h,style})=><div className="skel" style={{width:w||"100%",height:h||14,...style}}/>;

let _tid=0;
function useToast(){
  const[ts,set]=useState([]);
  const add=useCallback((msg,type="info")=>{const id=++_tid;set(p=>[...p,{id,msg,type}]);setTimeout(()=>set(p=>p.filter(t=>t.id!==id)),4200);},[]);
  const rm=useCallback(id=>set(p=>p.filter(t=>t.id!==id)),[]);
  return{toasts:ts,toast:add,rmToast:rm};
}
function Toasts({toasts,rmToast}){
  return(
    <div className="toasts">
      <AnimatePresence>
        {toasts.map(t=>(
          <motion.div key={t.id} className={`toast ${t.type}`} initial={{opacity:0,x:50,scale:.9}} animate={{opacity:1,x:0,scale:1}} exit={{opacity:0,x:50,scale:.9}} transition={{duration:.2}}>
            {t.type==="success"?<CheckCircle2 size={14}/>:t.type==="error"?<AlertCircle size={14}/>:<Info size={14}/>}
            <span style={{flex:1}}>{t.msg}</span>
            <button onClick={()=>rmToast(t.id)} style={{background:"none",border:"none",color:"inherit",display:"flex",padding:0}}><X size={12}/></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function Bdg({status}){
  const m={success:{i:<CheckCircle2 size={9}/>,l:"Success"},failed:{i:<XCircle size={9}/>,l:"Failed"},pending:{i:<Clock size={9}/>,l:"Pending"},processing:{i:<Loader2 size={9} className="spin"/>,l:"Processing"}};
  const d=m[status]||m.pending;
  return<span className={`badge ${status}`}>{d.i} {d.l}</span>;
}

// ── Auth Page ─────────────────────────────────────────────────
function AuthPage(){
  const{login}=useResellerAuth();
  const[mode,setMode]=useState("login");
  const[loading,setLoading]=useState(false);
  const[error,setError]=useState("");
  const[success,setSuccess]=useState("");
  const[showPw,setShowPw]=useState(false);
  const[showCPw,setShowCPw]=useState(false);
  const[lf,setLf]=useState({email:"",password:""});
  const[rf,setRf]=useState({businessName:"",ownerName:"",email:"",phone:"",password:"",confirmPassword:""});
  const[fp,setFp]=useState({email:""});
  const[rp,setRp]=useState({email:"",otp:"",newPassword:"",confirm:""});
  const clr=()=>{setError("");setSuccess("");};

  const onLogin=async e=>{
    e.preventDefault();clr();
    if(!lf.email||!lf.password){setError("Email and password required.");return;}
    setLoading(true);
    const{data,error:err}=await resellerLogin(lf.email,lf.password);
    setLoading(false);
    if(err){setError(err);return;}
    login(data.reseller,data.token);
  };

  const onRegister=async e=>{
    e.preventDefault();clr();
    if(rf.password!==rf.confirmPassword){setError("Passwords do not match.");return;}
    if(rf.password.length<8){setError("Password must be at least 8 characters.");return;}
    setLoading(true);
    const{data,error:err}=await resellerRegister({businessName:rf.businessName,ownerName:rf.ownerName,email:rf.email,phone:rf.phone,password:rf.password});
    setLoading(false);
    if(err){setError(err);return;}
    login(data.reseller,data.token);
  };

  const onForgot=async e=>{
    e?.preventDefault();clr();
    if(!fp.email){setError("Email required.");return;}
    setLoading(true);
    const{error:err}=await resellerForgotPassword(fp.email);
    setLoading(false);
    if(err){setError(err);return;}
    setRp(p=>({...p,email:fp.email}));
    setSuccess("OTP sent! Check your email. It expires in 10 minutes.");
    setMode("reset");
  };

  const onReset=async e=>{
    e.preventDefault();clr();
    if(rp.newPassword!==rp.confirm){setError("Passwords do not match.");return;}
    if(rp.newPassword.length<8){setError("Password must be at least 8 characters.");return;}
    setLoading(true);
    const{error:err}=await resellerResetPassword(rp.email,rp.otp,rp.newPassword);
    setLoading(false);
    if(err){setError(err);return;}
    setSuccess("Password reset successfully. You can now sign in.");
    setMode("login");
  };

  const Field=({icon,label,type,ph,val,onChange,toggle,showTg})=>(
    <div className="field">
      <label className="lbl">{label}</label>
      <div className="iico" style={{position:"relative"}}>
        {icon&&<span className="iicoEl">{icon}</span>}
        <input className={`inp${icon?" ":""}`} style={icon?{paddingLeft:38}:{}} type={type||"text"} placeholder={ph} value={val} onChange={onChange} autoComplete="off"/>
        {toggle&&<button type="button" className="ieye" onClick={toggle}>{showTg?<EyeOff size={14}/>:<Eye size={14}/>}</button>}
      </div>
    </div>
  );

  return(
    <div className="awrap">
      <style>{S}</style>
      <motion.div className="agrid" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.45}}>
        <div className="alogo">
          <div className="amark"><Zap size={24} color="var(--ink)" strokeWidth={2.5}/></div>
          <div style={{textAlign:"center"}}>
            <p style={{fontFamily:"var(--sans)",fontSize:22,fontWeight:700,color:"var(--snow)",letterSpacing:"-0.5px"}}>Pay<span style={{color:"var(--amber)"}}>Star</span></p>
            <p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",letterSpacing:"2px",textTransform:"uppercase",marginTop:4}}>Reseller Portal</p>
          </div>
        </div>
        <div className="acard" style={{display:"flex",flexDirection:"column",gap:0}}>
          {(mode==="login"||mode==="register")&&(
            <div className="tabbar">
              {["login","register"].map(m=>(
                <button key={m} className={`tab ${mode===m?"on":""}`} onClick={()=>{setMode(m);clr();}}>
                  {m==="login"?"Sign In":"Create Account"}
                </button>
              ))}
            </div>
          )}
          {(mode==="forgot"||mode==="reset")&&(
            <button onClick={()=>{setMode("login");clr();}} style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:"var(--mist)",fontSize:12,fontFamily:"var(--mono)",marginBottom:18,padding:0}}>
              <ArrowLeft size={13}/> Back to Sign In
            </button>
          )}
          {error&&<div className="ebox"><AlertCircle size={13} style={{flexShrink:0,marginTop:1}}/><span>{error}</span></div>}
          {success&&<div className="sbox"><CheckCircle2 size={13} style={{flexShrink:0,marginTop:1}}/><span>{success}</span></div>}

          {mode==="login"&&(
            <form onSubmit={onLogin} style={{display:"flex",flexDirection:"column",gap:14}}>
              <Field icon={<Mail size={14}/>} label="Email Address" type="email" ph="you@business.com" val={lf.email} onChange={e=>setLf(p=>({...p,email:e.target.value}))}/>
              <Field icon={<Lock size={14}/>} label="Password" type={showPw?"text":"password"} ph="Your password" val={lf.password} onChange={e=>setLf(p=>({...p,password:e.target.value}))} toggle={()=>setShowPw(!showPw)} showTg={showPw}/>
              <div style={{textAlign:"right",marginTop:-6}}>
                <button type="button" onClick={()=>{setMode("forgot");clr();}} style={{background:"none",border:"none",color:"var(--amber)",fontFamily:"var(--mono)",fontSize:10,cursor:"pointer",padding:0}}>Forgot password?</button>
              </div>
              <button type="submit" className="btn ba bfull" style={{marginTop:4}} disabled={loading}>
                {loading?<><Loader2 size={14} className="spin"/>Signing in...</>:<>Sign In <ArrowUpRight size={14}/></>}
              </button>
            </form>
          )}

          {mode==="register"&&(
            <form onSubmit={onRegister} style={{display:"flex",flexDirection:"column",gap:12}}>
              <Field icon={<Briefcase size={14}/>} label="Business Name" ph="My VTU Business Ltd" val={rf.businessName} onChange={e=>setRf(p=>({...p,businessName:e.target.value}))}/>
              <Field icon={<User size={14}/>}      label="Your Full Name" ph="John Doe" val={rf.ownerName} onChange={e=>setRf(p=>({...p,ownerName:e.target.value}))}/>
              <Field icon={<Mail size={14}/>}      label="Email Address" type="email" ph="you@business.com" val={rf.email} onChange={e=>setRf(p=>({...p,email:e.target.value}))}/>
              <Field icon={<PhoneIcon size={14}/>} label="Phone Number" ph="08012345678" val={rf.phone} onChange={e=>setRf(p=>({...p,phone:e.target.value}))}/>
              <Field icon={<Lock size={14}/>}      label="Password" type={showPw?"text":"password"} ph="Min. 8 characters" val={rf.password} onChange={e=>setRf(p=>({...p,password:e.target.value}))} toggle={()=>setShowPw(!showPw)} showTg={showPw}/>
              <Field icon={<Lock size={14}/>}      label="Confirm Password" type={showCPw?"text":"password"} ph="Repeat password" val={rf.confirmPassword} onChange={e=>setRf(p=>({...p,confirmPassword:e.target.value}))} toggle={()=>setShowCPw(!showCPw)} showTg={showCPw}/>
              <div style={{background:"rgba(245,166,35,0.06)",border:"1px solid rgba(245,166,35,0.15)",borderRadius:"var(--r2)",padding:"10px 13px",fontFamily:"var(--mono)",fontSize:10.5,color:"var(--fog)",lineHeight:1.7,marginTop:2}}>
                Account requires admin approval before API access. A virtual bank account for wallet funding is generated automatically.
              </div>
              <button type="submit" className="btn ba bfull" style={{marginTop:4}} disabled={loading}>
                {loading?<><Loader2 size={14} className="spin"/>Creating Account...</>:<>Create Account <ArrowUpRight size={14}/></>}
              </button>
            </form>
          )}

          {mode==="forgot"&&(
            <form onSubmit={onForgot} style={{display:"flex",flexDirection:"column",gap:16}}>
              <div style={{marginBottom:4}}>
                <p style={{fontWeight:700,fontSize:16,color:"var(--snow)",marginBottom:4}}>Reset Password</p>
                <p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",lineHeight:1.7}}>Enter your email and we'll send a 6-digit OTP.</p>
              </div>
              <Field icon={<Mail size={14}/>} label="Email Address" type="email" ph="you@business.com" val={fp.email} onChange={e=>setFp(p=>({...p,email:e.target.value}))}/>
              <button type="submit" className="btn ba bfull" disabled={loading}>
                {loading?<><Loader2 size={14} className="spin"/>Sending OTP...</>:<>Send OTP</>}
              </button>
            </form>
          )}

          {mode==="reset"&&(
            <form onSubmit={onReset} style={{display:"flex",flexDirection:"column",gap:14}}>
              <div style={{marginBottom:4}}>
                <p style={{fontWeight:700,fontSize:16,color:"var(--snow)",marginBottom:4}}>Set New Password</p>
                <p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",lineHeight:1.7}}>Enter the OTP from your email, then your new password.</p>
              </div>
              <div className="field">
                <label className="lbl">OTP Code (6 digits)</label>
                <input className="inp inpm" placeholder="123456" maxLength={6} value={rp.otp} onChange={e=>setRp(p=>({...p,otp:e.target.value.replace(/\D/g,"")}))} style={{letterSpacing:"0.3em",textAlign:"center",fontSize:20}}/>
              </div>
              <Field icon={<Lock size={14}/>} label="New Password" type={showPw?"text":"password"} ph="Min. 8 characters" val={rp.newPassword} onChange={e=>setRp(p=>({...p,newPassword:e.target.value}))} toggle={()=>setShowPw(!showPw)} showTg={showPw}/>
              <Field icon={<Lock size={14}/>} label="Confirm Password" type={showCPw?"text":"password"} ph="Repeat new password" val={rp.confirm} onChange={e=>setRp(p=>({...p,confirm:e.target.value}))} toggle={()=>setShowCPw(!showCPw)} showTg={showCPw}/>
              <button type="submit" className="btn ba bfull" disabled={loading}>
                {loading?<><Loader2 size={14} className="spin"/>Resetting...</>:<>Reset Password</>}
              </button>
              <button type="button" onClick={()=>{setMode("forgot");clr();}} style={{background:"none",border:"none",color:"var(--amber)",fontFamily:"var(--mono)",fontSize:10,cursor:"pointer",textAlign:"center"}}>Resend OTP</button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ── Overview ──────────────────────────────────────────────────
function Overview({toast,reseller}){
  const[data,setData]=useState(null),[loading,setLoading]=useState(true),[vis,setVis]=useState(true);
  useEffect(()=>{fetchDashboard().then(({data:d,error})=>{if(error)toast(error,"error");else setData(d?.data);setLoading(false);});},[]);
  const acc=data?.account||{},l30=data?.last30Days||{},recent=data?.recentTransactions||[];
  const rate=l30.transactionCount>0?Math.round((l30.successCount/l30.transactionCount)*100):0;
  const va=reseller?.virtualAccount;
  const STATS=[
    {label:"Wallet Balance",val:vis?`₦${fmt(acc.walletBalance)}`:"₦ ••••••",accent:"var(--amber)",icon:<Wallet size={16}/>,bg:"var(--amber-d)",meta:"Available funds"},
    {label:"Total Profit",val:fmtS(acc.totalProfit),accent:"var(--lime)",icon:<TrendingUp size={16}/>,bg:"var(--lime-d)",meta:"All time"},
    {label:"Monthly Volume",val:fmtS(l30.totalVolume),accent:"var(--sky)",icon:<BarChart3 size={16}/>,bg:"var(--sky-d)",meta:`${l30.transactionCount||0} transactions`},
    {label:"Monthly Profit",val:fmtS(l30.totalProfit),accent:"var(--purple)",icon:<Activity size={16}/>,bg:"var(--purple-d)",meta:`${l30.successCount||0} successful`},
  ];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <div>
          {loading?<Sk w={220} h={26}/>:<p style={{fontFamily:"var(--sans)",fontSize:22,fontWeight:700,color:"var(--snow)",letterSpacing:"-0.5px"}}>{acc.businessName?.split(" ")[0]||"Reseller"} Dashboard</p>}
          {loading?<Sk w={140} h={13} style={{marginTop:6}}/>:<p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",marginTop:4}}>STATUS:&nbsp;<span style={{color:acc.status==="active"?"var(--lime)":"var(--amber)",fontWeight:600}}>{(acc.status||"pending").toUpperCase()}</span></p>}
        </div>
        <button className="btn bg bsm" onClick={()=>setVis(!vis)}>{vis?<EyeOff size={13}/>:<Eye size={13}/>}{vis?"Hide":"Show"}</button>
      </div>
      <div className="stats">
        {STATS.map((s,i)=>(
          <motion.div key={s.label} className="stat" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:i*0.07,duration:0.35}}>
            <div className="sacc" style={{background:`linear-gradient(90deg,${s.accent},transparent)`}}/>
            <div className="sico" style={{background:s.bg,color:s.accent}}>{s.icon}</div>
            <p className="slbl">{s.label}</p>
            {loading?<Sk w={100} h={28} style={{marginBottom:8}}/>:<p className="sval" style={{color:s.accent}}>{s.val}</p>}
            <p className="smeta">{s.meta}</p>
          </motion.div>
        ))}
      </div>
      {va?.accountNumber&&(
        <div className="vacard">
          <p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",letterSpacing:"1.2px",textTransform:"uppercase",marginBottom:12}}>Virtual Account — Fund Wallet Instantly</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
            {[{l:"Account Number",v:va.accountNumber},{l:"Bank",v:va.bankName||"Providus Bank"},{l:"Account Name",v:va.accountName}].map(r=>(
              <div key={r.l} className="varow">
                <span style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",textTransform:"uppercase",letterSpacing:"0.5px"}}>{r.l}</span>
                <span style={{fontFamily:"var(--mono)",fontSize:13,fontWeight:700,color:"var(--amber)"}}>{r.v}</span>
              </div>
            ))}
          </div>
          <p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",marginTop:12,lineHeight:1.7}}>Transfer to this account from any Nigerian bank. Your wallet is credited automatically within seconds after confirmation.</p>
        </div>
      )}
      <div style={{display:"grid",gridTemplateColumns:"280px 1fr",gap:14}}>
        <div className="card cp" style={{display:"flex",flexDirection:"column",gap:14}}>
          <div><p className="ctitle">Success Rate</p><p className="csub">Last 30 days</p></div>
          {loading?<Sk h={60}/>:(<>
            <p style={{fontFamily:"var(--mono)",fontSize:44,fontWeight:600,letterSpacing:"-2px",lineHeight:1,color:rate>=80?"var(--lime)":rate>=50?"var(--amber)":"var(--red)"}}>{rate}<span style={{fontSize:20}}>%</span></p>
            <div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11,fontFamily:"var(--mono)",color:"var(--fog)",marginBottom:6}}><span>RATIO</span><span>{l30.successCount||0}/{l30.transactionCount||0}</span></div>
              <div className="prog"><div className="progf" style={{width:`${rate}%`,background:rate>=80?"var(--lime)":rate>=50?"var(--amber)":"var(--red)"}}/></div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {[{l:"Success",v:l30.successCount,c:"var(--lime)"},{l:"Failed",v:l30.failedCount,c:"var(--red)"}].map(r=>(
                <div key={r.l} style={{background:"var(--ink3)",borderRadius:"var(--r)",padding:"10px 12px"}}>
                  <p style={{fontFamily:"var(--mono)",fontSize:20,fontWeight:600,color:r.c}}>{r.v||0}</p>
                  <p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",marginTop:2,letterSpacing:"0.8px",textTransform:"uppercase"}}>{r.l}</p>
                </div>
              ))}
            </div>
          </>)}
        </div>
        <div className="card" style={{overflow:"hidden"}}>
          <div style={{padding:"18px 20px",borderBottom:"1px solid var(--line2)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <p className="ctitle">Recent Transactions</p>
            <span style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)"}}>{recent.length} RECORDS</span>
          </div>
          {loading?<div style={{padding:16,display:"flex",flexDirection:"column",gap:10}}>{[1,2,3,4].map(i=><Sk key={i} h={40}/>)}</div>
            :recent.length===0?<div className="empty"><XCircle size={28}/><p style={{fontSize:12,fontFamily:"var(--mono)"}}>NO TRANSACTIONS YET</p></div>
            :<div className="twrap" style={{border:"none",borderRadius:0}}><table className="tbl"><thead><tr><th>Service</th><th>Recipient</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>{recent.slice(0,6).map(tx=>(<tr key={tx._id}><td style={{textTransform:"capitalize",fontWeight:600}}>{tx.serviceType}</td><td style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--mist)"}}>{tx.recipient}</td><td style={{fontFamily:"var(--mono)",fontWeight:600}}>₦{fmt(tx.amountCharged)}</td><td><Bdg status={tx.status}/></td><td style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)"}}>{fmtDate(tx.createdAt)}</td></tr>))}</tbody></table></div>
          }
        </div>
      </div>
    </div>
  );
}

// ── Wallet Funding ────────────────────────────────────────────
function WalletFunding({toast,reseller,onRefresh}){
  const[balance,setBalance]=useState(null),[balLoading,setBalLoading]=useState(true),[copied,setCopied]=useState("");
  const va=reseller?.virtualAccount;
  useEffect(()=>{fetchBalance().then(({data,error})=>{if(!error)setBalance(data?.data?.balance??0);setBalLoading(false);});},[]);
  const cp=async(val,key)=>{await navigator.clipboard.writeText(val);setCopied(key);setTimeout(()=>setCopied(""),2500);toast(`${key} copied!`,"info");};
  if(!va?.accountNumber){
    return(
      <div style={{maxWidth:560}}>
        <div className="card cp" style={{display:"flex",flexDirection:"column",gap:16,alignItems:"center",textAlign:"center"}}>
          <Building2 size={40} color="var(--amber)" style={{opacity:.6}}/>
          <div>
            <p style={{fontWeight:700,fontSize:15,marginBottom:6}}>Virtual Account Not Yet Generated</p>
            <p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",lineHeight:1.7}}>Your Payvessel virtual account is being set up. This usually completes within a few minutes of registration.</p>
          </div>
          <button className="btn ba" onClick={onRefresh}><RefreshCw size={13}/> Refresh</button>
        </div>
      </div>
    );
  }
  return(
    <div style={{maxWidth:600,display:"flex",flexDirection:"column",gap:20}}>
      <div><p style={{fontSize:16,fontWeight:700,color:"var(--snow)"}}>Fund Wallet</p><p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",marginTop:4}}>Transfer to your virtual account. Wallet credited automatically.</p></div>
      <div className="vacard">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",letterSpacing:"1.2px",textTransform:"uppercase",marginBottom:8}}>Current Wallet Balance</p>
            {balLoading?<Sk w={160} h={36}/>:<p style={{fontFamily:"var(--mono)",fontSize:32,fontWeight:600,color:"var(--amber)",letterSpacing:-2}}>₦{fmt(balance)}</p>}
          </div>
          <div style={{width:48,height:48,borderRadius:"var(--r2)",background:"var(--amber-d)",display:"flex",alignItems:"center",justifyContent:"center"}}><Wallet size={22} color="var(--amber)"/></div>
        </div>
      </div>
      <div className="card" style={{overflow:"hidden"}}>
        <div style={{padding:"16px 20px",borderBottom:"1px solid var(--line2)"}}>
          <p className="ctitle">Your Dedicated Virtual Account</p>
          <p className="csub">Send from any Nigerian bank. Instant credit via Payvessel.</p>
        </div>
        {[{l:"Bank Name",v:va.bankName||"Providus Bank",k:"bank"},{l:"Account Name",v:va.accountName,k:"name"},{l:"Account Number",v:va.accountNumber,k:"acct",large:true}].map(r=>(
          <div key={r.k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"13px 20px",borderBottom:"1px solid var(--line)"}}>
            <div>
              <p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",letterSpacing:"0.8px",textTransform:"uppercase",marginBottom:4}}>{r.l}</p>
              <p style={{fontFamily:"var(--mono)",fontWeight:r.large?700:600,fontSize:r.large?20:13,color:"var(--amber)",letterSpacing:r.large?"1px":0}}>{r.v}</p>
            </div>
            <button className="btn bg bxs" onClick={()=>cp(r.v,r.l)}>{copied===r.l?<CheckCheck size={12} color="var(--lime)"/>:<Copy size={12}/>}</button>
          </div>
        ))}
        <div style={{padding:"13px 20px",background:"rgba(245,166,35,0.04)"}}>
          <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
            <Info size={13} color="var(--amber)" style={{flexShrink:0,marginTop:2}}/>
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              {["This account is for your reseller wallet only — do not use it for other payments.","Minimum transfer: ₦100. Available 24/7.","Platform fee: ₦25 on transfers ≤ ₦3,000 · ₦50 above ₦3,000.","Contact support if credit is not received within 5 minutes."].map((s,i)=>(
                <p key={i} style={{fontFamily:"var(--mono)",fontSize:10.5,color:"var(--fog)",lineHeight:1.7}}>{i+1}. {s}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── API Keys ──────────────────────────────────────────────────
function ApiKeys({toast}){
  const[keyData,setKeyData]=useState(null),[newCreds,setNewCreds]=useState(null),[loading,setLoading]=useState(true),[rotating,setRotating]=useState(false),[showSec,setShowSec]=useState(false),[copied,setCopied]=useState(""),[confirm,setConfirm]=useState(false);
  useEffect(()=>{getApiKeys().then(({data,error})=>{if(!error)setKeyData(data?.data);setLoading(false);});},[]);
  const cp=async(val,lbl)=>{await navigator.clipboard.writeText(val);setCopied(lbl);setTimeout(()=>setCopied(""),2000);toast(`${lbl} copied!`,"info");};
  const rotate=async()=>{setRotating(true);const{data,error}=await rotateApiKey();setRotating(false);if(error){toast(error,"error");return;}setNewCreds(data.credentials);setConfirm(false);toast("Key rotated! Save the new secret now.","success");};
  return(
    <div style={{maxWidth:600,display:"flex",flexDirection:"column",gap:18}}>
      <div><p style={{fontSize:16,fontWeight:700,color:"var(--snow)"}}>API Keys</p><p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",marginTop:4}}>Use these credentials to integrate PayStar into your own apps.</p></div>
      <div className="kcard">
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:"var(--lime)",animation:"blink 2.2s infinite"}}/>
          <p style={{fontWeight:700,fontSize:13}}>Active Key</p>
          {!loading&&<span style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",marginLeft:4}}>Last used: {keyData?.lastUsedAt?fmtDate(keyData.lastUsedAt):"Never"}</span>}
        </div>
        <div>
          <p className="lbl" style={{marginBottom:6}}>Key Prefix (first 14 chars)</p>
          <div className="krow"><div className="kval">{loading?<Sk h={14}/>:keyData?.keyPrefix||"—"}...</div></div>
          <p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",marginTop:6}}>The full key and secret are only shown once at generation or rotation. Click "Rotate Key" below to generate a new pair.</p>
        </div>
      </div>
      {newCreds&&(
        <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="card cp" style={{borderColor:"rgba(163,230,53,0.3)",background:"rgba(163,230,53,0.04)",display:"flex",flexDirection:"column",gap:16}}>
          <div style={{display:"flex",gap:8,alignItems:"center"}}><AlertCircle size={14} color="var(--red)"/><p style={{fontWeight:700,color:"var(--red)",fontSize:12,fontFamily:"var(--mono)"}}>SAVE THESE NOW — secret shown once only</p></div>
          {[{lbl:"API Key",val:newCreds.apiKey},{lbl:"API Secret",val:newCreds.apiSecret,secret:true}].map(r=>(
            <div key={r.lbl}>
              <p className="lbl" style={{marginBottom:6}}>{r.lbl}</p>
              <div className="krow">
                <div className="kval">{r.secret&&!showSec?"•".repeat(42):r.val}</div>
                {r.secret&&<button className="btn bg bxs" onClick={()=>setShowSec(!showSec)}>{showSec?<EyeOff size={12}/>:<Eye size={12}/>}</button>}
                <button className="btn bg bxs" onClick={()=>cp(r.val,r.lbl)}>{copied===r.lbl?<CheckCheck size={12} color="var(--lime)"/>:<Copy size={12}/>}</button>
              </div>
            </div>
          ))}
        </motion.div>
      )}
      <div className="card cp">
        <p style={{fontWeight:700,fontSize:13,marginBottom:12}}>How to Use in Your App</p>
        <div className="kcode">{`// Add these 3 headers to every API request:
x-api-key:           psk_your_key_here
x-timestamp:         <unix_seconds>
x-paystar-signature: <hmac_sha256_signature>

// Full integration guide: paystar.com.ng/developers`}</div>
      </div>
      <div className="card cp" style={{borderColor:"rgba(255,68,68,0.18)"}}>
        <div style={{display:"flex",gap:14}}>
          <Shield size={18} style={{color:"var(--red)",flexShrink:0,marginTop:2}}/>
          <div>
            <p style={{fontWeight:700,fontSize:13,marginBottom:4}}>Rotate API Key</p>
            <p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",lineHeight:1.7}}>Generates new credentials. Old key valid for 10 minutes to allow in-flight requests to complete.</p>
            <button className="btn bdanger bsm" style={{marginTop:12}} onClick={()=>setConfirm(true)}><RefreshCw size={13}/> Rotate Key</button>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {confirm&&(
          <motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <motion.div className="modal" initial={{scale:.92}} animate={{scale:1}} exit={{scale:.92}}>
              <p className="mtitle">Rotate API Key?</p>
              <p className="msub">Generates a new key and secret. Old key stays active 10 minutes. Save the new secret immediately — it cannot be recovered.</p>
              <div style={{display:"flex",gap:10}}>
                <button className="btn bg" style={{flex:1,justifyContent:"center"}} onClick={()=>setConfirm(false)}>Cancel</button>
                <button className="btn bdanger" style={{flex:1,justifyContent:"center"}} disabled={rotating} onClick={rotate}>{rotating?<><Loader2 size={13} className="spin"/>Rotating...</>:<>Yes, Rotate</>}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Buy Data ──────────────────────────────────────────────────
const NETS=[{id:"mtn",label:"MTN",logo:"https://ella.ng/assets/images/icons/mtn.png"},{id:"airtel",label:"Airtel",logo:"https://ella.ng/assets/images/icons/airtel.png"},{id:"glo",label:"Glo",logo:"https://ella.ng/assets/images/icons/glo.png"},{id:"9mobile",label:"9mobile",logo:"https://ella.ng/assets/images/icons/9mobile.png"}];
const QA=[100,200,500,1000,2000,5000];

function BuyData({toast}){
  const[plans,setPlans]=useState([]),[net,setNet]=useState(""),[sel,setSel]=useState(null),[phone,setPhone]=useState(""),[loading,setLoading]=useState(false),[fetching,setFetching]=useState(false),[search,setSearch]=useState(""),[result,setResult]=useState(null);
  useEffect(()=>{if(!net)return;setFetching(true);setSel(null);fetchPlans("data",net).then(({data,error})=>{if(error)toast(error,"error");else setPlans(data?.data||[]);setFetching(false);});},[net]);
  const filtered=plans.filter(p=>!search||p.dataPlan?.toLowerCase().includes(search.toLowerCase())||String(p.resellerPrice).includes(search));
  const buy=async()=>{setLoading(true);setResult(null);const{data,error}=await buyData({serviceId:sel.serviceID,phoneNumber:phone});setLoading(false);if(error){toast(error,"error");setResult({ok:false,msg:error});}else{toast("Data purchased!","success");setResult({ok:true,...data});}};
  const canBuy=net&&sel&&phone.length>=10;
  return(
    <div style={{display:"grid",gridTemplateColumns:"1fr 360px",gap:18,alignItems:"start"}}>
      <div className="card cp" style={{display:"flex",flexDirection:"column",gap:18}}>
        <div><p className="ctitle">Data Bundles</p><p className="csub">Select network → choose plan → enter phone</p></div>
        <div><p className="lbl" style={{marginBottom:8}}>Network</p><div className="nets">{NETS.map(n=>(<button key={n.id} className={`net ${net===n.id?"on":""}`} onClick={()=>setNet(n.id)}><img src={n.logo} alt={n.label} onError={e=>e.target.style.display="none"}/>{n.label}</button>))}</div></div>
        {net&&(<>
          <div style={{position:"relative"}}><Search size={13} style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:"var(--fog)"}}/><input className="inp" style={{paddingLeft:32}} placeholder="Search plans..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
          <div style={{maxHeight:340,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
            {fetching?Array.from({length:5}).map((_,i)=><Sk key={i} h={60}/>):filtered.length===0?<div className="empty" style={{padding:32}}><p style={{fontFamily:"var(--mono)",fontSize:11}}>NO PLANS FOUND</p></div>:filtered.map(p=>(<motion.div key={p.serviceID} className={`planrow ${sel?.serviceID===p.serviceID?"on":""}`} onClick={()=>setSel(p)} whileHover={{scale:1.008}} whileTap={{scale:0.995}}><div><p className="pname">{p.dataPlan}</p><p className="pvld">{p.validity||"30 Days"}</p></div><div style={{textAlign:"right"}}><p className="pprice">₦{fmt(p.resellerPrice)}</p><p className="pbase">Base ₦{fmt(p.baseCost)}</p></div></motion.div>))}
          </div>
        </>)}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div className="card cp" style={{display:"flex",flexDirection:"column",gap:16}}>
          <p className="ctitle">Order Summary</p>
          <div className="field"><label className="lbl">Customer Phone</label><input className="inp inpm" placeholder="08XXXXXXXXX" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,""))} maxLength={11}/></div>
          {sel&&(<div className="summ">{[{l:"Plan",v:sel.dataPlan},{l:"Validity",v:sel.validity||"30 Days"},{l:"Network",v:net?.toUpperCase()},{l:"Base Cost",v:`₦${fmt(sel.baseCost)}`},{l:"Your Price",v:`₦${fmt(sel.resellerPrice)}`,a:true},{l:"Your Profit",v:`₦${fmt(sel.resellerPrice-sel.baseCost)}`,g:true}].map(r=>(<div key={r.l} className="srow"><span>{r.l}</span><span style={{color:r.a?"var(--amber)":r.g?"var(--lime)":undefined}}>{r.v}</span></div>))}</div>)}
          <button className="btn ba bfull" disabled={!canBuy||loading} onClick={buy}>{loading?<><Loader2 size={15} className="spin"/>Processing...</>:<>Purchase Data <ArrowUpRight size={15}/></>}</button>
        </div>
        <AnimatePresence>{result&&(<motion.div className={`result ${result.ok?"ok":"err"}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}><div style={{display:"flex",alignItems:"center",gap:8}}>{result.ok?<CheckCircle2 size={16} color="var(--lime)"/>:<XCircle size={16} color="var(--red)"/>}<p style={{fontWeight:700,color:result.ok?"var(--lime)":"var(--red)"}}>{result.ok?"Transaction Successful!":"Transaction Failed"}</p></div>{result.reference&&<p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)"}}>REF: {result.reference}</p>}{result.msg&&<p style={{fontSize:12,color:"var(--mist)",marginTop:2}}>{result.msg}</p>}</motion.div>)}</AnimatePresence>
      </div>
    </div>
  );
}

function BuyAirtime({toast}){
  const[net,setNet]=useState(""),[phone,setPhone]=useState(""),[amount,setAmount]=useState(""),[loading,setLoading]=useState(false),[result,setResult]=useState(null);
  const buy=async()=>{setLoading(true);setResult(null);const{data,error}=await buyAirtime({network:net,phoneNumber:phone,amount:Number(amount)});setLoading(false);if(error){toast(error,"error");setResult({ok:false,msg:error});}else{toast("Airtime sent!","success");setResult({ok:true,...data});}};
  const canBuy=net&&phone.length>=10&&Number(amount)>=50;
  return(
    <div style={{maxWidth:520,display:"flex",flexDirection:"column",gap:16}}>
      <div className="card cp" style={{display:"flex",flexDirection:"column",gap:18}}>
        <div><p className="ctitle">Airtime Top-Up</p><p className="csub">Instant top-up for any Nigerian number</p></div>
        <div><p className="lbl" style={{marginBottom:8}}>Network</p><div className="nets">{NETS.map(n=>(<button key={n.id} className={`net ${net===n.id?"on":""}`} onClick={()=>setNet(n.id)}><img src={n.logo} alt={n.label} onError={e=>e.target.style.display="none"}/>{n.label}</button>))}</div></div>
        <div className="field"><label className="lbl">Customer Phone</label><input className="inp inpm" placeholder="08XXXXXXXXX" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,""))} maxLength={11}/></div>
        <div className="field"><label className="lbl">Amount (₦)</label><div className="achips" style={{marginBottom:8}}>{QA.map(q=>(<button key={q} className={`achip ${amount===String(q)?"on":""}`} onClick={()=>setAmount(String(q))}>₦{q.toLocaleString()}</button>))}</div><input className="inp inpm" type="number" placeholder="Custom amount..." value={amount} onChange={e=>setAmount(e.target.value)} min={50}/></div>
        {net&&phone&&Number(amount)>=50&&(<div className="summ"><div className="srow"><span>You charge customer</span><span style={{color:"var(--amber)"}}>₦{fmt(amount)}</span></div></div>)}
        <button className="btn ba bfull" disabled={!canBuy||loading} onClick={buy}>{loading?<><Loader2 size={15} className="spin"/>Sending...</>:<>Send ₦{Number(amount||0).toLocaleString()} <ArrowUpRight size={15}/></>}</button>
      </div>
      <AnimatePresence>{result&&(<motion.div className={`result ${result.ok?"ok":"err"}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}><div style={{display:"flex",alignItems:"center",gap:8}}>{result.ok?<CheckCircle2 size={16} color="var(--lime)"/>:<XCircle size={16} color="var(--red)"/>}<p style={{fontWeight:700,color:result.ok?"var(--lime)":"var(--red)"}}>{result.ok?"Airtime Sent!":"Failed"}</p></div>{result.reference&&<p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)"}}>REF: {result.reference}</p>}</motion.div>)}</AnimatePresence>
    </div>
  );
}

function BuyCable({toast}){
  const[plans,setPlans]=useState([]),[sel,setSel]=useState(null),[card,setCard]=useState(""),[loading,setLoading]=useState(false),[fetching,setFetching]=useState(true),[result,setResult]=useState(null);
  useEffect(()=>{fetchPlans("cable").then(({data,error})=>{if(error)toast(error,"error");else setPlans(data?.data||[]);setFetching(false);});},[]);
  const buy=async()=>{setLoading(true);setResult(null);const{data,error}=await buyCable({serviceID:sel.serviceID,cardNumber:card});setLoading(false);if(error){toast(error,"error");setResult({ok:false,msg:error});}else{toast("Subscription activated!","success");setResult({ok:true,...data});}};
  return(
    <div style={{maxWidth:580,display:"flex",flexDirection:"column",gap:16}}>
      <div className="card cp" style={{display:"flex",flexDirection:"column",gap:18}}>
        <div><p className="ctitle">Cable TV Subscription</p><p className="csub">DSTV, GOtv, Startimes — instant activation</p></div>
        <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:320,overflowY:"auto"}}>{fetching?Array.from({length:4}).map((_,i)=><Sk key={i} h={60}/>):plans.map(p=>(<motion.div key={p.serviceID} className={`planrow ${sel?.serviceID===p.serviceID?"on":""}`} onClick={()=>setSel(p)} whileHover={{scale:1.008}} whileTap={{scale:0.995}}><div><p className="pname">{p.planName||p.serviceID}</p><p className="pvld">{p.provider}</p></div><p className="pprice">₦{fmt(p.resellerPrice)}</p></motion.div>))}</div>
        <div className="field"><label className="lbl">IUC / Smart Card Number</label><input className="inp inpm" placeholder="Enter smart card number..." value={card} onChange={e=>setCard(e.target.value.replace(/\D/g,""))}/></div>
        <button className="btn ba bfull" disabled={!sel||card.length<10||loading} onClick={buy}>{loading?<><Loader2 size={15} className="spin"/>Activating...</>:<>Activate Subscription <Zap size={15}/></>}</button>
      </div>
      <AnimatePresence>{result&&(<motion.div className={`result ${result.ok?"ok":"err"}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}><div style={{display:"flex",alignItems:"center",gap:8}}>{result.ok?<CheckCircle2 size={16} color="var(--lime)"/>:<XCircle size={16} color="var(--red)"/>}<p style={{fontWeight:700,color:result.ok?"var(--lime)":"var(--red)"}}>{result.ok?"Subscription Activated!":result.msg}</p></div>{result.reference&&<p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)"}}>REF: {result.reference}</p>}</motion.div>)}</AnimatePresence>
    </div>
  );
}

// ── Transactions ──────────────────────────────────────────────
function Transactions({toast}){
  const[txs,setTxs]=useState([]),[loading,setLoading]=useState(true),[page,setPage]=useState(1),[total,setTotal]=useState(0),[pages,setPages]=useState(1),[svcFilter,setSvcFilter]=useState("All"),[stFilter,setStFilter]=useState("All"),[search,setSearch]=useState(""),[detail,setDetail]=useState(null);
  const SVC=["All","Data","Airtime","Cable","Electricity"],ST=["All","Success","Failed","Pending"];
  const load=useCallback(async()=>{setLoading(true);const p={page,limit:20};if(svcFilter!=="All")p.serviceType=svcFilter.toLowerCase();if(stFilter!=="All")p.status=stFilter.toLowerCase();const{data,error}=await fetchTransactions(p);if(error)toast(error,"error");else{setTxs(data?.data||[]);setTotal(data?.pagination?.total||0);setPages(data?.pagination?.pages||1);}setLoading(false);},[page,svcFilter,stFilter]);
  useEffect(()=>{load();},[load]);
  const shown=search?txs.filter(t=>t.reference?.toLowerCase().includes(search.toLowerCase())||t.recipient?.includes(search)):txs;
  return(
    <div style={{display:"flex",flexDirection:"column",gap:18}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <div><p style={{fontSize:16,fontWeight:700,color:"var(--snow)"}}>Transactions</p><p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",marginTop:2}}>{total} TOTAL RECORDS</p></div>
        <button className="btn bg bsm"><Download size={13}/> Export</button>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        <div style={{position:"relative"}}><Search size={13} style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:"var(--fog)"}}/><input className="inp" style={{paddingLeft:32}} placeholder="Search reference or phone..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}><div className="chips">{SVC.map(c=><button key={c} className={`chip ${svcFilter===c?"on":""}`} onClick={()=>{setSvcFilter(c);setPage(1);}}>{c}</button>)}</div><div className="chips">{ST.map(c=><button key={c} className={`chip ${stFilter===c?"on":""}`} onClick={()=>{setStFilter(c);setPage(1);}}>{c}</button>)}</div></div>
      </div>
      {loading?<div style={{display:"flex",flexDirection:"column",gap:8}}>{Array.from({length:7}).map((_,i)=><Sk key={i} h={44}/>)}</div>:shown.length===0?<div className="empty"><XCircle size={32}/><p style={{fontFamily:"var(--mono)",fontSize:11}}>NO RECORDS FOUND</p></div>:(<div className="twrap"><table className="tbl"><thead><tr><th>Ref</th><th>Service</th><th>Recipient</th><th>Charged</th><th>Profit</th><th>Status</th><th>Date</th></tr></thead><tbody>{shown.map(tx=>(<tr key={tx._id} style={{cursor:"pointer"}} onClick={()=>setDetail(tx)}><td style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)"}}>{tx.reference?.slice(-14)}</td><td style={{textTransform:"capitalize",fontWeight:600}}>{tx.serviceType}</td><td style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--mist)"}}>{tx.recipient}</td><td style={{fontFamily:"var(--mono)",fontWeight:600}}>₦{fmt(tx.amountCharged)}</td><td style={{fontFamily:"var(--mono)",color:tx.status==="success"?"var(--lime)":"var(--fog)"}}>{tx.status==="success"?`+₦${fmt(tx.profit)}`:"—"}</td><td><Bdg status={tx.status}/></td><td style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)"}}>{fmtDate(tx.createdAt)}<br/><span style={{opacity:.6}}>{fmtTime(tx.createdAt)}</span></td></tr>))}</tbody></table></div>)}
      {pages>1&&(<div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:10}}><button className="btn bg bsm" disabled={page===1} onClick={()=>setPage(p=>p-1)}><ArrowLeft size={13}/> Prev</button><span style={{fontFamily:"var(--mono)",fontSize:12,color:"var(--fog)"}}>{page}/{pages}</span><button className="btn bg bsm" disabled={page===pages} onClick={()=>setPage(p=>p+1)}>Next <ChevronRight size={13}/></button></div>)}
      <AnimatePresence>{detail&&(<motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setDetail(null)}><motion.div className="modal" initial={{scale:.93,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.93,opacity:0}} onClick={e=>e.stopPropagation()}><div style={{display:"flex",justifyContent:"space-between",marginBottom:18}}><p className="mtitle">Transaction Detail</p><button onClick={()=>setDetail(null)} className="btn bg bxs"><X size={13}/></button></div><Bdg status={detail.status}/><div style={{marginTop:18,display:"flex",flexDirection:"column",gap:0}}>{[{l:"Reference",v:detail.reference,m:true},{l:"Provider Ref",v:detail.providerReference||"—",m:true},{l:"Service",v:detail.serviceType?.toUpperCase()},{l:"Recipient",v:detail.recipient,m:true},{l:"Amount Charged",v:`₦${fmt(detail.amountCharged)}`,m:true},{l:"Base Cost",v:`₦${fmt(detail.baseCost)}`,m:true},{l:"Your Profit",v:`+₦${fmt(detail.profit)}`,m:true,g:detail.status==="success"},{l:"Date",v:`${fmtDate(detail.createdAt)} · ${fmtTime(detail.createdAt)}`},{l:"Message",v:detail.message||"—"}].map(r=>(<div key={r.l} style={{display:"flex",justifyContent:"space-between",padding:"11px 0",borderBottom:"1px solid var(--line)",fontSize:12.5}}><span style={{color:"var(--fog)",fontFamily:"var(--mono)",letterSpacing:"0.5px",textTransform:"uppercase",fontSize:10}}>{r.l}</span><span style={{fontWeight:600,color:r.g?"var(--lime)":"var(--snow)",fontFamily:r.m?"var(--mono)":undefined,fontSize:r.m?11:13,textAlign:"right",maxWidth:"55%",wordBreak:"break-all"}}>{r.v}</span></div>))}</div></motion.div></motion.div>)}</AnimatePresence>
    </div>
  );
}

// ── Pricing ───────────────────────────────────────────────────
const SMETA={data:{icon:<Wifi size={16}/>,color:"var(--sky)",bg:"var(--sky-d)"},airtime:{icon:<Phone size={16}/>,color:"var(--lime)",bg:"var(--lime-d)"},cable:{icon:<Tv size={16}/>,color:"var(--purple)",bg:"var(--purple-d)"},electricity:{icon:<Zap size={16}/>,color:"var(--amber)",bg:"var(--amber-d)"}};
function PricingConfig({toast}){
  const svcs=["data","airtime","cable","electricity"];
  const[rules,setRules]=useState(svcs.reduce((a,s)=>({...a,[s]:{flatMarkup:0,percentMarkup:0}}),{}));
  const[saving,setSaving]=useState(false);
  const upd=(s,f,v)=>setRules(r=>({...r,[s]:{...r[s],[f]:Number(v)}}));
  const save=async()=>{setSaving(true);const arr=svcs.map(s=>({serviceType:s,...rules[s]}));const{error}=await updatePricing(arr);setSaving(false);if(error)toast(error,"error");else toast("Pricing saved!","success");};
  return(
    <div style={{maxWidth:660,display:"flex",flexDirection:"column",gap:18}}>
      <div><p style={{fontSize:16,fontWeight:700,color:"var(--snow)"}}>Pricing Configuration</p><p style={{fontFamily:"var(--mono)",fontSize:11,color:"var(--fog)",marginTop:4}}>Set markup rules. Customer pays base + your markup.</p></div>
      {svcs.map(s=>{const m=SMETA[s];const preview=(500+rules[s].flatMarkup+(500*rules[s].percentMarkup/100)).toFixed(2);const profit=(rules[s].flatMarkup+(500*rules[s].percentMarkup/100)).toFixed(2);
        return(<div key={s} className="pccard"><div className="pcshead"><div className="pcico" style={{background:m.bg,color:m.color}}>{m.icon}</div><div><p style={{fontWeight:700,fontSize:14,textTransform:"capitalize"}}>{s}</p><p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)",marginTop:2}}>price = base + flat + (base × pct / 100)</p></div></div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}><div className="field"><label className="lbl">Flat Markup (₦)</label><input className="inp inpm" type="number" min={0} value={rules[s].flatMarkup} onChange={e=>upd(s,"flatMarkup",e.target.value)} placeholder="e.g. 20"/><p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)"}}>Fixed ₦ per transaction</p></div><div className="field"><label className="lbl">Percent Markup (%)</label><input className="inp inpm" type="number" min={0} max={100} value={rules[s].percentMarkup} onChange={e=>upd(s,"percentMarkup",e.target.value)} placeholder="e.g. 5"/><p style={{fontFamily:"var(--mono)",fontSize:10,color:"var(--fog)"}}>% of base cost</p></div></div><div className="pcprev">Example: Base ₦500 → <span style={{color:"var(--amber)"}}>₦{preview}</span> (Profit: <span style={{color:"var(--lime)"}}>₦{profit}</span>)</div></div>);
      })}
      <button className="btn ba" style={{width:180}} disabled={saving} onClick={save}>{saving?<><Loader2 size={14} className="spin"/>Saving...</>:<>Save Rules <CheckCircle2 size={14}/></>}</button>
    </div>
  );
}

// ── Dashboard shell ───────────────────────────────────────────
const NAV=[{id:"overview",lbl:"Overview",icon:<LayoutDashboard size={16}/>},{id:"fund-wallet",lbl:"Fund Wallet",icon:<Wallet size={16}/>},{id:"data",lbl:"Buy Data",icon:<Wifi size={16}/>},{id:"airtime",lbl:"Buy Airtime",icon:<Phone size={16}/>},{id:"cable",lbl:"Cable TV",icon:<Tv size={16}/>},{id:"transactions",lbl:"History",icon:<BarChart3 size={16}/>},{id:"pricing",lbl:"Pricing",icon:<Settings size={16}/>},{id:"api-keys",lbl:"API Keys",icon:<Key size={16}/>}];
const META={overview:{title:"Overview",sub:"Your business at a glance"},"fund-wallet":{title:"Fund Wallet",sub:"Add money via virtual account"},data:{title:"Buy Data",sub:"Purchase data bundles"},airtime:{title:"Buy Airtime",sub:"Instant top-up"},cable:{title:"Cable TV",sub:"DSTV, GOtv, Startimes"},transactions:{title:"Transactions",sub:"Full history"},pricing:{title:"Pricing Rules",sub:"Set your markups"},"api-keys":{title:"API Keys",sub:"Manage credentials"}};

function Dashboard(){
  const{reseller,logout,refreshReseller}=useResellerAuth();
  const[active,setActive]=useState("overview");
  const[open,setOpen]=useState(false);
  const{toasts,toast,rmToast}=useToast();
  const meta=META[active];
  const initial=(reseller?.businessName||"R")[0].toUpperCase();
  const handleLogout=async()=>{await resellerLogout();logout();};
  const pages={
    overview:<Overview toast={toast} reseller={reseller}/>,
    "fund-wallet":<WalletFunding toast={toast} reseller={reseller} onRefresh={refreshReseller}/>,
    data:<BuyData toast={toast}/>,airtime:<BuyAirtime toast={toast}/>,cable:<BuyCable toast={toast}/>,
    transactions:<Transactions toast={toast}/>,pricing:<PricingConfig toast={toast}/>,"api-keys":<ApiKeys toast={toast}/>,
  };
  return(
    <div className="pw">
      <style>{S}</style>
      <Toasts toasts={toasts} rmToast={rmToast}/>
      {open&&<div className="mobov" onClick={()=>setOpen(false)}/>}
      <aside className={`side ${open?"open":""}`}>
        <div className="side-brand"><div className="bmark"><Zap size={20} color="var(--ink)" strokeWidth={2.5}/></div><div><p className="bname">Pay<span>Star</span></p><p className="btag">Reseller Portal</p></div></div>
        <nav className="snav">
          <p className="nsec">Menu</p>
          {NAV.slice(0,6).map(n=>(<button key={n.id} className={`nbtn ${active===n.id?"on":""}`} onClick={()=>{setActive(n.id);setOpen(false);}}>{n.icon} {n.lbl}</button>))}
          <div className="ndiv"/>
          <p className="nsec">Settings</p>
          {NAV.slice(6).map(n=>(<button key={n.id} className={`nbtn ${active===n.id?"on":""}`} onClick={()=>{setActive(n.id);setOpen(false);}}>{n.icon} {n.lbl}</button>))}
        </nav>
        <div className="sfoot">
          <div className="urow">
            <div className="uavt">{initial}</div>
            <div style={{flex:1,minWidth:0}}><p className="uname">{reseller?.businessName||"Reseller"}</p><p className="uemail">{reseller?.email}</p></div>
            <div className={`udot ${reseller?.status!=="active"?"pend":""}`}/>
            <button onClick={handleLogout} style={{background:"none",border:"none",color:"var(--fog)",display:"flex",padding:4,cursor:"pointer"}} title="Logout"><LogOut size={14}/></button>
          </div>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="tleft"><button className="btn bg bxs ham" onClick={()=>setOpen(!open)}><Menu size={16}/></button><div><p className="ptitle">{meta.title}</p><p className="psub">{meta.sub}</p></div></div>
          <div className="tright"><div className="schip"><div style={{width:6,height:6,borderRadius:"50%",background:reseller?.status==="active"?"var(--lime)":"var(--amber)",animation:"blink 2.2s infinite"}}/><span style={{textTransform:"uppercase",fontSize:10}}>{reseller?.status||"pending"}</span></div></div>
        </header>
        <main className="content">
          <AnimatePresence mode="wait"><motion.div key={active} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}} transition={{duration:.22}}>{pages[active]}</motion.div></AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function ResellerDashboardPage(){
  const{isAuthenticated,loading}=useResellerAuth();
  if(loading)return(<div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#0A0A0A"}}><style>{`@keyframes _sp{to{transform:rotate(360deg)}}`}</style><div style={{width:36,height:36,border:"3px solid rgba(245,166,35,0.2)",borderTopColor:"#F5A623",borderRadius:"50%",animation:"_sp .7s linear infinite"}}/></div>);
  return isAuthenticated?<Dashboard/>:<AuthPage/>;
}
