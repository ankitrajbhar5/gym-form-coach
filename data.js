// Exercises. a/b are the two ends of the movement: [torso, upper arm, forearm, thigh, shin, foot] angles in degrees
// (0 = right, 90 = down). h/f/w/toe says which joint stays fixed. met = joint measured live, with its two end values.
const GEAR='#2b1518',STEEL='#8d1420';
const Ln=(a,b,c,d,w,s)=>`<path d="M${a} ${b}L${c} ${d}" stroke="${s||GEAR}" stroke-width="${w||8}"/>`;
const Ci=(x,y,r,f,s)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s||'none'}" stroke-width="2"/>`;
const seat=(a,b,y)=>Ln(a,y,b,y,9)+Ln((a+b)/2,y+5,(a+b)/2,264,6,STEEL);
const EX=[
{id:'bench',g:'Chest',n:'Bench press',u:'Flat bench and barbell',w:'Chest, triceps, front shoulders',s:'Lie with your eyes under the bar and feet flat. Grip a little wider than your shoulders.',c:['Press up, breathe out','Lower to mid-chest, breathe in'],x:'Bouncing the bar or lifting your hips. Have someone spot you.',h:[215,200],a:[180,40,-90,10,90,0],b:[180,-90,-90,10,90,0],m:[['t',.6,.92,6]],d:Ln(110,264,110,120,7,STEEL)+Ln(108,219,236,219,9)+Ln(222,224,222,264),p:'plate',met:['elbow',80,162],tk:'w',dir:'legs',lie:1,still:1},
{id:'incline',g:'Chest',n:'Incline dumbbell press',u:'Adjustable bench and dumbbells',w:'Upper chest, front shoulders',s:'Set the back pad to about 30–45°. Start with the dumbbells beside your upper chest.',c:['Press up, breathe out','Lower slowly, breathe in'],x:'Setting the bench too steep, or arching off the pad.',h:[200,210],a:[-135,50,-90,0,90,0],b:[-135,-90,-90,0,90,0],m:[['t',.65,.95,6]],d:Ln(186,226,120,160,9)+seat(198,236,225),p:'db',met:['elbow',80,160],tk:'w',dir:'legs',still:1},
{id:'fly',g:'Chest',n:'Pec fly',u:'Pec fly / rear delt machine',w:'Chest',s:'Sit with your back on the pad. Set the seat so the handles are at chest height. Keep a slight elbow bend.',c:['Bring the handles together, breathe out','Open slowly, breathe in'],x:'Letting the handles pull your arms far behind you.',top:1,a:[-5,-30],b:[-95,-115],pad:196,mm:[17,-8],front:1,fp:[[1,.12],[-.22,.12]],met:['spread',1.9,.6],still:1},
{id:'pulldown',g:'Back',n:'Lat pulldown',u:'High lat pulley, wide bar',w:'Lats, biceps',s:'Lock your thighs under the rollers. Hold the bar wider than your shoulders and lean back slightly.',c:['Pull to your upper chest, breathe out','Let it rise slowly, breathe in'],x:'Pulling behind your neck or swinging back.',h:[150,210],a:[-100,-75,-75,0,90,0],b:[-100,75,-80,0,90,0],m:[['t',.35,.85,-6]],d:Ln(262,264,262,20,9,STEEL)+Ln(262,20,170,20,9,STEEL)+Ci(172,30,8,GEAR)+seat(125,180,225)+Ci(186,193,8,GEAR),p:'bar',cb:[172,38],met:['elbow',155,75],tk:'w',dir:'legs',still:1},
{id:'row',g:'Back',n:'Seated cable row',u:'Lower pulley and long bench',w:'Middle back, lats, biceps',s:'Feet on the plates, knees slightly bent, chest up. Hold the close-grip handle.',c:['Pull to your belly, breathe out','Reach forward slowly, breathe in'],x:'Rounding your back or rocking to move the weight.',h:[130,210],a:[-88,20,12,-12,18,-75],b:[-92,110,5,-12,18,-75],m:[['t',.45,.9,-6]],d:Ln(300,264,300,120,9,STEEL)+Ci(290,178,8,GEAR)+Ln(90,225,200,225,9)+Ln(110,230,110,264,6)+Ln(246,190,238,232,6),p:'bar',cb:[282,178],met:['elbow',158,88],tk:'w',dir:'legs',still:1},
{id:'bentrow',g:'Back',n:'Bent-over row',u:'Barbell on the floor mat',w:'Middle back, lats, biceps',s:'Push your hips back, bend your knees slightly and lean forward with a flat back. Let the bar hang.',c:['Pull to your lower belly, breathe out','Lower slowly, breathe in'],x:'Rounding your back or jerking your body up.',f:[176,262],a:[-35,90,90,36,105,0],b:[-35,168,75,36,105,0],m:[['t',.4,.9,-6]],d:'',p:'plate',met:['elbow',160,88],tk:'w',dir:'nose',still:1},
{id:'straightarm',g:'Back',n:'Straight-arm pulldown',u:'Cable machine with rope, high pulley',w:'Lats',s:'Step back until the cable is tight. Lean forward slightly and keep a small, fixed elbow bend.',c:['Sweep the rope to your thighs, breathe out','Let it rise slowly, breathe in'],x:'Bending your elbows, which turns it into a triceps exercise.',f:[140,262],a:[-76,-15,-15,85,95,0],b:[-76,80,80,85,95,0],m:[['t',.35,.85,-6]],d:Ln(282,264,282,18,9)+Ln(282,18,250,18,9)+Ci(248,30,8,STEEL),p:'bar',cb:[242,34],met:['shoulder',105,32],tk:'w',dir:'nose',still:1},
{id:'pullup',g:'Back',n:'Pull-up',u:'Grips on top of the cable frame',w:'Lats, biceps',s:'Hang with straight arms and tight abs. If it is too hard, use the lat pulldown first.',c:['Pull your chest up, breathe out','Lower all the way, breathe in'],x:'Kicking, or dropping quickly at the bottom.',w0:1,hand:[190,30],a:[-90,-82,-88,85,125,60],b:[-98,62,-86,70,120,60],m:[['t',.4,.9,-6]],d:Ln(120,28,260,28,9,STEEL)+Ln(262,264,262,28,8),p:'bar',met:['elbow',155,75],tk:'s',dir:'nose'},
{id:'press',g:'Shoulders',n:'Shoulder press',u:'Upright bench and dumbbells',w:'Shoulders, triceps',s:'Set the bench nearly upright. Start with the dumbbells at shoulder height.',c:['Press overhead, breathe out','Lower to shoulder height, breathe in'],x:'Arching your lower back.',h:[170,210],a:[-95,70,-90,0,90,0],b:[-95,-90,-90,0,90,0],m:[['u',.05,.35,0]],d:Ln(151,222,143,130,9)+seat(158,206,225),p:'db',met:['elbow',75,158],tk:'w',dir:'legs',still:1},
{id:'lateral',g:'Shoulders',n:'Lateral raise',u:'Light dumbbells',w:'Side shoulders',s:'Stand tall with the dumbbells at your sides and a slight elbow bend.',c:['Raise to shoulder height, breathe out','Lower slowly, breathe in'],x:'Swinging, shrugging or going above shoulder height.',a:[82,84],b:[5,8],std:1,front:1,met:['shoulder',22,78],still:1},
{id:'reardelt',g:'Shoulders',n:'Rear delt fly',u:'Pec fly / rear delt machine, facing the pad',w:'Rear shoulders, upper back',s:'Sit with your chest on the pad and hold the inner handles. Use a light weight.',c:['Open your arms wide, breathe out','Return slowly, breathe in'],x:'Shrugging or using too much weight.',top:1,a:[-90,-95],b:[3,-10],pad:140,mm:[34,9],front:1,fp:[[-.1,.12],[1,.12]],met:['spread',.8,1.8],still:1},
{id:'curl',g:'Arms',n:'Biceps curl',u:'Dumbbells',w:'Front of the upper arm',s:'Stand tall, elbows by your sides, palms facing forward.',c:['Curl up, breathe out','Lower fully, breathe in'],x:'Swinging your body or moving your elbows forward.',f:[180,262],a:[-90,88,80,90,90,0],b:[-90,84,-60,90,90,0],m:[['u',.25,.8,-3]],d:'',p:'db',met:['elbow',152,55],tk:'w',dir:'nose',still:1,pin:1},
{id:'pushdown',g:'Arms',n:'Triceps pushdown',u:'Cable machine with rope, high pulley',w:'Back of the upper arm',s:'Stand close to the cable with your elbows fixed at your sides.',c:['Push down until straight, breathe out','Rise slowly, breathe in'],x:'Letting your elbows drift away from your sides.',f:[150,262],a:[-82,100,-35,90,90,0],b:[-82,100,85,90,90,0],m:[['u',.25,.8,3]],d:Ln(262,264,262,18,9)+Ln(262,18,228,18,9)+Ci(226,30,8,STEEL),p:'bar',cb:[219,34],met:['elbow',75,158],tk:'w',dir:'nose',still:1,pin:1},
{id:'squat',g:'Legs',n:'Squat',u:'Squat rack or Smith machine',w:'Front thighs, glutes',s:'Rest the bar on your upper back, not your neck. Feet shoulder-width, toes slightly out.',c:['Sit down and back, breathe in','Drive up, breathe out'],x:'Knees falling inwards or heels lifting. Set the safety stops first.',f:[190,262],a:[-88,110,-80,90,90,0],b:[-58,130,-60,5,110,0],m:[['h',.2,.8,-4]],d:Ln(290,264,290,50,9)+Ln(290,95,278,95,6,STEEL)+Ln(290,135,278,135,6,STEEL)+Ln(290,175,278,175,6,STEEL),p:'plate',slow:1,met:['knee',166,95],tk:'s',dir:'nose'},
{id:'legpress',g:'Legs',n:'Leg press',u:'Angled leg press machine',w:'Front thighs, glutes',s:'Back and hips flat on the pad, feet shoulder-width on the plate. Release the safety handles.',c:['Push the plate, breathe out','Bend slowly, breathe in'],x:'Locking your knees or letting your hips lift.',h:[150,215],a:[-145,60,20,-95,15,-130],b:[-145,60,20,-48,-32,-130],m:[['h',.2,.8,-4]],d:Ln(139,231,78,189,10)+Ln(125,232,125,264,6)+Ln(195,250,340,128,6,STEEL)+Ln(325,142,325,264,7),p:'sled',met:['knee',88,152],tk:'a',dir:'legs',still:1},
{id:'hacksquat',g:'Legs',n:'Hack squat',u:'Leg press / hack squat machine, shoulder pads',w:'Front thighs, glutes',s:'Shoulders under the pads, back flat, feet slightly forward on the lower plate.',c:['Lower slowly, breathe in','Push up, breathe out'],x:'Lifting your heels or your lower back off the pad.',f:[262,226],a:[-130,40,-120,52,50,-38],b:[-130,40,-120,-3,103,-38],m:[['h',.2,.8,-4]],d:Ln(98,50,262,246,6,STEEL)+Ln(236,258,306,204,8)+Ln(110,66,110,264,7),p:'pad',slow:1,met:['knee',162,95],tk:'s',dir:'legs'},
{id:'legext',g:'Legs',n:'Leg extension',u:'Leg curl / extension machine',w:'Front thighs',s:'Line your knees up with the machine’s pivot. The roller sits just above your feet.',c:['Straighten your knees, breathe out','Lower slowly, breathe in'],x:'Kicking fast or lifting off the seat.',h:[150,190],a:[-97,95,60,0,95,5],b:[-97,95,60,0,8,-82],m:[['h',.2,.85,-4]],d:Ln(130,200,122,112,9)+seat(132,192,205),p:'roll',met:['knee',98,155],tk:'a',dir:'legs',still:1},
{id:'legcurl',g:'Legs',n:'Leg curl',u:'Leg curl / extension machine',w:'Back of the thighs',s:'Lie face down with your knees just past the pad. The roller sits above your heels.',c:['Curl your heels to your hips, breathe out','Lower slowly, breathe in'],x:'Lifting your hips off the pad.',h:[190,185],a:[180,150,90,0,5,95],b:[180,150,90,0,-105,-15],m:[['h',.15,.85,-4]],d:Ln(108,204,232,204,9)+Ln(125,209,125,264,6,STEEL)+Ln(215,209,215,264,6,STEEL),p:'roll',met:['knee',160,88],tk:'a',dir:'legs',lie:1,still:1},
{id:'rdl',g:'Legs',n:'Romanian deadlift',u:'Barbell on the floor mat',w:'Back of the thighs, glutes, lower back',s:'Hold the bar against your thighs with soft knees and a flat back.',c:['Push your hips back, breathe in','Stand tall, breathe out'],x:'Rounding your back or letting the bar drift forward.',f:[170,262],a:[-90,85,80,90,90,0],b:[-15,115,110,65,90,0],m:[['h',.1,.85,4]],d:'',p:'plate',slow:1,met:['hip',168,100],tk:'w',dir:'nose'},
{id:'calf',g:'Legs',n:'Calf raise',u:'Dumbbells or Smith machine',w:'Calves',s:'Stand tall, feet hip-width. Hold something steady with one hand if you need balance.',c:['Rise onto your toes, breathe out','Lower slowly, breathe in'],x:'Bouncing or rolling onto the outside of your feet.',toe:[198,262],a:[-90,90,90,90,90,0],b:[-90,90,90,90,90,48],m:[['c',.1,.6,4]],d:'',p:'db',manual:1},
{id:'situp',g:'Core',n:'Decline sit-up',u:'Sloped bench with foot rollers',w:'Abs',s:'Hook your feet under the rollers. Cross your arms on your chest.',c:['Curl up, breathe out','Lower slowly, breathe in'],x:'Pulling on your neck or dropping back.',h:[200,190],a:[165,-45,200,-35,60,-20],b:[238,28,273,-35,60,-20],m:[['t',.2,.7,6]],d:Ln(212,206,108,234,9)+Ln(125,236,125,264,6)+Ln(222,208,222,264,6)+Ln(240,264,284,190,6,STEEL)+Ci(277,191,8,GEAR),met:['hip',145,95],tk:'s',dir:'legs'},
{id:'plank',g:'Core',n:'Plank',u:'Floor mat',w:'Abs, lower back, shoulders',s:'Elbows under your shoulders. Make one straight line from shoulders to heels.',c:['Hold still, keep breathing','Hold still, keep breathing'],x:'Letting your hips sag or lift.',h:[190,225],a:[-10,90,0,167,167,80],b:[-10,90,0,167,167,80],m:[['t',.1,.7,6]],d:'',hold:1,met:['hip',180,155],tk:'h',lie:1}
];
const MACH=[
{id:'bench',n:'Barbell bench',k:'flat or adjustable bench between two uprights with bar hooks',e:['bench','incline']},
{id:'adjbench',n:'Adjustable bench',k:'free-standing bench with a tilting back pad and seat',e:['incline','press','curl']},
{id:'dumbbells',n:'Dumbbell rack',k:'rack of round black dumbbells',e:['incline','press','lateral','curl','calf']},
{id:'pecfly',n:'Pec fly / rear delt',k:'seat and back pad on a red post, two swinging arms with handles, weight stack, large discs on top',e:['fly','reardelt']},
{id:'lat',n:'Lat pulldown / seated row',k:'tall frame with long wide bar on a high pulley, long low bench, foot plates, weight stack',e:['pulldown','row']},
{id:'cable',n:'Cable machine',k:'functional trainer: adjustable pulley on a steel post, rope or bar handle, weight stack, angled pull-up grips on top',e:['pushdown','straightarm','pullup','curl']},
{id:'rack',n:'Squat rack / Smith machine',k:'tall frame with red bar hooks and a barbell, guided bar on steel rods',e:['squat','bench','calf']},
{id:'legpress',n:'Leg press / hack squat',k:'angled sled on rails with textured foot plate and shoulder pads, plate-loaded',e:['legpress','hacksquat']},
{id:'legcurl',n:'Leg curl / extension',k:'padded seat or bench with a foam roller arm at the feet, weight stack',e:['legext','legcurl']},
{id:'barbell',n:'Barbell and plates',k:'barbell on the floor with weight plates',e:['bentrow','rdl','squat']},
{id:'situp',n:'Sit-up bench',k:'long sloped bench with foam foot rollers and a wide pad at the high end',e:['situp','curl']},
{id:'mat',n:'Floor mat',k:'empty exercise mat or rubber floor',e:['plank']}
];
const PLAN=[['Push day','bench incline fly press lateral pushdown'],['Pull day','pulldown row straightarm reardelt curl plank'],['Leg day','squat legpress legext legcurl rdl calf situp']];

