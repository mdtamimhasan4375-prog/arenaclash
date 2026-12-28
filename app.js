"use strict";
/* ArenaClash — esports tournament platform. Accounts, registrations, wallet and
   organiser data stay in this browser (localStorage). Passwords are only ever
   kept as a salted hash on this device and are never sent anywhere. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("arenaclash_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem("arenaclash_"+k,JSON.stringify(v))}};
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3600)}
const tk=n=>"৳"+Number(n).toLocaleString("en-IN");
const fmtN=n=>n>=1000000?(n/1000000).toFixed(1).replace(/\.0$/,"")+"M":n>=1000?(n/1000).toFixed(1).replace(/\.0$/,"")+"K":String(n);
const qs=k=>new URLSearchParams(location.search).get(k);
function hashPw(salt,pw){let h1=0xdeadbeef,h2=0x41c6ce57;const s=salt+"::"+pw;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(16)}
const uid=p=>p+"-"+Math.random().toString(36).slice(2,8).toUpperCase();
const initials=n=>n.split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();

/* ---------------- catalogue data ---------------- */
const GAMES=[
 {id:"neon-strike",name:"Neon Strike",genre:"FPS",img:"images/rgb-keyboard.jpg",players:"412K"},
 {id:"rift-legends",name:"Rift Legends",genre:"MOBA",img:"images/hero-arena.jpg",players:"688K"},
 {id:"turbo-drift",name:"Turbo Drift GP",genre:"Racing",img:"images/neon-desk.jpg",players:"196K"},
 {id:"shadowfall",name:"Shadowfall Arena",genre:"Battle Royale",img:"images/vr-player.jpg",players:"524K"},
 {id:"crownfall",name:"Crownfall Tactics",genre:"Strategy",img:"images/chess-crown.jpg",players:"141K"},
 {id:"goalstorm",name:"Goalstorm FC",genre:"Sports",img:"images/goalstorm-tv.jpg",players:"357K"}];
const gameName=id=>(GAMES.find(g=>g.id===id)||{}).name||id;
const gameImg=id=>(GAMES.find(g=>g.id===id)||{}).img||"images/hero-arena.jpg";
/* status: open | live | soon | done ; format: Single Elimination | Double Elimination | Round Robin | Swiss */
const TOURNAMENTS=[
 {id:"t01",name:"Dhaka Neon Strike Major",game:"neon-strike",format:"Double Elimination",status:"open",prize:500000,entry:1500,slots:32,filled:26,region:"Bangladesh",start:"2027-01-16",end:"2027-01-24",img:"images/rgb-keyboard.jpg",organiser:"ArenaClash Events",desc:"The flagship 5v5 Neon Strike championship of the winter split. LAN finals at the Bashundhara arena hall with a live crowd, analyst desk and full broadcast production."},
 {id:"t02",name:"Rift Legends Winter Clash",game:"rift-legends",format:"Single Elimination",status:"live",prize:750000,entry:2000,slots:16,filled:16,region:"South Asia",start:"2026-12-26",end:"2027-01-04",img:"images/hero-arena.jpg",organiser:"ArenaClash Events",desc:"Sixteen of South Asia's sharpest Rift Legends rosters fight through a best-of-five bracket. Semifinals are live right now — every draft is being watched by thousands."},
 {id:"t03",name:"Shadowfall Solo Kings",game:"shadowfall",format:"Swiss",status:"open",prize:200000,entry:500,slots:64,filled:51,region:"Bangladesh",start:"2027-01-09",end:"2027-01-12",img:"images/vr-player.jpg",organiser:"PixelForge BD",desc:"Sixty-four solo droppers, seven Swiss rounds, one crown. Placement points and eliminations both count, so aggressive rotations pay off."},
 {id:"t04",name:"Turbo Drift GP Time Attack Cup",game:"turbo-drift",format:"Round Robin",status:"open",prize:120000,entry:0,slots:24,filled:18,region:"Asia",start:"2027-01-11",end:"2027-01-19",img:"images/neon-desk.jpg",organiser:"DriftWorks",desc:"Free-entry time attack league across eight neon circuits. Consistent lap times beat one lucky run in this round-robin points chase."},
 {id:"t05",name:"Goalstorm FC eLeague Season 4",game:"goalstorm",format:"Round Robin",status:"live",prize:300000,entry:1000,slots:20,filled:20,region:"Bangladesh",start:"2026-12-18",end:"2027-01-28",img:"images/goalstorm-tv.jpg",organiser:"ArenaClash Events",desc:"Twenty clubs, home and away fixtures, a full league table and a playoff weekend. Matchday nine is under way with the title race wide open."},
 {id:"t06",name:"Crownfall Grandmasters Open",game:"crownfall",format:"Swiss",status:"soon",prize:180000,entry:750,slots:48,filled:12,region:"Global Online",start:"2027-02-02",end:"2027-02-08",img:"images/chess-crown.jpg",organiser:"MindGames Asia",desc:"A slow-burn strategy open for patient tacticians. Nine Swiss rounds, deep preparation rewarded, grandmaster commentary on the top boards."},
 {id:"t07",name:"Neon Strike Rookie Rumble",game:"neon-strike",format:"Single Elimination",status:"open",prize:60000,entry:0,slots:32,filled:29,region:"Bangladesh",start:"2027-01-05",end:"2027-01-07",img:"images/player-focus.jpg",organiser:"PixelForge BD",desc:"Free entry and capped at Gold tier and below — the perfect first bracket for new squads. Coaches from pro teams review the semifinal VODs live."},
 {id:"t08",name:"Rift Legends University Cup",game:"rift-legends",format:"Double Elimination",status:"open",prize:150000,entry:600,slots:24,filled:17,region:"Bangladesh",start:"2027-01-20",end:"2027-01-30",img:"images/squad-couch.jpg",organiser:"Campus Esports BD",desc:"University rosters only, student ID verified at check-in. Bragging rights, a trophy for the common room and a scouting combine for the top four."},
 {id:"t09",name:"Shadowfall Squad Showdown",game:"shadowfall",format:"Single Elimination",status:"soon",prize:400000,entry:1200,slots:32,filled:9,region:"South Asia",start:"2027-02-10",end:"2027-02-16",img:"images/vr-duo.jpg",organiser:"ArenaClash Events",desc:"Four-player squads, shrinking zones and a prize pool that doubles the usual weekend cup. Registration opens to seeded teams first."},
 {id:"t10",name:"Turbo Drift GP Midnight Series",game:"turbo-drift",format:"Single Elimination",status:"done",prize:90000,entry:400,slots:16,filled:16,region:"Asia",start:"2026-12-05",end:"2026-12-13",img:"images/controller-hands.jpg",organiser:"DriftWorks",desc:"Night circuits, wet tarmac and photo finishes. The Midnight Series wrapped with a final decided by four hundredths of a second."},
 {id:"t11",name:"Neon Strike Chattogram Regional",game:"neon-strike",format:"Double Elimination",status:"open",prize:250000,entry:1000,slots:24,filled:15,region:"Bangladesh",start:"2027-01-23",end:"2027-01-31",img:"images/gaming-cafe.jpg",organiser:"Port City Esports",desc:"The port city's own regional with LAN group stages in Agrabad. Top two seeds earn direct invites to the Dhaka Major playoffs."},
 {id:"t12",name:"Rift Legends Proving Grounds",game:"rift-legends",format:"Swiss",status:"open",prize:100000,entry:0,slots:64,filled:58,region:"South Asia",start:"2027-01-06",end:"2027-01-14",img:"images/pro-chair.jpg",organiser:"ArenaClash Events",desc:"A free 64-team Swiss proving ground. Finish top eight and your roster is invited to closed qualifiers for the spring split."},
 {id:"t13",name:"Goalstorm FC Duo Derby",game:"goalstorm",format:"Single Elimination",status:"soon",prize:80000,entry:300,slots:32,filled:6,region:"Bangladesh",start:"2027-02-05",end:"2027-02-09",img:"images/duo-controllers.jpg",organiser:"Campus Esports BD",desc:"Two-versus-two co-op football with shared controls and zero hiding places. Pick a partner who passes before you ask."},
 {id:"t14",name:"Crownfall Blitz Championship",game:"crownfall",format:"Single Elimination",status:"done",prize:70000,entry:250,slots:32,filled:32,region:"Global Online",start:"2026-11-28",end:"2026-12-02",img:"images/leaderboard-screen.jpg",organiser:"MindGames Asia",desc:"Five-minute clocks and ruthless endgames. The Blitz Championship crowned a 17-year-old champion from Khulna."},
 {id:"t15",name:"Shadowfall Mobile Masters",game:"shadowfall",format:"Round Robin",status:"open",prize:350000,entry:800,slots:20,filled:14,region:"South Asia",start:"2027-01-18",end:"2027-02-01",img:"images/crowd-arena.jpg",organiser:"ArenaClash Events",desc:"Mobile-only lobbies with device checks and gyro allowed. League format means every placement across three weeks matters."},
 {id:"t16",name:"Neon Strike Women's Invitational",game:"neon-strike",format:"Single Elimination",status:"open",prize:220000,entry:0,slots:16,filled:11,region:"Bangladesh",start:"2027-01-27",end:"2027-02-02",img:"images/player-focus.jpg",organiser:"ShePlays BD",desc:"An invitational celebrating the fastest-growing scene in the country, with open qualifier slots for new rosters and a full studio broadcast."},
 {id:"t17",name:"Rift Legends Legends' Return",game:"rift-legends",format:"Single Elimination",status:"done",prize:600000,entry:2500,slots:8,filled:8,region:"South Asia",start:"2026-12-10",end:"2026-12-20",img:"images/stadium.jpg",organiser:"ArenaClash Events",desc:"Eight retired champions came back for one more bracket. The final sold out the arena and broke our viewer record."},
 {id:"t18",name:"Turbo Drift GP Constructors Cup",game:"turbo-drift",format:"Round Robin",status:"soon",prize:160000,entry:900,slots:12,filled:4,region:"Asia",start:"2027-02-14",end:"2027-03-02",img:"images/command-center.jpg",organiser:"DriftWorks",desc:"Team-based racing where both drivers' points count. Garage strategy and pit windows decide the constructors' title."},
 {id:"t19",name:"Goalstorm FC Ramadan Nights Cup",game:"goalstorm",format:"Double Elimination",status:"soon",prize:140000,entry:500,slots:32,filled:8,region:"Bangladesh",start:"2027-02-20",end:"2027-03-08",img:"images/controller-wood.jpg",organiser:"Port City Esports",desc:"Late-night fixtures after tarawih, double elimination so one bad evening never ends your run. Charity match on finals night."},
 {id:"t20",name:"Crownfall Academy League",game:"crownfall",format:"Round Robin",status:"open",prize:50000,entry:0,slots:16,filled:13,region:"Bangladesh",start:"2027-01-08",end:"2027-02-05",img:"images/arena-bot.jpg",organiser:"MindGames Asia",desc:"A free development league with weekly coaching reviews. Built for players climbing from Bronze to Platinum."},
 {id:"t21",name:"Shadowfall Arena Champions Tour",game:"shadowfall",format:"Double Elimination",status:"live",prize:900000,entry:3000,slots:32,filled:32,region:"South Asia",start:"2026-12-22",end:"2027-01-06",img:"images/game-over-neon.jpg",organiser:"ArenaClash Events",desc:"The richest Shadowfall bracket we have ever run. Lower-bracket survival matches are live tonight with elimination on the line."},
 {id:"t22",name:"Neon Strike Aim Arena 1v1",game:"neon-strike",format:"Single Elimination",status:"open",prize:45000,entry:200,slots:64,filled:44,region:"Global Online",start:"2027-01-03",end:"2027-01-04",img:"images/neon-desk.jpg",organiser:"PixelForge BD",desc:"Pure aim, no excuses. Sixty-four duelists, first to thirteen rounds, winner takes the loudest bragging rights on the platform."}];

