// Turns body points (17 MoveNet keypoints in video pixels) into a guide line, a rep count and one correction at a time.
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const angle=(a,b,c)=>{const d=Math.abs(Math.atan2(a[1]-b[1],a[0]-b[0])-Math.atan2(c[1]-b[1],c[0]-b[0]))/RAD;return d>180?360-d:d};
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const KP={s:5,e:7,w:9,h:11,k:13,a:15};
class Coach{
  constructor(ex){this.ex=ex;this.reps=0;this.clean=0;this.fixes={};this.side=0;this.trail=[];this.hold=0;this.flip=1;this.reset()}
  reset(){this.cal=null;this.still=null;this.trail=[];this.maxq=0;this.repBad=null;this.off=0;this.msg='Get into the start position and hold still';this.state='wait'}
  read(k){
    const e=this.ex,pt=i=>[k[i].x,k[i].y],sc=i=>k[i].s;
    const need=e.front?['s','e','w','h']:{elbow:['s','e','w','h'],shoulder:['s','e','w','h'],knee:['h','k','a','s'],hip:['s','h','k']}[e.met[0]].concat(e.tk);
    const sideOf=n=>{const j={};for(const q in KP)j[q]=pt(KP[q]+n);return j};
    const conf=n=>Math.min(...need.map(q=>sc(KP[q]+n)));
    if(e.front){if(Math.min(conf(0),conf(1))<.2)return null;
      const l=sideOf(0),r=sideOf(1),T=dist(mid(l.s,r.s),mid(l.h,r.h));
      const m=e.met[0]=='spread'?dist(l.w,r.w)/T:(angle(l.h,l.s,l.e)+angle(r.h,r.s,r.e))/2;
      return{j:l,j2:r,T,m,tor:angle([mid(l.h,r.h)[0],mid(l.h,r.h)[1]-9],mid(l.h,r.h),mid(l.s,r.s))}}
    const sum=n=>need.reduce((a,q)=>a+sc(KP[q]+n),0);
    this.side=this.side*.9+(sum(1)-sum(0))*.1;
    const n=this.cal?this.cal.n:this.side>0?1:0;
    if(conf(n)<.2)return null;
    const j=sideOf(n),A={elbow:[j.s,j.e,j.w],shoulder:[j.h,j.s,j.e],knee:[j.h,j.k,j.a],hip:[j.s,j.h,j.k]}[e.met[0]];
    const ear=pt(3+n),nose=pt(0);
    return{j,n,T:dist(j.s,j.h),m:angle(...A),tor:Math.atan2(j.s[1]-j.h[1],j.s[0]-j.h[0])/RAD,
      dir:Math.sign(e.dir=='legs'?j.k[0]+j.a[0]-2*j.h[0]:(nose[0]-ear[0])*2+nose[0]-j.s[0])||1}}
  prog(m){const[,a,b]=this.ex.met;return Math.max(0,Math.min(1,(m-a)/(b-a)))}
  lines(r,home){ // guide line(s), scaled to this person and pinned to where they started
    const e=this.ex,T=r.T,N=24,mk=(now,f)=>{const o=f(home);return Array.from({length:N+1},(_,i)=>{const q=f(home?1-i/N:i/N);return[now[0]+(q[0]-o[0])*T,now[1]+(q[1]-o[1])*T]})};
    if(e.front){const c=mid(r.j.s,r.j2.s)[0];
      return[r.j,r.j2].map(j=>{const s=Math.sign(j.s[0]-c)||1;
        return mk(j.w,p=>{if(e.fp)return[s*(e.fp[0][0]+(e.fp[1][0]-e.fp[0][0])*p),e.fp[0][1]];
          const v=e.la.map((x,i)=>x+(e.lb[i]-x)*p),E=go([0,0],v[0],BODY.u),W=go(E,v[1],BODY.f);return[s*W[0],W[1]]})})}
    const d=r.dir*this.flip;
    return[mk(r.j[e.tk],p=>{const q=joints(e,mix(e,p),BODY,[0,0])[e.tk];return[d*q[0],q[1]]})]}
  flipLine(){this.flip*=-1;const n=this.reps;this.reset();this.reps=n}
  fault(t){this.repBad=this.repBad||t;this.msg=t;this.state='fix';this.until=this.now+1200}
  step(k,now){
    this.now=now;const e=this.ex,r=this.read(k),ev=[];
    if(!r){this.lost=this.lost||now;this.last=now;if(now-this.lost>700){this.msg=e.front?'Step back so your head, hips and hands are in view':'Move so the camera sees your whole side';this.state='wait'}return ev}
    this.lost=0;this.r=r;
    if(e.hold)return this.plank(r,now,ev);
    const p=this.prog(r.m);
    if(!this.cal){
      const end=p<.25?0:p>.75?1:-1,x=r.j[e.front?'w':e.tk];
      if(end<0||!this.still||this.still.end!=end||dist(x,this.still.x)>r.T*.12)this.still=end<0?null:{end,x,t:now};
      else if(now-this.still.t>1000){this.cal={home:end,n:r.n,tor:r.tor,up:this.upper(r),T:r.T};this.path=this.lines(r,end);this.state='ok';this.msg=e.c[end];ev.push('ready')}
      if(!this.cal){this.state='wait';this.msg=this.still?'Hold still…':'Get into the start position and hold still'}
      return ev}
    const q=this.cal.home?1-p:p,T=this.cal.T,pts=e.front?[r.j.w,r.j2.w]:[r.j[e.tk]];
    const dev=Math.max(...pts.map((x,i)=>Math.min(...this.path[i].map(y=>dist(x,y)))))/T;
    this.off=dev>.24?this.off+1:0;this.dev=dev;
    this.trail.push({p:pts,ok:dev<=.24});if(this.trail.length>60)this.trail.shift();
    if(q>.25&&!this.t0)this.t0=now;
    if(now>(this.until||0)){this.state='ok';this.msg=e.c[(q>.6?1:q<.3?0:this.maxq>.75?1:0)^this.cal.home]}
    if(q>.15){
      if(this.off>5)this.fault('Follow the yellow line');
      if(e.still&&!e.front&&Math.abs(((r.tor-this.cal.tor+540)%360)-180)>17)this.fault('Keep your body still');
      if(e.front&&Math.abs(r.tor-this.cal.tor)>12)this.fault('Keep your body still');
      if(e.pin&&Math.abs(((this.upper(r)-this.cal.up+540)%360)-180)>30)this.fault('Keep your elbows by your sides')}
    this.maxq=Math.max(this.maxq,q);
    if(q<.2){
      if(this.maxq>=.75){this.reps++;
        if(now-this.t0<1100)this.fault('Slow down');
        if(this.repBad)this.fixes[this.repBad]=(this.fixes[this.repBad]||0)+1;else this.clean++;
        ev.push('rep');this.lastBad=this.repBad;this.trail=this.trail.slice(-8);
        const s=pts.map((x,i)=>{const y=this.path[i].reduce((a,b)=>dist(x,b)<dist(x,a)?b:a);return[(x[0]-y[0])*.3,(x[1]-y[1])*.3]});
        this.path=this.path.map((l,i)=>l.map(y=>[y[0]+s[i][0],y[1]+s[i][1]]))
      }else if(this.maxq>.4){this.fault('Go through the full movement');this.fixes[this.repBad]=(this.fixes[this.repBad]||0)+1;ev.push('short')}
      if(this.maxq>.4){this.maxq=0;this.repBad=null}this.t0=0}
    this.q=q;return ev}
  upper(r){return Math.atan2(r.j.e[1]-r.j.s[1],r.j.e[0]-r.j.s[0])/RAD}
  plank(r,now,ev){
    const flat=Math.abs(Math.sin(r.tor*RAD))<.55,foot=r.j.k,ok=flat&&r.m>155;
    this.path=[[r.j.s,go(r.j.s,Math.atan2(foot[1]-r.j.s[1],foot[0]-r.j.s[0])/RAD,dist(r.j.s,foot))]];this.cal={n:r.n,home:0};
    if(ok){this.hold+=Math.min(.2,(now-(this.last||now))/1000);this.state='ok';this.msg='Good line. Keep breathing'}
    else{this.state=flat?'fix':'wait';this.msg=flat?'Bring your hips onto the yellow line':'Get into the plank position'}
    this.last=now;const s=Math.floor(this.hold);if(s!=this.reps){this.reps=s;this.clean=s;if(s%10==0)ev.push('rep')}return ev}
}