const RAD=Math.PI/180,DEMO={t:72,u:36,f:36,h:52,s:52,o:18},BODY={t:1,u:.58,f:.52,h:.82,s:.82,o:.3};
const go=(p,a,l)=>[p[0]+l*Math.cos(a*RAD),p[1]+l*Math.sin(a*RAD)];
const mix=(e,p)=>e.a.map((x,i)=>x+(e.b[i]-x)*p);
// Joint positions for a pose, built outwards from whichever joint is fixed.
function joints(e,v,L,o){
  let hip,kn,an,sh,el,ha;
  if(e.w0){ha=o||e.hand;el=go(ha,v[2],-L.f);sh=go(el,v[1],-L.u);hip=go(sh,v[0],-L.t);kn=go(hip,v[3],L.h);an=go(kn,v[4],L.s)}
  else{
    if(e.h){hip=o||e.h;kn=go(hip,v[3],L.h);an=go(kn,v[4],L.s)}
    else{an=e.toe?go(o||e.toe,v[5],-L.o):(o||e.f);kn=go(an,v[4],-L.s);hip=go(kn,v[3],-L.h)}
    sh=go(hip,v[0],L.t);el=go(sh,v[1],L.u);ha=go(el,v[2],L.f)}
  return{h:hip,k:kn,a:an,s:sh,e:el,w:ha}}