const TEAMS=[
 {id:"tm1",name:"Dhaka Dynamos",game:"neon-strike",region:"Dhaka",elo:2840,wins:132,losses:41,trophies:9,fans:48200,founded:2022,img:"images/rgb-keyboard.jpg",tag:"DDX"},
 {id:"tm2",name:"Rift Reapers",game:"rift-legends",region:"Chattogram",elo:2915,wins:148,losses:52,trophies:11,fans:61500,founded:2021,img:"images/hero-arena.jpg",tag:"RFR"},
 {id:"tm3",name:"Shadow Syndicate",game:"shadowfall",region:"Khulna",elo:2765,wins:118,losses:47,trophies:7,fans:39800,founded:2022,img:"images/vr-player.jpg",tag:"SHS"},
 {id:"tm4",name:"Turbo Turtles",game:"turbo-drift",region:"Sylhet",elo:2510,wins:96,losses:58,trophies:4,fans:21400,founded:2023,img:"images/controller-hands.jpg",tag:"TBT"},
 {id:"tm5",name:"Goalstorm United",game:"goalstorm",region:"Dhaka",elo:2690,wins:121,losses:39,trophies:8,fans:54300,founded:2021,img:"images/goalstorm-tv.jpg",tag:"GSU"},
 {id:"tm6",name:"Crownfall Court",game:"crownfall",region:"Rajshahi",elo:2620,wins:104,losses:44,trophies:6,fans:18700,founded:2022,img:"images/chess-crown.jpg",tag:"CFC"},
 {id:"tm7",name:"Neon Nomads",game:"neon-strike",region:"Barishal",elo:2585,wins:99,losses:51,trophies:5,fans:26900,founded:2023,img:"images/neon-desk.jpg",tag:"NNM"},
 {id:"tm8",name:"Pixel Panthers",game:"rift-legends",region:"Dhaka",elo:2790,wins:127,losses:49,trophies:8,fans:44700,founded:2022,img:"images/pro-chair.jpg",tag:"PXP"},
 {id:"tm9",name:"Void Vipers",game:"shadowfall",region:"Rangpur",elo:2645,wins:108,losses:55,trophies:5,fans:23100,founded:2023,img:"images/vr-duo.jpg",tag:"VDV"},
 {id:"tm10",name:"Drift Dynasty",game:"turbo-drift",region:"Dhaka",elo:2705,wins:115,losses:42,trophies:7,fans:31200,founded:2022,img:"images/gaming-cafe.jpg",tag:"DRD"},
 {id:"tm11",name:"Mirpur Mavericks",game:"goalstorm",region:"Dhaka",elo:2540,wins:92,losses:47,trophies:3,fans:19800,founded:2023,img:"images/duo-controllers.jpg",tag:"MIR"},
 {id:"tm12",name:"Silent Gambit",game:"crownfall",region:"Mymensingh",elo:2475,wins:88,losses:52,trophies:3,fans:12400,founded:2023,img:"images/leaderboard-screen.jpg",tag:"SLG"},
 {id:"tm13",name:"Quantum Quokkas",game:"neon-strike",region:"Sylhet",elo:2410,wins:81,losses:57,trophies:2,fans:15900,founded:2024,img:"images/squad-couch.jpg",tag:"QQK"},
 {id:"tm14",name:"Arcane Archers",game:"rift-legends",region:"Cumilla",elo:2595,wins:101,losses:48,trophies:4,fans:22600,founded:2023,img:"images/player-focus.jpg",tag:"ACA"},
 {id:"tm15",name:"Final Circle FC",game:"shadowfall",region:"Narail",elo:2525,wins:94,losses:50,trophies:4,fans:17300,founded:2023,img:"images/crowd-arena.jpg",tag:"FCF"},
 {id:"tm16",name:"Apex Apexes",game:"turbo-drift",region:"Chattogram",elo:2380,wins:76,losses:60,trophies:1,fans:9800,founded:2024,img:"images/command-center.jpg",tag:"APX"}];
const ROSTER_NAMES=["Arif 'Vortex' Rahman","Tanvir 'SniperT' Islam","Nusrat 'Nova' Jahan","Rifat 'Clutch' Hasan","Sabbir 'Ghost' Ahmed","Mehedi 'Pulse' Karim","Farhan 'Frost' Chowdhury","Imran 'Blaze' Hossain","Sharmin 'Viper' Akter","Rakib 'Rogue' Mia","Hasan 'Havoc' Ali","Priya 'Pixel' Das","Shakil 'Storm' Khan","Tamim 'Turbo' Iqbal","Anika 'Aura' Rahman","Naim 'Nexus' Uddin"];
const ROLES=["Captain / IGL","Entry Fragger","Support","Sniper","Flex","Analyst"];
function rosterFor(team){const seed=team.id.charCodeAt(2)+team.id.charCodeAt(3);return [0,1,2,3,4].map(i=>({name:ROSTER_NAMES[(seed+i*3)%ROSTER_NAMES.length],role:ROLES[i],elo:team.elo-120+i*55,age:18+((seed+i*2)%9)}))}

const PLAYERS=[
 ["Vortex","Arif Rahman","neon-strike","Dhaka Dynamos",3120,1.84,71],["Nova","Nusrat Jahan","rift-legends","Rift Reapers",3085,1.62,69],
 ["Clutch","Rifat Hasan","shadowfall","Shadow Syndicate",3010,2.05,66],["SniperT","Tanvir Islam","neon-strike","Dhaka Dynamos",2975,1.91,68],
 ["Viper","Sharmin Akter","rift-legends","Pixel Panthers",2940,1.58,67],["Turbo","Tamim Iqbal","turbo-drift","Drift Dynasty",2890,1.34,64],
 ["Ghost","Sabbir Ahmed","shadowfall","Void Vipers",2865,1.97,63],["Aura","Anika Rahman","crownfall","Crownfall Court",2830,1.41,65],
 ["Frost","Farhan Chowdhury","neon-strike","Neon Nomads",2795,1.66,62],["Pixel","Priya Das","rift-legends","Arcane Archers",2760,1.52,61],
 ["Storm","Shakil Khan","goalstorm","Goalstorm United",2725,1.47,63],["Havoc","Hasan Ali","shadowfall","Final Circle FC",2690,1.78,59],
 ["Rogue","Rakib Mia","neon-strike","Quantum Quokkas",2655,1.59,58],["Nexus","Naim Uddin","rift-legends","Rift Reapers",2620,1.49,60],
 ["Blaze","Imran Hossain","turbo-drift","Turbo Turtles",2585,1.28,57],["Pulse","Mehedi Karim","goalstorm","Mirpur Mavericks",2550,1.38,56],
 ["Onyx","Sakib Chowdhury","neon-strike","Neon Nomads",2515,1.54,55],["Echo","Mitu Rani","rift-legends","Pixel Panthers",2480,1.44,56],
 ["Drift","Arman Sheikh","turbo-drift","Apex Apexes",2445,1.22,54],["Gambit","Riyad Mahmud","crownfall","Silent Gambit",2410,1.31,53],
 ["Wraith","Kamal Hossain","shadowfall","Shadow Syndicate",2375,1.69,52],["Lotus","Farzana Islam","neon-strike","Dhaka Dynamos",2340,1.47,54],
 ["Comet","Shanto Das","goalstorm","Goalstorm United",2305,1.29,51],["Rune","Tahmid Hasan","crownfall","Crownfall Court",2270,1.24,52],
 ["Haze","Rony Barua","rift-legends","Arcane Archers",2235,1.36,50],["Sable","Nabila Ferdous","shadowfall","Void Vipers",2200,1.58,49],
 ["Orbit","Jubayer Ahmed","turbo-drift","Drift Dynasty",2165,1.18,48],["Quill","Sadia Afrin","crownfall","Silent Gambit",2130,1.16,47],
 ["Raptor","Bipul Chandra","neon-strike","Quantum Quokkas",2095,1.41,46],["Mirage","Lima Khatun","goalstorm","Mirpur Mavericks",2060,1.21,45]
].map((p,i)=>({rank:i+1,ign:p[0],name:p[1],game:p[2],team:p[3],elo:p[4],kd:p[5],win:p[6]}));
function tierOf(elo){return elo>=2900?"Pro":elo>=2700?"Diamond":elo>=2500?"Platinum":elo>=2300?"Gold":elo>=2100?"Silver":"Bronze"}

