// The 3D demo: one figure posed from the exercise data, its equipment, and a camera you can turn.
class Figure3D{
  constructor(canvas,opt={}){
    const T=this.T=THREE,r=this.r=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!opt.still});
    r.setPixelRatio(opt.still?1:Math.min(2,devicePixelRatio||1));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
    this.scene=new T.Scene();this.scene.background=new T.Color('#c4152a');
    this.cam=new T.PerspectiveCamera(32,1,10,3000);
    this.scene.add(new T.HemisphereLight('#ffffff','#7a0f1c',2));
    const l=new T.DirectionalLight('#ffffff',2.4);l.position.set(120,320,220);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.002;l.shadow.normalBias=1;
    Object.assign(l.shadow.camera,{left:-190,right:190,top:190,bottom:-190,near:50,far:800});this.scene.add(l);
    const m=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.65,...o});
    this.M={skin:m('#f1cfc4'),dark:m('#2b1518'),shoe:m('#1b1013'),muscle:m('#ffc42e',{emissive:'#ff9d00',emissiveIntensity:.25}),pad:m('#3a2529'),frame:m('#8d1420',{roughness:.45}),steel:m('#d9d4d4',{roughness:.3,metalness:.5}),plate:m('#241518',{roughness:.5}),floor:m('#a81224'),line:new T.MeshBasicMaterial({color:'#ffc42e'})};
    const f=new T.Mesh(new T.CircleGeometry(170,64),this.M.floor);f.rotation.x=-Math.PI/2;f.receiveShadow=true;this.scene.add(f);
    this.body=new T.Group();this.kit=new T.Group();this.hold=new T.Group();this.scene.add(this.body,this.kit,this.hold);
    this.sph=new T.SphereGeometry(1,20,14);this.cyl=new T.CylinderGeometry(1,1,1,18);
    this.build();this.az=.6;this.el=.22;this.zoom=1}
  mesh(g,mat,p){const o=new this.T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;p.add(o);return o}
  V(x,y,z=0){return new this.T.Vector3(x-190,268-y,z)}
  limb(r1,r2,mat){return this.mesh(new this.T.CylinderGeometry(r2,r1,1,16),mat,this.body)}
  span(o,a,b){const d=b.clone().sub(a),n=d.length()||.01;o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new this.T.Vector3(0,1,0),d.multiplyScalar(1/n));o.scale.y=n}
  build(){
    const T=this.T,S=this.M.skin,D=this.M.dark,b=this.b={arm:[],leg:[]};
    b.trunk=new T.Group();this.body.add(b.trunk);
    // torso profile from hip to neck, flattened front to back
    const lathe=(P,mat,z)=>{const o=this.mesh(new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),28),mat,b.trunk);o.scale.set(z,1,1);return o};
    lathe([[0,-9],[11,-8],[15.5,-2],[15.8,5],[14.6,11]],D,.72);
    lathe([[14.4,10],[13,20],[13.6,30],[16.5,42],[18.6,54],[18.4,63],[15.5,71],[9,77],[5.4,80],[5,90],[0,91]],S,.62);
    const N=b.neck=new T.Group();N.position.y=78;b.trunk.add(N);b.head=this.mesh(this.sph,S,N);b.head.scale.set(11,13.5,9.8);b.head.position.set(1.5,22,0);
    const hair=this.mesh(this.sph,D,N);hair.scale.set(11.2,12,10.4);hair.position.set(-1.2,25,0);
    const nose=this.mesh(this.sph,S,N);nose.scale.set(2.4,2.6,1.7);nose.position.set(12.4,20,0);
    for(let s=0;s<2;s++){
      b.arm.push({S:this.ball(8.2,S),u:this.limb(7,5.2,S),E:this.ball(5.3,S),f:this.limb(5.2,3.6,S),H:this.ball(5,S)});
      b.leg.push({h:this.ball(10.2,D),t:this.limb(10.2,8.6,D),t2:this.limb(8.4,6.6,S),K:this.ball(6.7,S),s:this.limb(6.5,4.1,S),A:this.ball(4.5,S),f:this.mesh(this.sph,this.M.shoe,this.body)})}
    this.mu=[]}
  ball(r,m){const o=this.mesh(this.sph,m,this.body);o.scale.setScalar(r);return o}

  /* pose */
  ik(a,c,l1,l2,pole){ // elbow or knee position; pulls the end back if it is out of reach
    let d=c.clone().sub(a),n=d.length();const max=(l1+l2)*.998;if(n>max){d.multiplyScalar(max/n);c.copy(a).add(d);n=max}
    d.multiplyScalar(1/n);const k=(l1*l1-l2*l2+n*n)/(2*n),h=Math.sqrt(Math.max(0,l1*l1-k*k));
    const p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-6)p.set(0,0,1);p.normalize();
    return{m:a.clone().addScaledVector(d,k).addScaledVector(p,h),p}}
  solve(e,p){
    const T=this.T,V3=(x,y,z)=>new T.Vector3(x,y,z),L=(a,b)=>a+(b-a)*p,v=mix(e,p),v2=e.a2?e.a2.map((x,i)=>L(x,e.b2[i])):v,j=joints(e,v,DEMO);
    const dir=a=>V3(Math.cos(a*RAD),-Math.sin(a*RAD),0),hip=this.V(...j.h),sho=this.V(...j.s),up=dir(v[0]),fr=dir(v[0]+90).multiplyScalar(e.pr?-1:1),o={hip,sho,up,fr,arm:[],leg:[]};
    const raise=(e.sr||0)*p;
    for(let s=0;s<2;s++){
      const z=s?-1:1,w=s?v2:v,Sh=sho.clone().add(V3(0,0,z*17)).addScaledVector(up,raise-3);let Ha,pole;
      const el=dir(w[1]).multiplyScalar(36),fa=dir(w[2]).multiplyScalar(36);
      if(e.lock)Ha=this.V(...e.lock,z*e.gz);
      else if(e.hh)Ha=hip.clone().addScaledVector(fr,19).add(V3(0,0,z*e.gz));
      else if(e.ha&&!(s&&e.a2))Ha=Sh.clone().add(V3(L(e.ha[0][0],e.ha[1][0]),L(e.ha[0][1],e.ha[1][1]),z*L(e.ha[0][2],e.ha[1][2])));
      else if(e.sa&&!(s&&e.a2)){const y=L(e.sa[0],e.sb[0])*RAD,q=L(e.sa[1],e.sb[1])*RAD,n=L(e.sa[2],e.sb[2]);Ha=Sh.clone().add(V3(Math.cos(q)*Math.cos(y)*n,Math.sin(q)*n,z*Math.cos(q)*Math.sin(y)*n))}
      else Ha=sho.clone().add(el).add(fa).addScaledVector(up,raise).setZ(z*(e.gz??19));
      if(e.ep&&!(s&&e.a2))pole=V3(e.ep[0],e.ep[1],z*e.ep[2]);
      else{const m=el.clone().add(fa),n=m.length()||1;m.multiplyScalar(1/n);pole=el.clone().addScaledVector(m,-el.dot(m)).multiplyScalar(1/18).add(V3(-.16,-.08,z*(e.fl??.3)))}
      const a=this.ik(Sh,Ha,36,36,pole);o.arm.push({S:Sh,E:a.m,H:Ha,p:a.p});
      const Hp=hip.clone().add(V3(0,0,z*8.5)),t=dir(w[3]).multiplyScalar(52),c=dir(w[4]).multiplyScalar(52),An=hip.clone().add(t).add(c).setZ(z*(e.fz??11));
      const m=t.clone().add(c),n=m.length()||1;m.multiplyScalar(1/n);const kp=t.clone().addScaledVector(m,-t.dot(m)).multiplyScalar(1/20).add(dir(w[3]+(e.pr?90:-90)).multiplyScalar(.12)).add(V3(0,0,z*((e.fz??11)>16?.35:.06)));
      const g=this.ik(Hp,An,52,52,kp);o.leg.push({h:Hp,K:g.m,A:An,p:g.p,f:dir(w[5])})}
    if(e.tw){const q=new T.Quaternion().setFromAxisAngle(up,L(...e.tw)*RAD),R=x=>x.sub(hip).applyQuaternion(q).add(hip);o.arm.forEach(a=>{R(a.S);R(a.E);R(a.H);a.p.applyQuaternion(q)});o.fr=fr.clone().applyQuaternion(q)}
    o.mid=o.arm[0].H.clone().add(o.arm[1].H).multiplyScalar(.5);o.v=v;return o}

  static MU={ // torso muscles: [front, up, side, sizes]; limb muscles are placed on their bone
    chest:[8.6,58,8,3.6,6.5,7.6],lats:[-4.5,42,12,5.6,13,5.2],mid:[-8.6,56,6.5,3.2,9,6],low:[-6.4,18,4.4,3.2,9,3.6],abs:[6.6,30,3.8,2.6,13,3.6],obl:[2.6,24,11.2,5,9,2.8],traps:[-3.4,74,7,4.4,4.6,6.6],glutes:[-8.5,-1,7,5,7.5,7]}
  show(e){
    this.e=e;for(const g of[this.kit,this.hold]){g.traverse(o=>o.geometry&&o.geometry!=this.sph&&o.geometry!=this.cyl&&o.geometry.dispose());g.clear()}
    this.mu.forEach(m=>m.o.removeFromParent());this.mu=[];
    for(const n of e.mu.split(' ')){const d=Figure3D.MU[n];for(let s=0;s<2;s++){const o=this.mesh(this.sph,this.M.muscle,d?this.b.trunk:this.body);if(d){o.position.set(d[0],d[1],(s?-1:1)*d[2]);o.scale.set(d[3],d[4],d[5])}this.mu.push({o,n,s,d})}}
    this.equip(e.eq);this.prop=this.props(e);
    const P=[];for(let i=0;i<=8;i++){const q=this.solve(e,i/8);P.push(q.sho.clone().addScaledVector(q.up,46),q.hip);q.arm.forEach(a=>P.push(a.H));q.leg.forEach(a=>P.push(a.A))}
    const box=new this.T.Box3().setFromPoints(P);this.aim=box.getCenter(new this.T.Vector3());this.aim.x*=.85;this.aim.z=0;this.aim.y=Math.max(46,this.aim.y);
    const z=box.getSize(new this.T.Vector3());this.size=Math.max(165,Math.hypot(z.x*.8,z.y,z.z*.6)*1.1+12);
    this.az=/lats|mid|low|traps|rdelt|triceps|hams|glutes|calves/.test(e.mu.split(' ')[0])?-.75:.75;this.el=.22;this.zoom=1;
    // the yellow guide line, the same joint the camera follows
    if(!e.hold&&!e.tw&&!e.even){const k=e.tk||(e.sr||e.sa||e.ha||e.a2&&e.p!='db'?'w':'s'),two=k=='w'&&!/one|vbar/.test(e.p||'');
      for(const s of e.id=='glutekick'?[1]:two&&!/1$/.test(e.p||'')?[0,1]:[0]){const pts=[];for(let i=0;i<=24;i++){const q=this.solve(e,i/24);pts.push(e.id=='glutekick'?q.leg[1].A.clone():k=='w'?(two?q.arm[s].H.clone():q.mid):k=='a'?q.leg[0].A.clone():k=='k'?q.leg[0].K.clone():k=='h'?q.hip.clone().addScaledVector(q.fr,20):q.arm[0].S.clone())}
        if(pts[0].distanceTo(pts[24])>4||pts[0].distanceTo(pts[12])>4){this.kit.add(new this.T.Mesh(new this.T.TubeGeometry(new this.T.CatmullRomCurve3(pts),40,1.15,8),this.M.line));for(const x of[pts[0],pts[24]]){const o=new this.T.Mesh(this.sph,this.M.line);o.scale.setScalar(3);o.position.copy(x);this.kit.add(o)}}}}
    this.pose(0)}
  pose(p){
    const e=this.e,T=this.T,q=this.solve(e,p),b=this.b,side=q.fr.clone().cross(q.up).normalize();
    b.trunk.position.copy(q.hip);b.neck.rotation.z=e.nk?-(e.nk[0]+(e.nk[1]-e.nk[0])*p)*RAD:0;b.trunk.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(q.fr,q.up,side));
    q.arm.forEach((a,s)=>{const m=b.arm[s];m.S.position.copy(a.S);m.E.position.copy(a.E);m.H.position.copy(a.H);this.span(m.u,a.S,a.E);this.span(m.f,a.E,a.H)});
    q.leg.forEach((a,s)=>{const m=b.leg[s],h=a.h.clone().lerp(a.K,.5);m.h.position.copy(a.h);m.K.position.copy(a.K);m.A.position.copy(a.A);this.span(m.t,a.h,h);this.span(m.t2,h,a.K);this.span(m.s,a.K,a.A);
      const y=a.K.clone().sub(a.A).normalize();y.addScaledVector(a.f,-y.dot(a.f)).normalize();m.f.position.copy(a.A).addScaledVector(a.f,6).addScaledVector(y,-1.5);m.f.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(a.f,y,a.f.clone().cross(y)));m.f.scale.set(12,4.6,5)});
    const on=(o,A,B,t,dir,off,r)=>{const u=B.clone().sub(A).normalize(),x=dir.clone().addScaledVector(u,-dir.dot(u)).normalize();o.position.copy(A).lerp(B,t).addScaledVector(x,off);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,u,x.clone().cross(u)));o.scale.set(...r)};
    for(const{o,n,s,d}of this.mu){if(d)continue;const a=q.arm[s],l=q.leg[s],back=a.p.clone().negate(),z=s?-1:1;
      if(n=='biceps')on(o,a.S,a.E,.55,back,3.2,[4.2,11,4.8]);else if(n=='triceps')on(o,a.S,a.E,.5,a.p,3.2,[4.4,12.5,5]);else if(n=='fore')on(o,a.E,a.H,.35,back,1.6,[4.4,10,4.6]);
      else if(n=='quads')on(o,l.h,l.K,.58,l.p,3.6,[5.6,18,6.6]);else if(n=='hams')on(o,l.h,l.K,.56,l.p.clone().negate(),3.6,[5.4,17,6.4]);else if(n=='calves')on(o,l.K,l.A,.3,l.p.clone().negate(),2.6,[4.8,12,5.4]);
      else{const f=n[0]=='f'?q.fr:n[0]=='r'?q.fr.clone().negate():side.clone().multiplyScalar(z);o.position.copy(a.S).addScaledVector(f,3.2).addScaledVector(q.up,1.5).addScaledVector(side,z*1.5);o.quaternion.copy(b.trunk.quaternion);o.scale.set(7,8,7)}
      if(e.a2&&s&&/quads|hams|glutes/.test(n)&&e.id!='glutekick'&&e.id!='treadmill')o.visible=true}
    this.prop(q)}

  /* things that move with the hands or feet */
  bar(g,a,b,r,mat){const o=this.mesh(this.cyl,mat||this.M.steel,g);const d=a.distanceTo(b);this.span(o,a,b);o.scale.x=o.scale.z=r;o.scale.y=d;return o}
  props(e){
    const T=this.T,V=(x,y,z)=>new T.Vector3(x,y,z),H=this.hold,M=this.M,k=e.p||'',upd=[],Z=V(0,0,1);
    const group=()=>{const g=new T.Group();H.add(g);return g};
    const bell=g=>{this.bar(g,V(0,0,-6),V(0,0,6),1.6);for(const s of[-1,1]){this.bar(g,V(0,0,s*5.5),V(0,0,s*13),7.5,M.plate);this.bar(g,V(0,0,s*13),V(0,0,s*13.6),4.5,M.frame)}};
    if(k=='plate'||k=='shortplate'){const g=group(),w=k=='plate'?88:46,x=k=='plate'?62:32,r=k=='plate'?22:12;this.bar(g,V(0,0,-w),V(0,0,w),1.7);for(const s of[-1,1]){this.bar(g,V(0,0,s*x),V(0,0,s*(x+6)),r,M.plate);this.bar(g,V(0,0,s*(x+6)),V(0,0,s*(x+6.6)),r*.45,M.frame)}upd.push(q=>g.position.copy(q.mid))}
    if(k=='db'||k=='db1')for(const s of k=='db'?[0,1]:[0]){const g=group();bell(g);if(e.dx)g.rotation.y=Math.PI/2;upd.push(q=>g.position.copy(q.arm[s].H))}
    if(k=='one'||k=='onev'){const g=group();bell(g);if(k=='onev')g.rotation.x=Math.PI/2;upd.push(q=>g.position.copy(q.mid))}
    if(k=='latbar'||k=='shortbar'||k=='vbar'){const g=group(),w=k=='latbar'?48:k=='shortbar'?26:9;this.bar(g,V(0,0,-w),V(0,0,w),1.7,M.plate);upd.push(q=>g.position.copy(q.mid))}
    if(k=='handle'||k=='handle1')for(const s of k=='handle'?[0,1]:[0]){const g=group();this.bar(g,V(0,-6,0),V(0,6,0),1.7,M.plate);upd.push(q=>g.position.copy(q.arm[s].H))}
    if(k=='rope')for(const s of[0,1]){const o=this.ballTo(H,3.4,M.plate);upd.push(q=>o.position.copy(q.arm[s].H))}
    const wire=(r,mat,f)=>{const o=this.mesh(this.cyl,mat,H);o.scale.x=o.scale.z=r;upd.push(q=>{const[a,b]=f(q);this.span(o,a,b)})};
    if(e.cb){const c=this.V(...e.cb);if(k=='rope'){const n=q=>q.mid.clone().add(c.clone().sub(q.mid).setLength(16));for(const s of[0,1])wire(1.7,M.plate,q=>[q.arm[s].H,n(q)]);wire(.6,M.steel,q=>[n(q),c])}else wire(.6,M.steel,q=>[k=='handle1'?q.arm[0].H:q.mid,c])}
    if(e.cbs)for(const s of[0,1])wire(e.ropes?2.2:.6,e.ropes?M.plate:M.steel,q=>[q.arm[s].H,this.V(e.cbs[0],e.cbs[1],(s?-1:1)*e.cbs[2])]);
    if(e.cba)wire(.6,M.steel,q=>[q.leg[1].A,this.V(...e.cba)]);
    if(k=='roll'){const o=this.bar(H,V(0,0,-24),V(0,0,24),6,M.pad);upd.push(q=>o.position.copy(q.leg[0].A).setZ(0).addScaledVector(q.leg[0].p,e.id=='legext'?9.5:-9.5))}
    if(k=='sled'){const g=group();const f=this.mesh(new T.BoxGeometry(5,62,58),M.plate,g);for(const s of[-1,1]){this.bar(g,V(14,-6,s*30),V(14,-6,s*46),18,M.plate);this.bar(g,V(3,-6,s*26),V(16,-6,s*26),2.4,M.frame)}const d=V(Math.cos(40*RAD),Math.sin(40*RAD),0);g.rotation.z=40*RAD;upd.push(q=>g.position.copy(q.leg[0].A).setZ(0).addScaledVector(d,8))}
    if(k=='pad'){const g=group();this.mesh(new T.BoxGeometry(6,104,34),M.pad,g).position.set(-15,-34,0);for(const s of[-1,1]){const o=this.mesh(new T.BoxGeometry(20,7,9),M.pad,g);o.position.set(-3,9,s*13)}upd.push(q=>{g.position.copy(q.sho);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(q.fr,q.up,q.fr.clone().cross(q.up)))})}
    return q=>upd.forEach(f=>f(q))}
  ballTo(p,r,m){const o=this.mesh(this.sph,m,p);o.scale.setScalar(r);return o}

  /* equipment, in the same side-view coordinates as the poses */
  equip(n){
    const T=this.T,K=this.kit,M=this.M,F=(x1,y1,z1,x2,y2,z2,r=2.6,m=M.frame)=>this.bar(K,this.V(x1,y1,z1),this.V(x2,y2,z2),r,m);
    const pair=(x1,y1,x2,y2,z,r,m)=>{F(x1,y1,z,x2,y2,z,r,m);F(x1,y1,-z,x2,y2,-z,r,m)};
    const pad=(x1,y1,x2,y2,w=26,t=7,z=0,m=M.pad)=>{const a=this.V(x1,y1,z),b=this.V(x2,y2,z),o=this.mesh(new T.BoxGeometry(a.distanceTo(b),t,w),m,K);o.position.copy(a).lerp(b,.5);o.rotation.z=Math.atan2(b.y-a.y,b.x-a.x)};
    const feet=(x,y,w=16)=>{F(x,y,0,x,265,0,2.6);F(x,265,-w,x,265,w,2.6)};
    const flat=(a,b,z=0,y=219)=>{pad(a,y,b,y,25,7,z);F(a+12,y+4,z,a+12,265,z);F(b-12,y+4,z,b-12,265,z);F(a+12,265,z-15,a+12,265,z+15);F(b-12,265,z-15,b-12,265,z+15)};
    const tower=(x,top,z=0)=>{F(x,266,z-15,x,top,z-15,2.8);F(x,266,z+15,x,top,z+15,2.8);F(x,top,z-15,x,top,z+15,2.8);F(x,266,z-22,x,266,z+22,3);for(let i=0;i<9;i++){const o=this.mesh(new T.BoxGeometry(13,5,24),M.plate,K);o.position.copy(this.V(x,258-i*6,z))}F(x,212,z-5,x,top,z-5,.9,M.steel);F(x,212,z+5,x,top,z+5,.9,M.steel)};
    const wheel=(x,y,z=0,r=7)=>F(x,y,z-2,x,y,z+2,r,M.plate);
    const rack=(x,top,z)=>{pair(x,265,x,top,z,3.2,M.plate);pair(x-30,266,x+30,266,z,3);F(x,265,-z,x,265,z,2.6);for(const y of[top+12,top+38,top+64])pair(x,y,x-9,y+2,z,2,M.frame)};
    const inc=()=>{pad(184,228,120,164);pad(196,227,236,224);feet(215,229);F(160,204,0,140,265,0);F(140,265,-15,140,265,15)};
    ({
      flat:()=>flat(105,238),benchrack:()=>{flat(105,238);rack(106,118,50)},incline:inc,incrack:()=>{inc();rack(112,78,50)},
      incline2:()=>{pad(185,228,140,164);pad(196,227,236,224);feet(215,229);F(168,204,0,150,265,0);F(150,265,-15,150,265,15)},
      upright:()=>{pad(150,222,142,132);pad(156,227,200,225);feet(180,230);F(148,200,0,140,265,0);F(140,265,-15,140,265,15)},
      pecfly:()=>{pad(151,205,151,130);pad(156,227,200,227);feet(178,230);tower(120,30);F(120,34,0,165,34,0,3)},
      reardelt:()=>{pad(180,196,180,140,22);pad(135,227,180,227);feet(158,230);tower(262,40);F(186,168,0,262,168,0,3)},
      lat:()=>{pad(125,227,182,227);feet(150,230);tower(262,20);F(262,20,0,170,20,0,3);wheel(172,29);wheel(240,29);F(187,194,-22,187,194,22,6.5,M.pad);F(187,194,0,262,205,0,2.4)},
      rowm:()=>{pad(88,227,200,227);feet(105,231);F(150,231,0,300,262,0);tower(305,90);wheel(294,178);for(const z of[-15,15])pad(250,186,243,236,15,3,z,M.steel)},
      cable:()=>{tower(284,16);const c=this.e.cb||this.e.cba;wheel(c[0]+7,c[1]);F(c[0]+7,c[1],0,284,c[1],0,2.4)},cable2:()=>{tower(264,16);wheel(233,30);F(233,30,0,264,30,0,2.4)},
      backcable:()=>{tower(54,16);wheel(67,62);F(67,62,0,54,62,0,2.4)},
      sidecable:()=>{tower(196,16,-82);wheel(196,252,-65)},sidecableH:()=>{tower(196,16,-108);wheel(196,46,-88)},
      twin:()=>{for(const z of[-122,122]){tower(165,16,z);wheel(165,52,z*.88)}F(165,16,-122,165,16,122,3)},
      pullbar:()=>{F(190,30,-62,190,30,62,2.2,M.plate);pair(190,30,190,265,62,3.2);pair(150,266,230,266,62,3)},
      rack:()=>{rack(246,62,56);F(246,62,-56,246,62,56,3)},
      legpress:()=>{pad(140,232,78,190,34);pad(150,234,176,226,34);F(110,212,0,110,265,0);pair(150,262,330,112,28,2.6);pair(318,122,318,265,28);pair(80,266,325,266,28,3);pair(138,214,166,214,24,2,M.plate)},
      hack:()=>{pair(78,28,262,248,26,2.4,M.steel);pair(84,36,84,265,26,3);pair(70,266,320,266,26,3);pad(232,262,310,205,58,5,0,M.plate)},
      legext:()=>{pad(130,204,122,116,28);pad(134,206,194,206,30);F(150,210,0,150,265,0);F(190,212,0,190,265,0);F(150,265,-18,150,265,18);F(190,265,-18,190,265,18);tower(92,60);pair(136,206,160,198,20,2,M.plate)},
      legcurl:()=>{pad(108,206,232,206,28);F(125,210,0,125,265,0);F(215,210,0,215,265,0);F(125,265,-18,125,265,18);F(215,265,-18,215,265,18);tower(66,80)},
      situp:()=>{pad(214,210,104,239,26);F(212,212,0,212,265,0);F(115,238,0,115,265,0);F(212,265,-18,212,265,18);F(115,265,-14,115,265,14);F(236,176,-20,236,176,20,6,M.pad);F(278,188,-22,278,188,22,5.5,M.pad);F(212,214,0,284,190,0)},
      mat:()=>pad(60,268,320,268,74,3,0,M.plate),
      dipbench:()=>flat(70,136,0,222),stool:()=>flat(118,176,0,224),
      rowbench:()=>flat(112,250,-13,218),chestpad:()=>{pad(156,215,216,166);pad(140,238,166,232);F(180,200,0,196,265,0);F(196,265,-15,196,265,15);feet(150,238)},
      backbench:()=>flat(62,132,0,222),thrustbench:()=>{const o=pad(120,222,146,222,86);F(133,226,-34,133,265,-34);F(133,226,34,133,265,34)},
      preacher:()=>{pad(108,222,152,222);feet(130,226);pad(162,154,196,186,46);F(178,172,0,178,265,0);F(178,265,-18,178,265,18);F(130,262,0,178,262,0)},
      treadmill:()=>{pad(95,264,280,256,46,5,0,M.plate);pair(92,266,284,257,26,3);pair(268,256,254,142,26,2.6);F(254,142,-26,254,142,26,2.6,M.plate);pair(254,142,222,150,26,2.8)},
      none:()=>{}}[n||'none']||(()=>{}))();
    if(this.e.id=='battlerope')F(338,266,0,338,240,0,4,M.plate)}

  /* camera */
  resize(w,h){if(this.w==w&&this.h==h)return;this.w=w;this.h=h;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
  render(){const f=Math.tan(this.cam.fov*RAD/2),d=this.size/2/f/Math.min(1,this.cam.aspect)*1.08/this.zoom,c=Math.cos(this.el);
    this.cam.position.set(this.aim.x+d*c*Math.sin(this.az),this.aim.y+d*Math.sin(this.el),d*c*Math.cos(this.az));this.cam.lookAt(this.aim);this.r.render(this.scene,this.cam)}
  turn(dx,dy){this.az-=dx;this.el=Math.max(.02,Math.min(1.5,this.el+dy))}
  scale(k){this.zoom=Math.max(.6,Math.min(3,this.zoom*k))}
}