const ease=x=>x*x*(3-2*x);
function demoPhase(e,t){
  const d1=e.slow?1.8:1.1,d2=e.slow?1.1:1.8,T=.4+d1+.5+d2;t%=T;
  if(t<.4)return[0,0];if(t<.4+d1)return[ease((t-.4)/d1),0];if(t<.9+d1)return[1,0];return[1-ease((t-.9-d1)/d2),1]}
function scene(e,p){
  const B='#f3c9cd',A='#fff',M='#ffc42e',f1=x=>x.toFixed(1);
  const sg=(p,q,w,s)=>Ln(f1(p[0]),f1(p[1]),f1(q[0]),f1(q[1]),w,s);
  const db=p=>Ci(f1(p[0]),f1(p[1]),11,GEAR,'#e9e4e4')+Ci(f1(p[0]),f1(p[1]),4,'#e9e4e4');
  const v=mix(e,p);let o='';
  if(e.top||e.std){
    const tp=e.top,cy=tp?168:108,sx=tp?34:27,l=tp?44:38;
    if(tp)o+=Ln(160,e.pad,220,e.pad,10)+`<ellipse cx="190" cy="168" rx="44" ry="18" fill="${B}"/>`;
    else o+=Ln(30,268,350,268,2)+Ln(178,178,172,258,18,B)+Ln(202,178,208,258,18,B)+`<rect x="160" y="96" width="60" height="88" rx="16" fill="${B}"/>`+Ci(190,72,15,B);
    for(const k of[1,-1]){const f=(P,a)=>[P[0]+k*l*Math.cos(a*RAD),P[1]+l*Math.sin(a*RAD)];
      const s=[190+k*sx,cy],el=f(s,v[0]),h=f(el,v[1]),mm=tp?e.mm:[27,0];
      o+=sg(s,el,15,A)+sg(el,h,12,A)+(tp?Ci(h[0],h[1],8,GEAR,'#e9e4e4'):db(h))+Ci(190+k*mm[0],cy+mm[1],tp?10:9,M)}
    if(tp)o+=Ci(190,160,16,A)+Ln(190,143,190,139,5,A);
    return o}
  const j=joints(e,v,DEMO),hd=go(j.s,v[0],28),toe=go(j.a,v[5],18);
  const S={t:[j.h,v[0],72],u:[j.s,v[1],36],h:[j.h,v[3],52],c:[j.k,v[4],52]};
  const mus=m=>{const[z,a,l]=S[m[0]],f=k=>go(go(z,a,l*k),a+90,m[3]);return sg(f(m[1]),f(m[2]),m[0]=='t'?11:8,M)};
  o+=Ln(30,268,350,268,2)+e.d;
  if(e.p=='sled'){const c=go(j.a,-40,13),w=go(j.a,-40,36);o+=sg(c,w,8,STEEL)+Ci(w[0],w[1],20,GEAR,'#e9e4e4')+sg(go(c,-130,32),go(c,50,18),7)}
  o+=Ci(hd[0],hd[1],14,B)+sg(j.h,j.s,27,B)+sg(j.h,j.k,20,B)+sg(j.k,j.a,15,B)+sg(j.a,toe,10,B);
  e.m.filter(m=>m[0]!='u').forEach(m=>o+=mus(m));
  if(e.p=='roll'){const r=go(j.a,v[4]-90,15);o+=Ci(r[0],r[1],8,GEAR,'#e9e4e4')}
  if(e.p=='pad'){const r=go(go(j.s,v[0],10),v[0]+90,16);o+=Ci(r[0],r[1],9,GEAR,'#e9e4e4')}
  if(e.cb)o+=sg(e.cb,j.w,2,'#e9e4e4');
  if(e.p=='plate')o+=`<circle cx="${j.w[0]}" cy="${j.w[1]}" r="23" fill="${GEAR}" fill-opacity=".55" stroke="#e9e4e4" stroke-width="3"/>`;
  if(e.p=='db')o+=db(j.w);
  o+=sg(j.s,j.e,15,'#b8505a')+sg(j.e,j.w,13,'#b8505a')+sg(j.s,j.e,12,A)+sg(j.e,j.w,10,A);
  e.m.filter(m=>m[0]=='u').forEach(m=>o+=mus(m));
  return o+Ci(j.w[0],j.w[1],5,'#e9e4e4',GEAR)}