const MATCHES=[
 {id:"m1",t:"t02",a:"Rift Reapers",b:"Pixel Panthers",sa:2,sb:1,state:"live",when:"Semifinal 1 · Map 4",viewers:18420},
 {id:"m2",t:"t21",a:"Shadow Syndicate",b:"Void Vipers",sa:87,sb:79,state:"live",when:"Lower bracket R3 · Game 5",viewers:12930},
 {id:"m3",t:"t05",a:"Goalstorm United",b:"Mirpur Mavericks",sa:3,sb:2,state:"live",when:"Matchday 9 · 78th minute",viewers:8410},
 {id:"m4",t:"t02",a:"Arcane Archers",b:"Rift Reapers",sa:0,sb:0,state:"upcoming",when:"Today 21:00 · Semifinal 2",viewers:0},
 {id:"m5",t:"t21",a:"Final Circle FC",b:"Shadow Syndicate",sa:0,sb:0,state:"upcoming",when:"Tomorrow 19:30 · Upper final",viewers:0},
 {id:"m6",t:"t05",a:"Mirpur Mavericks",b:"Goalstorm United",sa:0,sb:0,state:"upcoming",when:"Sat 20:00 · Matchday 10",viewers:0},
 {id:"m7",t:"t17",a:"Rift Reapers",b:"Arcane Archers",sa:3,sb:1,state:"done",when:"Grand final · 20 Dec",viewers:41200},
 {id:"m8",t:"t10",a:"Drift Dynasty",b:"Turbo Turtles",sa:2,sb:1,state:"done",when:"Grand final · 13 Dec",viewers:9600},
 {id:"m9",t:"t14",a:"Crownfall Court",b:"Silent Gambit",sa:4,sb:2,state:"done",when:"Grand final · 2 Dec",viewers:5300},
 {id:"m10",t:"t01",a:"Dhaka Dynamos",b:"Neon Nomads",sa:0,sb:0,state:"upcoming",when:"16 Jan 18:00 · Opening match",viewers:0}];
const WINNERS=[
 {team:"Rift Reapers",event:"Rift Legends Legends' Return",prize:300000,date:"20 Dec 2026",img:"images/stadium.jpg"},
 {team:"Drift Dynasty",event:"Turbo Drift GP Midnight Series",prize:45000,date:"13 Dec 2026",img:"images/controller-hands.jpg"},
 {team:"Crownfall Court",event:"Crownfall Blitz Championship",prize:35000,date:"2 Dec 2026",img:"images/leaderboard-screen.jpg"},
 {team:"Dhaka Dynamos",event:"Neon Strike Autumn Major",prize:250000,date:"16 Nov 2026",img:"images/rgb-keyboard.jpg"}];
const REVIEWS=[
 {name:"Rifat Hasan",role:"Captain, Shadow Syndicate",stars:5,text:"Check-in opened exactly on time, the bracket updated the second we reported scores, and our prize landed in the wallet ledger the same night. This is how every organiser should run it."},
 {name:"Nusrat Jahan",role:"Mid laner, Rift Reapers",stars:5,text:"We registered in four minutes, roster rules were crystal clear, and the dispute desk answered in under an hour during semifinals. Zero chaos."},
 {name:"Arman Sheikh",role:"Organiser, DriftWorks",stars:5,text:"I moved our whole racing series here. Slots, entry fees, promo codes and payouts are all in one console — I finally stopped juggling spreadsheets."},
 {name:"Priya Das",role:"Support, Arcane Archers",stars:4,text:"The leaderboard tiers gave our academy players a real target to chase. Would love more LAN qualifiers outside Dhaka, but online runs flawlessly."}];
const PLANS=[
 {id:"community",name:"Community",price:0,tag:"For campus and cafe cups",feats:["Up to 32 teams per event","Single & double elimination brackets","Registration + check-in window","Public match pages","Community support"]},
 {id:"organiser",name:"Organiser",price:1499,tag:"For weekly leagues",hot:true,feats:["Unlimited teams and events","Swiss + round robin formats","Entry-fee collection via bKash, Nagad & card","Promo codes and prize ledger","Dispute desk and score verification","Priority support"]},
 {id:"pro",name:"Pro League",price:4999,tag:"For broadcast-grade seasons",feats:["Everything in Organiser","Custom branding and sponsor slots","Analyst stats exports","Dedicated tournament admin","API access for overlays","Same-day payout processing"]}];

/* ---------------- state ---------------- */
const user=()=>store.get("session",null);
const myTournaments=()=>store.get("created",[]);
const allTournaments=()=>[...myTournaments(),...TOURNAMENTS];
const regs=()=>store.get("regs",[]);
const filledOf=t=>t.filled+regs().filter(r=>r.tid===t.id).length;
function notify(text){const n=store.get("notifs",[]);n.unshift({text,at:new Date().toLocaleString("en-GB")});store.set("notifs",n.slice(0,30))}
function ledger(label,amount){const l=store.get("ledger",[]);l.unshift({label,amount,at:new Date().toLocaleDateString("en-GB")});store.set("ledger",l)}
const statusBadge=s=>({open:'<span class="badge open">Registration open</span>',live:'<span class="badge live">● Live now</span>',soon:'<span class="badge soon">Upcoming</span>',done:'<span class="badge done">Completed</span>'}[s]||"");
const fmtDate=d=>new Date(d+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});

/* ---------------- chrome ---------------- */
function chrome(){
 const page=document.body.dataset.page||"";
 const links=[["index.html","Home","home"],["tournaments.html","Tournaments","tournaments"],["teams.html","Teams","teams"],["players.html","Leaderboard","players"],["matches.html","Matches","matches"],["studio.html","Organiser Studio","studio"],["pricing.html","Pricing","pricing"]];
 const u=user();
 const head=document.createElement("header");
 head.innerHTML=`<div class="wrap nav"><a class="logo" href="index.html">Arena<b>Clash</b><span>.</span></a>
 <nav id="mainNav">${links.map(l=>`<a href="${l[0]}" class="${page===l[2]?"on":""}">${l[1]}</a>`).join("")}</nav>
 <button class="iconbtn" id="themeBtn" title="Toggle theme" aria-label="Toggle theme">◐</button>
 ${u?`<a class="btn sm cy" href="dashboard.html">${esc(u.name.split(" ")[0])}'s HQ</a>`:`<a class="btn sm ghost" href="login.html">Log in</a><a class="btn sm" href="signup.html">Join free</a>`}
 <button class="iconbtn burger" id="burger" aria-label="Menu">☰</button></div>`;
 document.body.prepend(head);
 const foot=document.createElement("footer");
 foot.innerHTML=`<div class="wrap"><div class="foot-grid">
 <div><a class="logo" href="index.html">Arena<b>Clash</b><span>.</span></a>
 <p class="muted" style="margin-top:12px;max-width:38ch">Bangladesh's home for competitive play — brackets, leagues, leaderboards and prize payouts for every squad that shows up ready.</p>
 <p class="muted" style="margin-top:10px">House 12, Road 5, Dhanmondi, Dhaka 1205<br>hello@arenaclash.gg · +880 1700-000000</p></div>
 <div><h4>Compete</h4><a href="tournaments.html">Tournaments</a><a href="matches.html">Live matches</a><a href="teams.html">Teams</a><a href="players.html">Leaderboard</a></div>
 <div><h4>Organise</h4><a href="studio.html">Organiser Studio</a><a href="pricing.html">Organiser plans</a><a href="dashboard.html">My HQ</a><a href="faq.html">Fair-play rules</a></div>
 <div><h4>Company</h4><a href="about.html">About us</a><a href="contact.html">Contact</a><a href="faq.html">FAQ</a><a href="signup.html">Create account</a></div>
 </div><p class="muted" style="margin-top:28px;font-size:.86rem">© 2026 ArenaClash Ltd. Play fair, check in on time, respect the bracket.</p></div>`;
 document.body.appendChild(foot);
 $("#burger").onclick=()=>$("#mainNav").classList.toggle("open");
 $("#themeBtn").onclick=()=>{const cur=document.documentElement.dataset.theme==="light"?"dark":"light";document.documentElement.dataset.theme=cur;store.set("theme",cur);toast(cur==="light"?"Light theme on":"Dark arena theme on")};
}
document.documentElement.dataset.theme=store.get("theme","dark")==="light"?"light":"dark";

/* ---------------- shared cards ---------------- */
function tourneyCard(t){
 const filled=filledOf(t),left=Math.max(0,t.slots-filled),pct=Math.min(100,Math.round(filled/t.slots*100));
 return `<article class="card"><a href="tournament.html?id=${t.id}"><img class="thumb" src="${t.img}" alt="${esc(t.name)}"></a><div class="body">
 <div class="badges">${statusBadge(t.status)}<span class="badge">${esc(gameName(t.game))}</span>${t.entry===0?'<span class="badge free">Free entry</span>':""}</div>
 <h3><a href="tournament.html?id=${t.id}">${esc(t.name)}</a></h3>
 <p class="prize" style="margin-top:6px">${tk(t.prize)} <span class="muted" style="font-size:.82rem;font-weight:600">prize pool</span></p>
 <div class="meta"><span>Format<br><b>${esc(t.format)}</b></span><span>Entry fee<br><b>${t.entry===0?"Free":tk(t.entry)}</b></span>
 <span>Starts<br><b>${fmtDate(t.start)}</b></span><span>Region<br><b>${esc(t.region)}</b></span></div>
 <div class="bar"><i style="width:${pct}%"></i></div>
 <p class="muted" style="font-size:.86rem">${filled}/${t.slots} slots filled${t.status==="open"?` · <b class="cyan">${left} left</b>`:""}</p>
 <div style="display:flex;gap:9px;margin-top:13px;flex-wrap:wrap">
 <a class="btn sm ghost" href="tournament.html?id=${t.id}">View bracket</a>
 ${t.status==="open"?`<a class="btn sm" href="register.html?id=${t.id}">Register team</a>`:t.status==="live"?`<a class="btn sm" href="matches.html">Watch live</a>`:`<a class="btn sm ghost" href="tournament.html?id=${t.id}">Details</a>`}
 </div></div></article>`;
}
function matchCard(m){
 const t=allTournaments().find(x=>x.id===m.t);
 const reminders=store.get("reminders",[]);
 const tag=m.state==="live"?'<span class="badge live">● Live</span>':m.state==="upcoming"?'<span class="badge soon">Upcoming</span>':'<span class="badge done">Final</span>';
 return `<div class="match ${m.state==="upcoming"?"up":m.state==="done"?"fin":""}">
 <div class="badges">${tag}<span class="badge">${t?esc(gameName(t.game)):""}</span></div>
 <div class="vs"><span>${esc(m.a)}</span><span class="score" data-score="${m.id}">${m.state==="upcoming"?"vs":m.sa+" – "+m.sb}</span><span style="text-align:right">${esc(m.b)}</span></div>
 <p class="muted" style="font-size:.88rem;margin-top:6px">${t?`<a class="cyan" href="tournament.html?id=${t.id}">${esc(t.name)}</a> · `:""}${esc(m.when)}${m.state==="live"?` · <span data-viewers="${m.id}">${fmtN(m.viewers)}</span> watching`:""}</p>
 <div style="margin-top:11px;display:flex;gap:8px;flex-wrap:wrap">
 ${m.state==="live"?`<button class="btn sm" data-watch="${m.id}">Watch stream</button>`:""}
 ${m.state==="upcoming"?`<button class="btn sm ghost" data-remind="${m.id}">${reminders.includes(m.id)?"✓ Reminder set":"Remind me"}</button>`:""}
 ${m.state==="done"?`<button class="btn sm ghost" data-recap="${m.id}">Match recap</button>`:""}
 </div></div>`;
}
function bindMatchButtons(root=document){
 root.querySelectorAll("[data-watch]").forEach(b=>b.onclick=()=>{const m=MATCHES.find(x=>x.id===b.dataset.watch);openModal(`<h3>● Live — ${esc(m.a)} vs ${esc(m.b)}</h3><p class="muted" style="margin:10px 0">${esc(m.when)}. The broadcast desk is live with analyst commentary in Bangla and English.</p><img src="images/crowd-arena.jpg" alt="Arena crowd" style="width:100%;height:200px;object-fit:cover"><p style="margin-top:12px">Current score <b class="cyan">${m.sa} – ${m.sb}</b> · ${fmtN(m.viewers)} watching</p><button class="btn wide" style="margin-top:14px" onclick="closeModal()">Back to matches</button>`)});
 root.querySelectorAll("[data-remind]").forEach(b=>b.onclick=()=>{let r=store.get("reminders",[]);const id=b.dataset.remind;if(r.includes(id)){r=r.filter(x=>x!==id);toast("Reminder removed")}else{r.push(id);toast("Reminder set — we will ping you 30 minutes before start");notify("Match reminder set for "+id.toUpperCase())}store.set("reminders",r);b.textContent=r.includes(id)?"✓ Reminder set":"Remind me"});
 root.querySelectorAll("[data-recap]").forEach(b=>b.onclick=()=>{const m=MATCHES.find(x=>x.id===b.dataset.recap);openModal(`<h3>Match recap</h3><p style="margin:12px 0"><b>${esc(m.a)}</b> ${m.sa} – ${m.sb} <b>${esc(m.b)}</b></p><p class="muted">${esc(m.when)}. Full VOD, round-by-round stats and player ratings are saved to the tournament page for registered teams.</p><button class="btn wide" style="margin-top:16px" onclick="closeModal()">Close</button>`)});
}
function openModal(html){closeModal();const d=document.createElement("div");d.className="modal-bg";d.id="modalBg";d.innerHTML=`<div class="modal">${html}</div>`;d.onclick=e=>{if(e.target===d)closeModal()};document.body.appendChild(d)}
function closeModal(){const m=$("#modalBg");if(m)m.remove()}

/* ---------------- home ---------------- */
function pageHome(){
 const live=MATCHES.filter(m=>m.state==="live");
 $("#liveStrip").innerHTML=live.map(matchCard).join("");bindMatchButtons();
 const feat=allTournaments().filter(t=>t.status==="open"||t.status==="live").sort((a,b)=>b.prize-a.prize).slice(0,6);
 $("#featured").innerHTML=feat.map(tourneyCard).join("");
 $("#topTeams").innerHTML=[...TEAMS].sort((a,b)=>b.elo-a.elo).slice(0,4).map((t,i)=>`
  <div class="card"><div class="body"><div class="rowflex"><div class="avatar">${t.tag}</div><div><h3><a href="team.html?id=${t.id}">${esc(t.name)}</a></h3><p class="muted" style="font-size:.88rem">#${i+1} · ${esc(gameName(t.game))} · ${esc(t.region)}</p></div></div>
  <div class="meta"><span>ELO<br><b>${t.elo}</b></span><span>Trophies<br><b>🏆 ${t.trophies}</b></span><span>Record<br><b>${t.wins}W – ${t.losses}L</b></span><span>Fans<br><b>${fmtN(t.fans)}</b></span></div>
  <a class="btn sm ghost" href="team.html?id=${t.id}">Team profile</a></div></div>`).join("");
 $("#topPlayers").innerHTML=`<table><tr><th>#</th><th>Player</th><th>Team</th><th>ELO</th><th>Tier</th></tr>${PLAYERS.slice(0,5).map(p=>`<tr><td class="rank">${p.rank}</td><td><b>${esc(p.ign)}</b> <span class="muted">${esc(p.name)}</span></td><td>${esc(p.team)}</td><td><b>${p.elo}</b></td><td><span class="tier ${tierOf(p.elo).toLowerCase()}">${tierOf(p.elo)}</span></td></tr>`).join("")}</table>`;
 $("#winners").innerHTML=WINNERS.map(w=>`<article class="card"><img class="thumb" src="${w.img}" alt="${esc(w.team)} celebrating"><div class="body"><div class="badges"><span class="badge done">🏆 Champions</span></div><h3>${esc(w.team)}</h3><p class="muted">${esc(w.event)}</p><p style="margin-top:8px"><b class="gold">${tk(w.prize)}</b> <span class="muted">· ${w.date}</span></p></div></article>`).join("");
 $("#reviews").innerHTML=REVIEWS.map(r=>`<div class="card"><div class="body"><div class="stars">${"★".repeat(r.stars)}${"☆".repeat(5-r.stars)}</div><p style="margin:10px 0">“${esc(r.text)}”</p><div class="rowflex"><div class="avatar">${initials(r.name)}</div><div><b>${esc(r.name)}</b><p class="muted" style="font-size:.86rem">${esc(r.role)}</p></div></div></div></div>`).join("");
 /* animated counters */
 $$("[data-count]").forEach(el=>{const target=+el.dataset.count;let cur=0;const step=Math.max(1,Math.round(target/60));const iv=setInterval(()=>{cur+=step;if(cur>=target){cur=target;clearInterval(iv)}el.textContent=fmtN(cur)},24)});
 /* live score ticker */
 setInterval(()=>{live.forEach(m=>{if(Math.random()<0.5){if(Math.random()<0.5)m.sa++;else m.sb++;const el=document.querySelector(`[data-score="${m.id}"]`);if(el)el.textContent=m.sa+" – "+m.sb}m.viewers+=Math.round(Math.random()*160-40);const v=document.querySelector(`[data-viewers="${m.id}"]`);if(v)v.textContent=fmtN(m.viewers)})},4200);
}

/* ---------------- tournaments list ---------------- */
function pageTournaments(){
 const gsel=$("#fGame");GAMES.forEach(g=>gsel.insertAdjacentHTML("beforeend",`<option value="${g.id}">${g.name} (${g.genre})</option>`));
 function render(){
  const q=$("#fSearch").value.toLowerCase(),g=gsel.value,f=$("#fFormat").value,s=$("#fStatus").value,e=$("#fEntry").value,sort=$("#fSort").value;
  let list=allTournaments().filter(t=>(!q||t.name.toLowerCase().includes(q)||gameName(t.game).toLowerCase().includes(q))&&(!g||t.game===g)&&(!f||t.format===f)&&(!s||t.status===s)&&(!e||(e==="free"?t.entry===0:t.entry>0)));
  if(sort==="prize")list.sort((a,b)=>b.prize-a.prize);
  else if(sort==="date")list.sort((a,b)=>a.start.localeCompare(b.start));
  else if(sort==="slots")list.sort((a,b)=>(a.slots-filledOf(a))-(b.slots-filledOf(b)));
  $("#tGrid").innerHTML=list.length?list.map(tourneyCard).join(""):`<div class="empty" style="grid-column:1/-1"><h3>No tournaments match those filters</h3><p>Try a different game or clear the entry filter.</p><br><button class="btn sm" id="clearF">Clear filters</button></div>`;
  $("#tCount").textContent=list.length+" tournament"+(list.length===1?"":"s");
  const c=$("#clearF");if(c)c.onclick=()=>{["fSearch","fGame","fFormat","fStatus","fEntry"].forEach(id=>$("#"+id).value="");render()};
 }
 ["fSearch","fGame","fFormat","fStatus","fEntry","fSort"].forEach(id=>$("#"+id).addEventListener("input",render));
 render();
}

/* ---------------- tournament detail ---------------- */
function bracketHTML(t){
 const pool=[...TEAMS].filter(x=>x.game===t.game).concat(TEAMS.filter(x=>x.game!==t.game));
 const names=pool.slice(0,8).map(x=>x.name);
 const seed=t.id.charCodeAt(1)*7;
 const sc=(a,b)=>{const x=(seed+a*3+b)%4,y=(seed+a+b*5)%4;return x===y?[x+1,y]:[x,y]};
 const qf=[0,1,2,3].map(i=>({a:names[i*2],b:names[i*2+1],s:sc(i,1)}));
 const win=m=>m.s[0]>m.s[1]?m.a:m.b;
 const sf=[0,1].map(i=>({a:win(qf[i*2]),b:win(qf[i*2+1]),s:sc(i,4)}));
 const fin={a:win(sf[0]),b:win(sf[1]),s:sc(2,7)};
 const played=t.status==="live"||t.status==="done";
 const bm=(m,show)=>`<div class="bmatch"><div class="bteam ${show&&m.s[0]>m.s[1]?"win":""}"><span>${esc(m.a)}</span><span class="sc">${show?m.s[0]:"–"}</span></div><div class="bteam ${show&&m.s[1]>m.s[0]?"win":""}"><span>${esc(m.b)}</span><span class="sc">${show?m.s[1]:"–"}</span></div></div>`;
 return `<div class="bracket">
 <div class="bcol"><h4>Quarterfinals</h4>${qf.map(m=>bm(m,played)).join("")}</div>
 <div class="bcol"><h4>Semifinals</h4>${sf.map(m=>bm(m,played)).join("")}</div>
 <div class="bcol"><h4>Grand final</h4>${bm(fin,t.status==="done")}<p class="muted" style="text-align:center;font-size:.88rem">Best of five · LAN stage</p></div>
 <div class="bcol"><h4>Champion</h4><div class="champ"><div style="font-size:2.2rem">🏆</div><h3>${t.status==="done"?esc(win(fin)):"To be decided"}</h3><p class="muted">${t.status==="done"?"Champions · "+tk(Math.round(t.prize*0.5)):"Winner takes "+tk(Math.round(t.prize*0.5))}</p></div></div></div>`;
}
function standingsHTML(t){
 const pool=[...TEAMS].filter(x=>x.game===t.game).concat(TEAMS.filter(x=>x.game!==t.game)).slice(0,8);
 const rows=pool.map((x,i)=>{const p=9+((i*3)%5),w=Math.max(2,p-2-i),d=i%3,l=Math.max(0,p-w-d);return{name:x.name,p,w,d,l,pts:w*3+d}}).sort((a,b)=>b.pts-a.pts);
 return `<table><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>Pts</th></tr>${rows.map((r,i)=>`<tr><td class="rank">${i+1}</td><td><b>${esc(r.name)}</b></td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td><b class="cyan">${r.pts}</b></td></tr>`).join("")}</table>`;
}
function pageTournament(){
 const t=allTournaments().find(x=>x.id===qs("id"))||TOURNAMENTS[0];
 document.title=t.name+" — ArenaClash";
 const filled=filledOf(t),left=Math.max(0,t.slots-filled);
 const split=[[1,50],[2,25],["3–4",8],["5–8",2.25]];
 const regTeams=[...TEAMS].filter(x=>x.game===t.game).concat(TEAMS.filter(x=>x.game!==t.game)).slice(0,Math.min(8,filled));
 $("#detail").innerHTML=`
 <div class="banner"><img src="${t.img}" alt="${esc(t.name)}"><div class="cap"><div class="badges">${statusBadge(t.status)}<span class="badge">${esc(gameName(t.game))}</span><span class="badge">${esc(t.format)}</span></div>
 <h1 style="font-size:clamp(1.7rem,4vw,2.7rem)">${esc(t.name)}</h1><p>Organised by ${esc(t.organiser)} · ${esc(t.region)}</p></div></div>
 <div class="split" style="margin-top:24px"><div>
 <div class="panel"><h2>Overview</h2><p class="muted">${esc(t.desc)}</p>
 <div class="meta" style="margin-top:14px"><span>Prize pool<br><b class="gold">${tk(t.prize)}</b></span><span>Entry fee<br><b>${t.entry===0?"Free":tk(t.entry)+" per team"}</b></span>
 <span>Dates<br><b>${fmtDate(t.start)} – ${fmtDate(t.end)}</b></span><span>Slots<br><b>${filled}/${t.slots} filled</b></span></div>
 <div class="bar"><i style="width:${Math.min(100,filled/t.slots*100)}%"></i></div>
 ${t.status==="open"?`<a class="btn" href="register.html?id=${t.id}" style="margin-top:12px">Register your team — ${left} slots left</a>`:t.status==="live"?`<a class="btn" href="matches.html" style="margin-top:12px">● Watch live matches</a>`:`<p class="muted" style="margin-top:10px">${t.status==="soon"?"Registration opens soon — set a reminder from the matches page.":"This event has finished. Browse open brackets to enter the next one."}</p><a class="btn ghost" href="tournaments.html" style="margin-top:8px">Browse tournaments</a>`}
 </div>
 <div class="panel"><h2>${t.format==="Round Robin"?"League standings":"Bracket"}</h2><p class="muted" style="margin-bottom:14px">${t.format==="Round Robin"?"Top four advance to the playoff weekend.":"Winners advance automatically when scores are verified."}</p>
 ${t.format==="Round Robin"?standingsHTML(t):bracketHTML(t)}</div>
 <div class="panel"><h2>Schedule</h2><table><tr><th>Stage</th><th>Date</th><th>Check-in</th></tr>
 <tr><td>Registration closes</td><td>${fmtDate(t.start)}</td><td>—</td></tr>
 <tr><td>Opening matches</td><td>${fmtDate(t.start)}</td><td>60 min before</td></tr>
 <tr><td>Semifinals</td><td>${fmtDate(t.end)}</td><td>45 min before</td></tr>
 <tr><td>Grand final & prize ceremony</td><td>${fmtDate(t.end)}</td><td>60 min before</td></tr></table></div>
 <div class="panel"><h2>Rules</h2><ul style="margin-left:18px;color:var(--muted)">
 <li>Rosters lock at check-in; one substitute allowed per team.</li>
 <li>Check-in opens 60 minutes before your match and closes 10 minutes before start — late teams forfeit the first map.</li>
 <li>Captains report scores within 15 minutes with a screenshot; disputes go to the admin desk with VOD timestamps.</li>
 <li>Smurfing, account sharing and third-party software mean instant disqualification and a platform ban.</li>
 <li>Prizes are credited to the captain's ArenaClash wallet within 24 hours of the final and can be withdrawn to bKash or Nagad.</li></ul></div>
 </div><div>
 <div class="panel"><h3>Prize split</h3><table style="margin-top:12px"><tr><th>Place</th><th>Share</th><th>Payout</th></tr>
 ${split.map(s=>`<tr><td>${s[0]}</td><td>${s[1]}%</td><td><b class="gold">${tk(Math.round(t.prize*s[1]/100))}</b></td></tr>`).join("")}</table>
 <p class="muted" style="margin-top:10px;font-size:.88rem">Payouts recorded in your wallet ledger with a transaction reference.</p></div>
 <div class="panel"><h3>Registered teams (${filled})</h3>${regTeams.map(x=>`<div class="rowflex" style="margin-top:12px"><div class="avatar">${x.tag}</div><div><b><a href="team.html?id=${x.id}">${esc(x.name)}</a></b><p class="muted" style="font-size:.85rem">ELO ${x.elo} · ${esc(x.region)}</p></div></div>`).join("")}
 ${filled>regTeams.length?`<p class="muted" style="margin-top:12px">+ ${filled-regTeams.length} more squads already checked in.</p>`:""}</div>
 <div class="panel"><h3>Need a squad?</h3><p class="muted" style="margin:8px 0 12px">Browse ranked teams and free agents looking for a roster spot.</p><a class="btn ghost sm" href="teams.html">Find a team</a> <a class="btn ghost sm" href="players.html">Free agents</a></div>
 </div></div>`;
}

/* ---------------- registration flow ---------------- */
function pageRegister(){
 if(!user()){location.href="login.html?next="+encodeURIComponent("register.html?id="+(qs("id")||"t01"));return}
 const t=allTournaments().find(x=>x.id===qs("id"))||TOURNAMENTS[0];
 if(t.status!=="open"){toast("Registration is not open for that event");location.href="tournament.html?id="+t.id;return}
 let step=1,payMethod="bKash",promo=0;
 const data={teamMode:"existing",teamId:TEAMS[0].id,newTeam:"",roster:[["","Captain / IGL"],["","Entry Fragger"],["","Support"],["","Sniper"],["","Flex"]],captain:"",phone:"",email:user().email};
 const root=$("#regRoot");
 function stepsBar(){return `<div class="steps">${["Team","Roster","Captain","Payment","Confirmed"].map((s,i)=>`<div class="step ${step===i+1?"on":step>i+1?"done":""}">${i+1}. ${s}</div>`).join("")}</div>`}
 function render(){
  let body="";
  if(step===1)body=`<h3>Which team is entering ${esc(t.name)}?</h3>
   <div class="payopts"><div class="payopt ${data.teamMode==="existing"?"on":""}" data-mode="existing">Existing team</div>
   <div class="payopt ${data.teamMode==="new"?"on":""}" data-mode="new">Create new team</div></div>
   ${data.teamMode==="existing"?`<label>Your team</label><select id="rTeam">${TEAMS.map(x=>`<option value="${x.id}" ${x.id===data.teamId?"selected":""}>${esc(x.name)} — ELO ${x.elo} (${esc(gameName(x.game))})</option>`).join("")}</select>`
   :`<label>New team name</label><input id="rNewTeam" placeholder="e.g. Narail Night Owls" value="${esc(data.newTeam)}">`}
   <p class="err" id="rErr"></p><button class="btn wide" id="rNext">Continue to roster →</button>`;
  else if(step===2)body=`<h3>Starting roster (5 players)</h3><p class="muted">In-game names must match the accounts used on match day. One substitute can be added later from your HQ.</p>
   <div style="margin-top:14px">${data.roster.map((r,i)=>`<div class="roster-row"><input placeholder="Player ${i+1} in-game name" value="${esc(r[0])}" data-ign="${i}"><select data-role="${i}">${ROLES.map(role=>`<option ${role===r[1]?"selected":""}>${role}</option>`).join("")}</select></div>`).join("")}</div>
   <p class="err" id="rErr"></p><div style="display:flex;gap:10px"><button class="btn ghost" id="rBack">← Back</button><button class="btn" id="rNext" style="flex:1">Continue →</button></div>`;
  else if(step===3)body=`<h3>Captain contact</h3><p class="muted">Match invites, check-in links and prize payouts go to the captain.</p>
   <label>Captain full name</label><input id="rCaptain" value="${esc(data.captain)}" placeholder="Your full name">
   <label>Mobile number (bKash / Nagad)</label><input id="rPhone" value="${esc(data.phone)}" placeholder="01XXXXXXXXX">
   <label>Email</label><input id="rEmail" value="${esc(data.email)}" placeholder="you@example.com">
   <p class="err" id="rErr"></p><div style="display:flex;gap:10px"><button class="btn ghost" id="rBack">← Back</button><button class="btn" id="rNext" style="flex:1">Continue to payment →</button></div>`;
  else if(step===4){const total=Math.max(0,t.entry-promo);
   body=`<h3>Entry fee checkout</h3>
   <table style="margin:12px 0"><tr><td>${esc(t.name)} entry</td><td style="text-align:right"><b>${t.entry===0?"Free":tk(t.entry)}</b></td></tr>
   ${promo?`<tr><td>Promo discount</td><td style="text-align:right" class="cyan"><b>−${tk(promo)}</b></td></tr>`:""}
   <tr><td><b>Total due</b></td><td style="text-align:right"><b class="gold">${total===0?"Free":tk(total)}</b></td></tr></table>
   ${total>0?`<label>Pay with</label><div class="payopts">${["bKash","Nagad","Card"].map(m=>`<div class="payopt ${payMethod===m?"on":""}" data-pay="${m}">${m==="Card"?"💳 Card":m}</div>`).join("")}</div>
   <label>${payMethod==="Card"?"Card number":"Your "+payMethod+" number"}</label><input id="rPayId" placeholder="${payMethod==="Card"?"4242 4242 4242 4242":"01XXXXXXXXX"}">`:`<p class="muted">This event is free to enter — no payment needed.</p>`}
   <label>Promo code <span class="muted">(try CLASH10 for 10% off)</span></label>
   <div style="display:flex;gap:9px"><input id="rPromo" placeholder="Promo code" style="flex:1"><button class="btn ghost" id="rApply">Apply</button></div>
   <p class="err" id="rErr"></p><div style="display:flex;gap:10px"><button class="btn ghost" id="rBack">← Back</button><button class="btn" id="rNext" style="flex:1">${total===0?"Confirm registration":"Pay "+tk(total)+" & register"}</button></div>`}
  else{const reg=regs()[0];
   body=`<div style="text-align:center"><div style="font-size:3rem">🎉</div><h3>You're in, ${esc(reg.teamName)}!</h3>
   <p class="muted" style="margin:10px 0">Registration ID <b class="cyan">${reg.id}</b> for ${esc(t.name)}.<br>Check-in opens 60 minutes before your first match on ${fmtDate(t.start)}.</p>
   <table style="text-align:left;margin:14px 0"><tr><td>Team</td><td><b>${esc(reg.teamName)}</b></td></tr>
   <tr><td>Captain</td><td><b>${esc(reg.captain)}</b></td></tr>
   <tr><td>Entry paid</td><td><b>${reg.paid===0?"Free":tk(reg.paid)+" via "+esc(reg.method)}</b></td></tr>
   <tr><td>Status</td><td><b class="cyan">Registered — check-in pending</b></td></tr></table>
   <a class="btn" href="dashboard.html">Go to my HQ & check in</a> <a class="btn ghost" href="tournament.html?id=${t.id}">View bracket</a></div>`}
  root.innerHTML=`<div class="form-card wide"><p class="eyebrow">Team registration</p><h2 style="margin-bottom:4px">${esc(t.name)}</h2>
  <p class="muted" style="margin-bottom:18px">${esc(gameName(t.game))} · ${esc(t.format)} · ${fmtDate(t.start)} · Prize pool <b class="gold">${tk(t.prize)}</b> · ${Math.max(0,t.slots-filledOf(t))} slots left</p>
  ${stepsBar()}${body}</div>`;
  root.querySelectorAll("[data-mode]").forEach(el=>el.onclick=()=>{data.teamMode=el.dataset.mode;render()});
  root.querySelectorAll("[data-pay]").forEach(el=>el.onclick=()=>{payMethod=el.dataset.pay;render()});
  const back=$("#rBack");if(back)back.onclick=()=>{step--;render()};
  const apply=$("#rApply");if(apply)apply.onclick=()=>{const code=$("#rPromo").value.trim().toUpperCase();if(code==="CLASH10"){promo=Math.round(t.entry*0.10);toast("CLASH10 applied — 10% off")}else if(code==="ARENA25"){promo=Math.round(t.entry*0.25);toast("ARENA25 applied — 25% off")}else{$("#rErr").textContent="That promo code is not valid for this event.";return}render()};
  const next=$("#rNext");if(next)next.onclick=()=>{
   const err=m=>{$("#rErr").textContent=m};
   if(step===1){if(data.teamMode==="existing")data.teamId=$("#rTeam").value;else{data.newTeam=$("#rNewTeam").value.trim();if(data.newTeam.length<3)return err("Give your new team a name of at least 3 characters.")}step=2;render()}
   else if(step===2){data.roster=data.roster.map((r,i)=>[root.querySelector(`[data-ign="${i}"]`).value.trim(),root.querySelector(`[data-role="${i}"]`).value]);
     if(data.roster.some(r=>r[0].length<2))return err("Every starting player needs an in-game name.");
     if(new Set(data.roster.map(r=>r[0].toLowerCase())).size<5)return err("In-game names must be unique across the roster.");step=3;render()}
   else if(step===3){data.captain=$("#rCaptain").value.trim();data.phone=$("#rPhone").value.trim();data.email=$("#rEmail").value.trim();
     if(data.captain.length<3)return err("Enter the captain's full name.");
     if(!/^01[3-9]\d{8}$/.test(data.phone))return err("Enter a valid 11-digit Bangladeshi mobile number.");
     if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))return err("Enter a valid email address.");step=4;render()}
   else if(step===4){const total=Math.max(0,t.entry-promo);
     if(total>0){const pid=$("#rPayId").value.replace(/[\s-]/g,"");
       if(payMethod==="Card"&&!/^\d{16}$/.test(pid))return err("Enter the 16-digit card number.");
       if(payMethod!=="Card"&&!/^01[3-9]\d{8}$/.test(pid))return err("Enter the 11-digit "+payMethod+" number to charge.")}
     const teamName=data.teamMode==="existing"?(TEAMS.find(x=>x.id===data.teamId)||{}).name:data.newTeam;
     const reg={id:uid("AC-REG"),tid:t.id,tname:t.name,teamName,roster:data.roster,captain:data.captain,phone:data.phone,email:data.email,paid:total,method:total===0?"Free entry":payMethod,checkedIn:false,at:new Date().toLocaleDateString("en-GB")};
     const all=regs();all.unshift(reg);store.set("regs",all);
     if(data.teamMode==="new"){const mt=store.get("myTeams",[]);mt.unshift({name:teamName,game:t.game});store.set("myTeams",mt)}
     if(total>0)ledger("Entry fee — "+t.name,-total);
     notify("Registered "+teamName+" for "+t.name+" ("+reg.id+")");
     step=5;render();toast("Registration confirmed — see you in the bracket!")}
  };
 }
 render();
}

/* ---------------- teams ---------------- */
function pageTeams(){
 const gsel=$("#tmGame");GAMES.forEach(g=>gsel.insertAdjacentHTML("beforeend",`<option value="${g.id}">${g.name}</option>`));
 function render(){
  const q=$("#tmSearch").value.toLowerCase(),g=gsel.value,sort=$("#tmSort").value;
  let list=TEAMS.filter(t=>(!q||t.name.toLowerCase().includes(q)||t.region.toLowerCase().includes(q))&&(!g||t.game===g));
  list.sort((a,b)=>sort==="fans"?b.fans-a.fans:sort==="trophies"?b.trophies-a.trophies:b.elo-a.elo);
  $("#tmGrid").innerHTML=list.length?list.map(t=>`<article class="card"><a href="team.html?id=${t.id}"><img class="thumb" src="${t.img}" alt="${esc(t.name)}"></a><div class="body">
   <div class="rowflex"><div class="avatar">${t.tag}</div><div><h3><a href="team.html?id=${t.id}">${esc(t.name)}</a></h3><p class="muted" style="font-size:.88rem">${esc(gameName(t.game))} · ${esc(t.region)} · est. ${t.founded}</p></div></div>
   <div class="meta"><span>ELO<br><b>${t.elo}</b></span><span>Record<br><b>${t.wins}W – ${t.losses}L</b></span><span>Trophies<br><b>🏆 ${t.trophies}</b></span><span>Fans<br><b>${fmtN(t.fans)}</b></span></div>
   <a class="btn sm ghost" href="team.html?id=${t.id}">View roster & history</a></div></article>`).join("")
   :`<div class="empty" style="grid-column:1/-1"><h3>No teams found</h3><p>Try another name, city or game.</p></div>`;
  $("#tmCount").textContent=list.length+" teams";
 }
 ["tmSearch","tmGame","tmSort"].forEach(id=>$("#"+id).addEventListener("input",render));render();
}
function pageTeam(){
 const t=TEAMS.find(x=>x.id===qs("id"))||TEAMS[0];
 document.title=t.name+" — ArenaClash";
 const following=store.get("follows",[]).includes(t.id);
 const rivals=TEAMS.filter(x=>x.game===t.game&&x.id!==t.id).slice(0,4);
 const history=rivals.map((r,i)=>({opp:r.name,res:i%3===2?"Loss":"Win",score:i%3===2?"1 – 2":"2 – "+(i%2),event:["Winter Clash group stage","Regional semifinal","Proving Grounds R"+(4+i),"Autumn Major quarterfinal"][i]}));
 $("#teamRoot").innerHTML=`
 <div class="banner"><img src="${t.img}" alt="${esc(t.name)}"><div class="cap"><div class="rowflex"><div class="avatar" style="width:64px;height:64px;font-size:1.3rem">${t.tag}</div>
 <div><h1 style="font-size:clamp(1.7rem,4vw,2.6rem)">${esc(t.name)}</h1><p>${esc(gameName(t.game))} · ${esc(t.region)} · Founded ${t.founded} · ${fmtN(t.fans)} fans</p></div></div></div></div>
 <div class="kpi-grid" style="margin-top:22px">
 <div class="kpi"><b>${t.elo}</b><span class="muted">Team ELO</span></div>
 <div class="kpi"><b>${t.wins} – ${t.losses}</b><span class="muted">Win – loss record</span></div>
 <div class="kpi"><b>🏆 ${t.trophies}</b><span class="muted">Championship trophies</span></div>
 <div class="kpi"><b>${Math.round(t.wins/(t.wins+t.losses)*100)}%</b><span class="muted">Series win rate</span></div></div>
 <p style="margin-bottom:20px"><button class="btn" id="followBtn">${following?"✓ Following":"＋ Follow team"}</button>
 <a class="btn ghost" href="tournaments.html">Enter a tournament</a></p>
 <div class="split"><div>
 <div class="panel"><h2>Starting roster</h2><table style="margin-top:12px"><tr><th>Player</th><th>Role</th><th>ELO</th><th>Tier</th></tr>
 ${rosterFor(t).map(p=>`<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.role)}</td><td>${p.elo}</td><td><span class="tier ${tierOf(p.elo).toLowerCase()}">${tierOf(p.elo)}</span></td></tr>`).join("")}</table></div>
 <div class="panel"><h2>Recent match history</h2><table style="margin-top:12px"><tr><th>Opponent</th><th>Result</th><th>Score</th><th>Event</th></tr>
 ${history.map(h=>`<tr><td><b>${esc(h.opp)}</b></td><td class="${h.res==="Win"?"cyan":"orange"}"><b>${h.res}</b></td><td>${h.score}</td><td class="muted">${esc(h.event)}</td></tr>`).join("")}</table></div>
 </div><div>
 <div class="panel"><h3>Trophy cabinet</h3>${Array.from({length:Math.min(5,t.trophies)},(_,i)=>`<p style="margin-top:10px">🏆 <b>${["Winter Clash","Autumn Major","Regional Championship","Proving Grounds","Midnight Series"][i]}</b> <span class="muted">· ${2026-Math.floor(i/2)}</span></p>`).join("")}
 ${t.trophies>5?`<p class="muted" style="margin-top:8px">+ ${t.trophies-5} earlier titles</p>`:""}</div>
 <div class="panel"><h3>Next up</h3><p class="muted" style="margin:8px 0 12px">${esc(t.name)} are seeded into the next ${esc(gameName(t.game))} bracket. Follow them to get match reminders.</p><a class="btn ghost sm" href="matches.html">See match schedule</a></div>
 </div></div>`;
 $("#followBtn").onclick=()=>{let f=store.get("follows",[]);if(f.includes(t.id)){f=f.filter(x=>x!==t.id);toast("Unfollowed "+t.name)}else{f.push(t.id);toast("Following "+t.name+" — match alerts on");notify("You followed "+t.name)}store.set("follows",f);pageTeam()};
}

/* ---------------- players / leaderboard ---------------- */
function pagePlayers(){
 let period="all";
 const gsel=$("#plGame");GAMES.forEach(g=>gsel.insertAdjacentHTML("beforeend",`<option value="${g.id}">${g.name}</option>`));
 function render(){
  const q=$("#plSearch").value.toLowerCase(),g=gsel.value;
  const factor=period==="week"?0.97:period==="month"?0.985:1;
  let list=PLAYERS.filter(p=>(!q||p.ign.toLowerCase().includes(q)||p.name.toLowerCase().includes(q)||p.team.toLowerCase().includes(q))&&(!g||p.game===g))
   .map(p=>({...p,elo:Math.round(p.elo*factor+(period==="week"?(p.rank%5)*14:0))})).sort((a,b)=>b.elo-a.elo);
  $("#plTable").innerHTML=list.length?`<table><tr><th>#</th><th>Player</th><th>Game</th><th>Team</th><th>ELO</th><th>K/D</th><th>Win %</th><th>Tier</th></tr>
  ${list.map((p,i)=>`<tr><td class="rank">${i+1}</td><td><b>${esc(p.ign)}</b> <span class="muted">${esc(p.name)}</span></td><td>${esc(gameName(p.game))}</td><td>${esc(p.team)}</td><td><b>${p.elo}</b></td><td>${p.kd.toFixed(2)}</td><td>${p.win}%</td><td><span class="tier ${tierOf(p.elo).toLowerCase()}">${tierOf(p.elo)}</span></td></tr>`).join("")}</table>`
  :`<div class="empty"><h3>No players match</h3><p>Try another name or game.</p></div>`;
 }
 $$("[data-period]").forEach(b=>b.onclick=()=>{period=b.dataset.period;$$("[data-period]").forEach(x=>x.classList.toggle("on",x===b));render()});
 ["plSearch","plGame"].forEach(id=>$("#"+id).addEventListener("input",render));render();
}

/* ---------------- matches ---------------- */
function pageMatches(){
 function render(){
  $("#liveList").innerHTML=MATCHES.filter(m=>m.state==="live").map(matchCard).join("");
  $("#upList").innerHTML=MATCHES.filter(m=>m.state==="upcoming").map(matchCard).join("");
  $("#doneList").innerHTML=MATCHES.filter(m=>m.state==="done").map(matchCard).join("");
  bindMatchButtons();
 }
 render();
 setInterval(()=>{MATCHES.filter(m=>m.state==="live").forEach(m=>{if(Math.random()<0.45){if(Math.random()<0.5)m.sa++;else m.sb++;const el=document.querySelector(`[data-score="${m.id}"]`);if(el)el.textContent=m.sa+" – "+m.sb}m.viewers+=Math.round(Math.random()*180-50);const v=document.querySelector(`[data-viewers="${m.id}"]`);if(v)v.textContent=fmtN(m.viewers)})},4000);
 const myRegs=regs();
 const sel=$("#repMatch");
 if(myRegs.length){sel.innerHTML=myRegs.map(r=>`<option value="${r.id}">${esc(r.teamName)} — ${esc(r.tname)}</option>`).join("")}
 else sel.innerHTML=`<option value="">Register a team first to report scores</option>`;
 $("#reportForm").addEventListener("submit",e=>{e.preventDefault();
  if(!user()){toast("Log in to report a score");location.href="login.html?next=matches.html";return}
  if(!myRegs.length){$("#repErr").textContent="You have no registered team yet — register for a tournament first.";return}
  const a=$("#repA").value,b=$("#repB").value,note=$("#repNote").value.trim();
  if(a===""||b===""||+a<0||+b<0)return $("#repErr").textContent="Enter both teams' scores.";
  if(+a===+b)return $("#repErr").textContent="A series cannot end tied — check the scores.";
  const reports=store.get("reports",[]);reports.unshift({reg:sel.value,score:a+" – "+b,note,at:new Date().toLocaleString("en-GB"),status:note?"Under dispute review":"Verified"});
  store.set("reports",reports);notify("Score reported "+a+" – "+b+(note?" (dispute note attached)":""));
  $("#repErr").textContent="";e.target.reset();
  toast(note?"Score + dispute sent to the admin desk":"Score verified and bracket updated");
  renderReports();
 });
 function renderReports(){const r=store.get("reports",[]);$("#myReports").innerHTML=r.length?r.map(x=>`<div class="notif"><b>${esc(x.score)}</b> · ${esc(x.status)}<br><span class="muted">${esc(x.at)}${x.note?" · “"+esc(x.note)+"”":""}</span></div>`).join(""):`<p class="muted">No score reports yet this season.</p>`}
 renderReports();
}

/* ---------------- organiser studio ---------------- */
function pageStudio(){
 if(!user()){location.href="login.html?next=studio.html";return}
 const gsel=$("#stGame");GAMES.forEach(g=>gsel.insertAdjacentHTML("beforeend",`<option value="${g.id}">${g.name} (${g.genre})</option>`));
 function stats(){
  const mine=myTournaments();const entries=regs().length;
  $("#stStats").innerHTML=`
  <div class="kpi"><b>${mine.length}</b><span class="muted">Tournaments you created</span></div>
  <div class="kpi"><b>${tk(mine.reduce((s,t)=>s+t.prize,0))}</b><span class="muted">Prize money hosted</span></div>
  <div class="kpi"><b>${entries}</b><span class="muted">Your team registrations</span></div>
  <div class="kpi"><b>${esc(store.get("plan","Community"))}</b><span class="muted">Current organiser plan</span></div>`;
  $("#stMine").innerHTML=mine.length?mine.map(tourneyCard).join(""):`<div class="empty" style="grid-column:1/-1"><h3>No tournaments yet</h3><p>Create your first event with the form — it appears in the public list instantly.</p></div>`;
 }
 stats();
 $("#studioForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#stName").value.trim(),game=gsel.value,format=$("#stFormat").value,prize=+$("#stPrize").value,entry=+$("#stEntry").value,
        start=$("#stStart").value,end=$("#stEnd").value,slots=+$("#stSlots").value,region=$("#stRegion").value,desc=$("#stDesc").value.trim();
  const err=m=>{$("#stErr").textContent=m};
  if(name.length<5)return err("Give the tournament a proper name (at least 5 characters).");
  if(!(prize>=0)||!(entry>=0))return err("Prize pool and entry fee cannot be negative.");
  if(!start||!end||end<start)return err("Pick a start date and an end date on or after it.");
  if(!(slots>=4&&slots<=256))return err("Slots must be between 4 and 256 teams.");
  if(desc.length<20)return err("Add a short description (at least 20 characters) so teams know what they are entering.");
  const t={id:uid("t").toLowerCase(),name,game,format,status:"open",prize,entry,slots,filled:0,region,start,end,img:gameImg(game),organiser:user().name,desc};
  const mine=myTournaments();mine.unshift(t);store.set("created",mine);
  notify("You created tournament: "+name);e.target.reset();stats();
  toast("Tournament published — it is live in the public list");
  openModal(`<h3>🏆 ${esc(name)} is live</h3><p class="muted" style="margin:10px 0">Registration is open with ${slots} slots. Share the tournament page with your community and watch entries land in your HQ.</p><a class="btn wide" href="tournament.html?id=${t.id}">Open tournament page</a>`);
 });
}

/* ---------------- pricing ---------------- */
function pagePricing(){
 const current=store.get("plan","Community");
 $("#planGrid").innerHTML=PLANS.map(p=>`<div class="card plan ${p.hot?"hot":""}"><div class="body">
  ${p.hot?'<div class="badges"><span class="badge live">Most popular</span></div>':""}
  <h3>${p.name}</h3><p class="muted">${p.tag}</p>
  <p style="margin:14px 0"><span class="prize">${p.price===0?"Free":tk(p.price)}</span> <span class="muted">${p.price===0?"forever":"/ month"}</span></p>
  <ul>${p.feats.map(f=>`<li>${f}</li>`).join("")}</ul>
  <button class="btn wide ${p.hot?"":"ghost"}" data-plan="${p.id}" ${current===p.name?"disabled":""}>${current===p.name?"Current plan":p.price===0?"Start free":"Upgrade to "+p.name}</button>
 </div></div>`).join("");
 $$("[data-plan]").forEach(b=>b.onclick=()=>{
  const p=PLANS.find(x=>x.id===b.dataset.plan);
  if(!user()){toast("Create an account first, then pick your plan");location.href="signup.html?next=pricing.html";return}
  if(p.price===0){store.set("plan",p.name);toast("Community plan active — happy organising!");pagePricing();return}
  let method="bKash";
  openModal(`<h3>Upgrade to ${p.name}</h3><p class="muted" style="margin:8px 0">${tk(p.price)} / month · cancel anytime from your HQ.</p>
  <label>Pay with</label><div class="payopts">${["bKash","Nagad","Card"].map(m=>`<div class="payopt ${m==="bKash"?"on":""}" data-pm="${m}">${m==="Card"?"💳 Card":m}</div>`).join("")}</div>
  <label id="pmLabel">Your bKash number</label><input id="pmId" placeholder="01XXXXXXXXX">
  <p class="err" id="pmErr"></p><button class="btn wide" id="pmPay">Pay ${tk(p.price)} & upgrade</button>`);
  $$("[data-pm]").forEach(el=>el.onclick=()=>{method=el.dataset.pm;$$("[data-pm]").forEach(x=>x.classList.toggle("on",x===el));$("#pmLabel").textContent=method==="Card"?"Card number":"Your "+method+" number";$("#pmId").placeholder=method==="Card"?"4242 4242 4242 4242":"01XXXXXXXXX"});
  $("#pmPay").onclick=()=>{const v=$("#pmId").value.replace(/[\s-]/g,"");
   if(method==="Card"&&!/^\d{16}$/.test(v))return $("#pmErr").textContent="Enter the 16-digit card number.";
   if(method!=="Card"&&!/^01[3-9]\d{8}$/.test(v))return $("#pmErr").textContent="Enter the 11-digit "+method+" number to charge.";
   store.set("plan",p.name);ledger(p.name+" plan (monthly)",-p.price);notify("Upgraded to "+p.name+" plan via "+method);
   closeModal();toast(p.name+" plan active — welcome to the big leagues");pagePricing()};
 });
}

/* ---------------- auth ---------------- */
function pageSignup(){
 $("#signupForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),pw=$("#suPw").value,pw2=$("#suPw2").value,ign=$("#suIgn").value.trim();
  const err=m=>{$("#suErr").textContent=m};
  if(name.length<3)return err("Enter your full name.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return err("Enter a valid email address.");
  if(pw.length<8)return err("Password must be at least 8 characters.");
  if(pw!==pw2)return err("Passwords do not match.");
  const users=store.get("users",{});
  if(users[email])return err("An account with this email already exists — log in instead.");
  const salt=Math.random().toString(36).slice(2,12);
  users[email]={name,ign,salt,hash:hashPw(salt,pw)};store.set("users",users);
  store.set("session",{name,email,ign});notify("Welcome to ArenaClash, "+name);
  toast("Account created — welcome to the arena, "+name.split(" ")[0]+"!");
  location.href=qs("next")||"dashboard.html";
 });
}
function pageLogin(){
 $("#loginForm").addEventListener("submit",e=>{e.preventDefault();
  const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value;
  const users=store.get("users",{}),u=users[email];
  if(!u||u.hash!==hashPw(u.salt,pw)){$("#liErr").textContent="Email or password is incorrect. New here? Create a free account.";return}
  store.set("session",{name:u.name,email,ign:u.ign});
  toast("Welcome back, "+u.name.split(" ")[0]+"!");
  location.href=qs("next")||"dashboard.html";
 });
}
function pageForgot(){
 $("#forgotForm").addEventListener("submit",e=>{e.preventDefault();
  const email=$("#fgEmail").value.trim().toLowerCase(),pw=$("#fgPw").value,pw2=$("#fgPw2").value;
  const users=store.get("users",{});
  const err=m=>{$("#fgErr").textContent=m};
  if(!users[email])return err("No account uses that email on this device. Check the spelling or sign up.");
  if(pw.length<8)return err("New password must be at least 8 characters.");
  if(pw!==pw2)return err("Passwords do not match.");
  const salt=Math.random().toString(36).slice(2,12);
  users[email].salt=salt;users[email].hash=hashPw(salt,pw);store.set("users",users);
  toast("Password reset — log in with your new password");
  location.href="login.html";
 });
}

/* ---------------- dashboard ---------------- */
function pageDashboard(){
 const u=user();if(!u){location.href="login.html?next=dashboard.html";return}
 const myRegs=regs(),mine=myTournaments(),led=store.get("ledger",[]),notifs=store.get("notifs",[]);
 const balance=led.reduce((s,l)=>s+l.amount,0);
 const follows=store.get("follows",[]).map(id=>TEAMS.find(t=>t.id===id)).filter(Boolean);
 $("#dashRoot").innerHTML=`
 <div class="rowflex" style="margin-bottom:20px"><div class="avatar" style="width:64px;height:64px;font-size:1.3rem">${initials(u.name)}</div>
 <div><h1 style="font-size:clamp(1.6rem,3.4vw,2.3rem)">${esc(u.name)}'s HQ</h1><p class="muted">${esc(u.email)}${u.ign?" · IGN <b>"+esc(u.ign)+"</b>":""} · ${esc(store.get("plan","Community"))} plan</p></div>
 <button class="btn ghost sm" id="logoutBtn" style="margin-left:auto">Log out</button></div>
 <div class="kpi-grid">
 <div class="kpi"><b>${myRegs.length}</b><span class="muted">Tournament registrations</span></div>
 <div class="kpi"><b>${mine.length}</b><span class="muted">Tournaments organised</span></div>
 <div class="kpi"><b class="${balance<0?"orange":"cyan"}">${tk(balance)}</b><span class="muted">Wallet balance</span></div>
 <div class="kpi"><b>${follows.length}</b><span class="muted">Teams followed</span></div></div>
 <div class="split"><div>
 <div class="panel"><h2>My registrations & check-in</h2>
 ${myRegs.length?myRegs.map((r,i)=>`<div class="notif"><b>${esc(r.teamName)}</b> → <a class="cyan" href="tournament.html?id=${r.tid}">${esc(r.tname)}</a><br>
 <span class="muted">${r.id} · Entry ${r.paid===0?"free":tk(r.paid)+" via "+esc(r.method)} · ${r.checkedIn?'<b class="cyan">✓ Checked in — good luck!</b>':"Check-in pending"}</span>
 ${r.checkedIn?"":`<br><button class="btn sm" style="margin-top:8px" data-checkin="${i}">Check in now</button>`}</div>`).join("")
 :`<p class="muted" style="margin:10px 0">No registrations yet. Your first bracket is waiting.</p><a class="btn sm" href="tournaments.html">Browse open tournaments</a>`}</div>
 <div class="panel"><h2>My teams</h2>
 ${store.get("myTeams",[]).length?store.get("myTeams",[]).map(t=>`<p style="margin-top:9px">🛡️ <b>${esc(t.name)}</b> <span class="muted">· ${esc(gameName(t.game))}</span></p>`).join(""):`<p class="muted" style="margin-top:8px">Teams you create during registration will appear here.</p>`}
 ${follows.length?`<h3 style="margin-top:16px">Following</h3>${follows.map(t=>`<p style="margin-top:8px"><a class="cyan" href="team.html?id=${t.id}"><b>${esc(t.name)}</b></a> <span class="muted">· ELO ${t.elo}</span></p>`).join("")}`:""}</div>
 <div class="panel"><h2>Tournaments I organise</h2>
 ${mine.length?mine.map(t=>`<p style="margin-top:9px">🏆 <a class="cyan" href="tournament.html?id=${t.id}"><b>${esc(t.name)}</b></a> <span class="muted">· ${filledOf(t)}/${t.slots} slots · ${tk(t.prize)} pool</span></p>`).join(""):`<p class="muted" style="margin:8px 0">Nothing hosted yet.</p>`}
 <a class="btn sm ghost" href="studio.html" style="margin-top:12px">Open Organiser Studio</a></div>
 </div><div>
 <div class="panel"><h3>Prize & wallet ledger</h3>
 ${led.length?`<table style="margin-top:12px"><tr><th>Item</th><th>Amount</th></tr>${led.map(l=>`<tr><td>${esc(l.label)}<br><span class="muted" style="font-size:.82rem">${esc(l.at)}</span></td><td class="${l.amount<0?"orange":"cyan"}"><b>${l.amount<0?"−":"+"}${tk(Math.abs(l.amount))}</b></td></tr>`).join("")}</table>`
 :`<p class="muted" style="margin-top:8px">Entry fees, plan payments and prize payouts will be recorded here with references.</p>`}
 <button class="btn sm ghost" id="withdrawBtn" style="margin-top:12px">Withdraw to bKash</button></div>
 <div class="panel"><h3>Notifications</h3>
 ${notifs.length?notifs.slice(0,8).map(n=>`<div class="notif">${esc(n.text)}<br><span class="muted" style="font-size:.82rem">${esc(n.at)}</span></div>`).join(""):`<p class="muted" style="margin-top:8px">Match reminders and results will land here.</p>`}</div>
 <div class="panel"><h3>Profile settings</h3>
 <label>Display name</label><input id="pfName" value="${esc(u.name)}">
 <label>In-game name</label><input id="pfIgn" value="${esc(u.ign||"")}" placeholder="Your IGN">
 <p class="err" id="pfErr"></p><button class="btn sm" id="pfSave">Save profile</button></div>
 </div></div>`;
 $("#logoutBtn").onclick=()=>{store.set("session",null);toast("Logged out — see you at the next bracket");location.href="index.html"};
 $$("[data-checkin]").forEach(b=>b.onclick=()=>{const all=regs();all[+b.dataset.checkin].checkedIn=true;store.set("regs",all);notify("Checked in: "+all[+b.dataset.checkin].teamName+" for "+all[+b.dataset.checkin].tname);toast("Checked in — bracket slot locked. Good luck!");pageDashboard()});
 $("#withdrawBtn").onclick=()=>{if(balance<=0)toast("No withdrawable balance yet — win a bracket first!");else{ledger("Withdrawal to bKash",-balance);notify("Withdrew "+tk(balance)+" to bKash");toast(tk(balance)+" sent to your bKash number");pageDashboard()}};
 $("#pfSave").onclick=()=>{const name=$("#pfName").value.trim(),ign=$("#pfIgn").value.trim();
  if(name.length<3)return $("#pfErr").textContent="Display name needs at least 3 characters.";
  const users=store.get("users",{});if(users[u.email]){users[u.email].name=name;users[u.email].ign=ign;store.set("users",users)}
  store.set("session",{name,email:u.email,ign});toast("Profile saved");pageDashboard()};
}

/* ---------------- static pages ---------------- */
function pageContact(){
 $("#contactForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#ctName").value.trim(),email=$("#ctEmail").value.trim(),topic=$("#ctTopic").value,msg=$("#ctMsg").value.trim();
  const err=m=>{$("#ctErr").textContent=m};
  if(name.length<3)return err("Tell us your name.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return err("Enter a valid email so we can reply.");
  if(msg.length<10)return err("Give us a little more detail (at least 10 characters).");
  const box=store.get("messages",[]);box.unshift({name,email,topic,msg,at:new Date().toLocaleString("en-GB")});store.set("messages",box);
  e.target.reset();$("#ctErr").textContent="";
  toast("Message sent — the "+topic+" desk replies within one working day");
 });
}
function pageFaq(){
 $$(".faq-q").forEach(q=>q.onclick=()=>{const item=q.parentElement;const open=item.classList.contains("open");$$(".faq-item").forEach(i=>i.classList.remove("open"));if(!open)item.classList.add("open")});
}

/* ---------------- router ---------------- */
chrome();
({home:pageHome,tournaments:pageTournaments,tournament:pageTournament,register:pageRegister,teams:pageTeams,team:pageTeam,
 players:pagePlayers,matches:pageMatches,studio:pageStudio,pricing:pagePricing,signup:pageSignup,login:pageLogin,
 forgot:pageForgot,dashboard:pageDashboard,contact:pageContact,faq:pageFaq}[document.body.dataset.page]||(()=>{}))();
