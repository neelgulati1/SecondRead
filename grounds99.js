// Local landmarks. Merge each moving assembly once and share it across both end zones.
const Landmarks=(()=>{
 const paints=[0xf77c39,0xf0b565,0xddefff,0xfe6939,0x66d7ff,0x19fbd7,0xff9129,0xbb98ff];
 const titles=['Lakefront elevated train','Manhattan clock towers','Rotating steel stars','Traffic on the bay bridge','Motor City drive gears','Biscayne fountains','Canyon balloon flight','Crown light show'];
 const iron=0x203041,silver=0x9badb9,cream=0xffedba;
 let root,actions=[],materials=[];
 function mount(id){
  if(root){
   bowl.remove(root);const old=new Set();
   root.traverse(m=>{if(m.geometry)old.add(m.geometry)});
   old.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
  }
  root=new THREE.Group();bowl.add(root);actions=[];materials=[];
  const steel=new THREE.MeshPhongMaterial({vertexColors:true,shininess:16,specular:0x202b34});
  const led=new THREE.MeshBasicMaterial({vertexColors:true});
  materials.push(steel,led);
  const paint=paints[id],side=new THREE.Group();
  root.add(side);
  const rand=rng(221+id);
  function part(x,y,z,lit,build,animate){
   const pos=[],colors=[],box=new THREE.BoxGeometry().toNonIndexed(),tmp=new THREE.Vector3();
   function bar(a,b,w,h,color){
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),axis=B.clone().sub(A);
    const len=axis.length(),center=A.lerp(B,.5);
    const rot=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),axis.normalize());
    const c=new THREE.Color(color);
    for(let j=0;j<36;j++){
     tmp.fromBufferAttribute(box.attributes.position,j);
     tmp.x*=len;tmp.y*=h;tmp.z*=w;tmp.applyQuaternion(rot).add(center);
     pos.push(tmp.x,tmp.y,tmp.z);colors.push(c.r,c.g,c.b)
    }
   }
   const slab=(x,y,z,w,h,d,c)=>bar([x-w/2,y,z],[x+w/2,y,z],d,h,c);
   build(slab,bar);box.dispose();
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
   const mesh=new THREE.Mesh(geo,lit?led:steel);mesh.position.set(x,y,z);side.add(mesh);
   if(animate)actions.push({mesh,animate})
  }
  if(id===0||id===3){
   const y=id===0?31:24,z=id===0?-88:-94;
   part(0,y,z,false,(b,r)=>{
    b(0,0,0,142,.85,4,iron);b(0,.56,2,142,.23,.22,silver);
    for(let x=-70;x<70;x+=7){
     b(x,-4,0,.7,8,1.2,iron);r([x,-3,1],[x+7,0,1],.24,.25,silver)
    }
   });
   if(id===0)part(0,y,z,false,b=>{
    for(let i=-1;i<=1;i++){
     const x=i*14;b(x,2.4,0,13.7,3.4,3.1,silver);b(x,1.1,1.56,13.7,.43,.12,paint);
     b(x,4,0,13.8,.37,3.2,iron);b(x,4.32,0,5,.48,2,0x627683);
     for(let j=-5;j<=5;j+=2)b(x+j,2.83,1.59,1.55,1.23,.1,j===3?cream:0x253847);
     for(let j of [-5,5])b(x+j,.65,0,2.6,.7,2.7,iron)
    }
   },(o,t)=>o.position.x=(t*9+55)%190-95);
   else for(const s of [-1,1])part(0,y+.97,z+s,true,b=>{
    for(let i=0;i<11;i++){
     const x=rand()*102-51;
     b(x,0,0,2.8,.8,1.3,rand()>.5?0x44586a:0x8796a7);b(x,.61,0,1.6,.5,1.17,iron);
     b(x+1.24*s,0,.71,.45,.33,.15,s>0?cream:0xff4624)
    }
   },(o,t)=>o.position.x=s*((t*6+85)%216-108))
  }
  for(const s of [-1,1]){
   const x=s*25,z=-71;
   if(id===1){
    part(x,23,z,false,b=>{
     for(let j=0;j<4;j++)b(0,j*4-6,0,11-j*1.6,11,6,0x475563);
     for(let i=-4;i<=4;i++)b(i,-3,3.2,.28,16,.46,silver);
     b(0,15,0,.48,11,.48,cream);b(0,5,3.4,8.6,8.6,.4,iron)
    });
    part(x,28,z+3.8,true,(b,r)=>{
     for(let i=0;i<12;i++){const a=i*Math.PI/6;r([3*Math.sin(a),3*Math.cos(a),0],[3.7*Math.sin(a),3.7*Math.cos(a),0],.15,.26,cream)}
    });
    for(const n of [1,12])part(x,28,z+4,true,b=>b(0,n===1?1.4:.94,0,.29,n===1?3:2,.19,cream),(o,t)=>o.rotation.z=-t*.105/n-n*.18)
   }
   if(id===2||id===4){
    const star=id===2,n=star?10:20;
    part(x,21,z,false,b=>b(0,0,0,1.7,21,1.7,iron));
    part(x,26,z+1.4,true,(b,r)=>{
     const p=j=>{const a=j*2*Math.PI/n,d=star?(j%2?3:7.2):5.5;return [d*Math.sin(a),d*Math.cos(a),0]};
     for(let i=0;i<n;i++){
      r(p(i),p(i+1),.64,.56,paint);
      if(star||i%4===0)r([0,0,0],p(i),.54,.55,star?0x789fd4:silver);
      if(!star)b(...p(i),1.7,1.7,1.5,paint)
     }
     b(0,0,0,2.6,2.6,2,cream)
    },(o,t)=>o.rotation.z=s*t*(star?.23:.48))
   }
   if(id===5){
    part(s*30,15,z,false,b=>{b(0,0,0,9,1.75,3.1,0x166478);b(0,.86,0,9.3,.18,3.28,0x9dbbb9);for(const k of [-3,3])b(k,-1.85,0,.43,2.1,1.2,0x394e60)});
    part(s*30,16,z,true,b=>{
     for(let i=0;i<560;i++){
      const h=rand(),a=rand()*6.283,d=h*(3+rand()*2);
      b(d*Math.cos(a),h*14+rand()*1.6,d*Math.sin(a),.13,.48,.13,i%4?0x49cdda:0xe5ffff)
     }
    },(o,t,p)=>{o.scale.y=.5+.23*Math.sin(2*t+s)+.54*p;o.rotation.y=t*.94})
   }
   if(id===6){
    part(s*35,40,-101,false,(b,r)=>{
     for(let i=0;i<20;i++){
      const a=i*Math.PI*.1;
      for(let j=0;j<13;j++){
       const p=k=>{const h=Math.PI*k/13,d=6*Math.sin(h)*(.8+.22*Math.cos(h));return [Math.cos(a)*d,8*Math.cos(h),Math.sin(a)*d]};
       r(p(j),p(j+1),1.55,1.52,[paint,0xffc372,0xa93428,0x702d42][i%4])
      }
     }
     b(0,-10,0,2,1.7,2,0x844723);for(const k of [-1,1])r([k,-10,0],[2*k,-7,0],.18,.18,iron)
    },(o,t)=>{o.position.y=44+6*Math.sin(.19*t+s);o.position.x=s*32+12*Math.sin(.087*t+s);o.rotation.y=t*.085})
   }
   if(id===7){
    part(x,20,z,false,b=>b(0,0,0,11,2.4,4.5,iron));
    for(let i=-1;i<=1;i++)part(x+i*3,21,z,true,(b,r)=>{
     for(let k=-2;k<=2;k++)r([0,0,0],[k*.6,10-Math.abs(i)*3,0],.27,.38,k?paint:0xffffff)
    },(o,t,p)=>{o.rotation.z=.33*Math.sin(t*1.5+s)-i*.46;o.scale.y=1+.45*p})
   }
  }
  const back=side.clone();back.rotation.y=Math.PI;root.add(back);
  for(const a of actions)a.copy=back.children[side.children.indexOf(a.mesh)]
 }
 function tick(t,heat){
  for(const {mesh,animate,copy} of actions){
   animate(mesh,t,heat);copy.position.copy(mesh.position);copy.quaternion.copy(mesh.quaternion);copy.scale.copy(mesh.scale)
  }
 }
 return {mount,tick,titles}
})();
// City League. All structures share the bowl's local coordinate system.
// The seat aisles and railings are spaced at 26 seats x .72 yards.
const CityGrounds=(()=>{
 const accents=['#ffac62','#a7d6ff','#e6c481','#ecbb55','#78e4ff','#ff9071','#ffbb41','#b8a0ff'];
 const motifs=['Riveted iron • lakefront mills','Terraced towers • split decks','Twin arches • open center','Suspension cables • bay ridge','Sawtooth skylights • factory trusses','Tension sails • palm terraces','Sun fins • canyon sandstone','Crown spires • cantilever roof'];
 const city=t=>t?.schoolId??Math.max(0,cities.findIndex(a=>a.code===t?.code));
 function build(id,color,beam,quad,tri){
  const rand=rng(738+id),dark=0x152233,iron=0x334456,pale=0xb1c2ca,ice=0xe6f4ff,
   accent=accents[id],club=[0x783124,0x162949,0x294364,0x922833,0x125279,0x006664,0x82432c,0x422c70][id];
  const styles=[0x4f2926,0x202f49,0x566a7c,0x863729,0x183b53,0xbed7d2,0x965438,0x514675];
  for(const side of [-1,1]){
   for(const end of [false,true]){
    const max=end?42:74;
    const at=(x,y,d)=>end?[x,y,side*(67+d)]:[side*(35+d),y,x];
    const bar=(a,b,w,t,h)=>beam(at(...a),at(...b),w,t,h);
    const face=(a,b,c,d,t)=>quad(at(...a),at(...b),at(...c),at(...d),t);
    // Press suites, alternating lit rooms, structural mullions, entry tunnels.
    for(const sign of [-1,1]){
     const lim=end?44:76;
     const deck=(x,y,d)=>[x*sign,y,d];
     for(let i=0;i<lim;i+=4){
      const a=deck(i,9.04,9.52),b=deck(i+4,9.04,9.52);
      if(i>=20||!end){
       face(a,b,deck(i+4,10.47,9.52),deck(i,10.47,9.52),rand()<.26?0x83664b:rand()>.52?0x243b50:0x1b3147);
       bar(a,deck(i,10.52,9.52),.13,pale);
       bar(deck(i+.23,10.23,9.48),deck(i+3.8,10.23,9.48),.084,rand()<.31?0xffe2af:0xa3bbcf)
      }
     }
     bar(deck(0,8.89,9.48),deck(lim,8.89,9.48),.37,dark);
     bar(deck(0,10.49,9.48),deck(lim,10.49,9.48),.31,styles[id]);
     bar(deck(0,12.17,11.55),deck(lim,12.17,11.55),.22,accent);
     for(let j=1;j*18.72<lim-3;j++){
      const x=j*18.72;
      // Access portals and paired stair handrails.
      face(deck(x-1.62,2,1.03),deck(x+1.62,2,1.03),deck(x+1.62,4.44,3.35),deck(x-1.62,4.44,3.35),0x080f1a);
      bar(deck(x-1.73,4.47,3.33),deck(x+1.73,4.47,3.33),.37,club);
      bar(deck(x-.5,4.47,3.05),deck(x+.5,4.47,3.05),.095,ice);
      for(const q of [-1,1]){
       bar(deck(x+q*1.64,2,1),deck(x+q*1.64,4.46,3.31),.19,iron);
       bar(deck(x+q*.73,4.8,3.4),deck(x+q*.73,9.02,8.11),.072,0xd5d5cc)
      }
     }
     // First row and field barriers.
     bar(deck(0,2.08,0),deck(lim,2.08,0),.17,club);
     bar(deck(0,.36,-.12),deck(lim,.36,-.12),.48,club);
     if(!end)for(let j=0;j<4;j++){
      const x=sign*(11+j*12);
      bar([x-4.2,.055,-6.1],[x+4.2,.055,-6.1],.18,0xbec3bc,.04)
     }
    }
    // The inside edge, depth and pitch vary across bays and cities.
    const n=end?12:20;
    function edge(j){
     const t=j/n,x=max*(2*t-1),u=Math.abs(2*t-1),k=j%2;
     const y=[27.5+2*k,26+Math.floor(u*4)*1.55,37-10*u*u,25+6*Math.sin(Math.PI*u),
      29+4*k,27+6*Math.sin(4*Math.PI*t)**2,27+3*k,27+8*Math.abs(Math.cos(3*Math.PI*t))][id];
     const d=[9,5+6*u,-7+11*u,12,0,2+5*k,6+3*k,2+9*u][id]+(end?4:0);
     return [x,y,d]
    }
    for(let i=0;i<n;i++){
     const a=edge(i),b=edge(i+1),x=a[0],z=b[0];
     const root=[x,24,22],next=[z,24,22],middle=(x+z)/2;
     const drop=([x,y,d],h)=>[x,y-h,d];
     const open=end&&[0,1,3,6].includes(id)&&Math.abs(middle)<max*.68;
     if(open){
      if(id===1){
       // Open central view of the skyline between the suites.
       for(let l=0;l<3;l++){
        const h=23+l*1.34;
        face([x,h,20+l],[z,h,20+l],[z,h+1.18,20+l],[x,h+1.18,20+l],l%2?0x34495e:0x23384b);
        bar([x,h,20+l],[z,h,20+l],.11,0xbcd6de)
       }
      }
      continue
     }
     if(id===5){
      const tip=[middle,36,17];
      tri(at(...a),at(...b),at(...tip),i%2?0xc2d3d0:0xe7e3d3);
      tri(at(...a),at(...root),at(...tip),0x92aeae);
      tri(at(...b),at(...next),at(...tip),0xa2babb);
      bar([middle,21,20],tip,.29,pale);bar(a,tip,.12,ice);bar(b,tip,.12,ice)
     }else{
      const skin=id===4&&i%2===0?0xb1d7e2:id===6?(i%2?0xc8834e:0xb06437):id===2?0x94a6b5:styles[id];
      face(root,next,b,a,skin);
      if(id===4||id===2){
       for(let p=1;p<4;p++){
        const part=(a,b)=>a.map((v,k)=>v+(b[k]-v)*p/4);
        bar(part(root,a),part(next,b),.11,iron)
       }
      }
     }
     const bottom=drop(a,1.12),far=drop(b,1.12);
     bar(a,b,.46,id===3?0xc24028:pale);
     bar(bottom,far,.26,club);bar(drop(a,.96),drop(b,.96),.1,accent);
     bar(a,root,.29,id===0?0xa7482a:iron);
     bar(bottom,root,.24,iron);bar(a,bottom,.14,iron);
     if(id!==5){
      bar(bottom,b,.12,pale);
      bar([x,17,22],root,.62,iron);
      bar([x,21,21],drop(a,.72),.18,iron)
     }
     if(id===2||id===4){
      const ax=end?0:4;
      bar([x,37-ax,23],a,.19,ice);
      bar([x,37-ax,23],root,.58,iron)
     }
     if(id===3||id===7){
      const mast=[middle,39+(id===7?i%3*2:0),22];
      if(i%2===0){
       bar([middle,20,21],mast,.6,id===3?0xb93823:0xbab4dd);
       for(const s of [a,b,root,next])bar(mast,s,.116,ice)
      }
     }
     if(id===0){
      bar([x,21,21],a,.38,0x732f24);
      bar(a,next,.16,0x9a5140)
     }
     if(id===6)for(let k=1;k<4;k++){
      const p=a.map((v,j)=>lerp(v,b[j],k*.25));
      bar(p,[lerp(x,z,k*.25),24,22],.19,0xffb464)
     }
     if(i%2===0)bar(drop(a,1.25),drop(b,1.25),.23,0xeaf8ff)
    }
   }
  }
 }
 function badge(g,id,main){
  const light='#fff5dc',shadow='#112239',edge=accents[id];
  const path=(points,c,stroke=0)=>{
   g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
   if(stroke){g.lineWidth=stroke;g.strokeStyle=shadow;g.stroke()}
   g.fillStyle=c;g.fill()
  };
  const circle=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  g.save();g.lineJoin='round';g.transform(1,0,-.15,1,0,0);
  switch(id){
   case 0:
    path([[-62,-34],[55,-34],[47,-9],[25,-3],[16,10],[20,22],[40,29],[40,38],[-40,38],[-40,28],[-20,19],[-15,-2],[-43,-9]],light,8);
    path([[-49,-26],[48,-26],[42,-15],[-28,-15]],main);path([[6,-10],[-6,5],[4,5],[-4,19],[14,0],[6,0]],main);break;
   case 1:
    path([[-50,35],[-50,-9],[-34,-9],[-34,-26],[-14,-26],[-14,-38],[-6,-38],[0,-54],[6,-38],[14,-38],[14,-21],[35,-21],[35,-5],[49,-5],[49,35]],light,7);
    for(let x=-40;x<=40;x+=10)path([[x,27],[x,x===0?-33:Math.abs(x)<31?-15:0],[x+5,x===0?-33:Math.abs(x)<31?-15:0],[x+5,27]],main);break;
   case 2:
    path([[-67,-36],[-44,-9],[-19,-16],[0,-7],[19,-16],[44,-9],[67,-36],[55,1],[25,11],[11,39],[-11,39],[-25,11],[-55,1]],light,8);
    path([[-25,-4],[-6,5],[0,22],[6,5],[25,-4],[9,12],[6,30],[-6,30],[-9,12]],main);break;
   case 3:
    path([[-65,32],[-19,-41],[-5,-21],[8,-42],[67,32]],edge,8);
    path([[-44,20],[-18,-23],[-7,-7],[-18,-11]],shadow);
    path([[-12,24],[9,-27],[46,18],[13,0],[7,12],[6,-1]],light);break;
   case 4:
    circle(0,0,43,shadow);circle(0,0,39,light);circle(0,0,31,main);
    for(let q of [-1,1])for(let i=0;i<3;i++)path([[q*20,i*10-12],[q*(67-i*8),i*10-23],[q*(62-i*8),i*10-15],[q*20,i*10-5]],light,3);
    circle(0,0,24,shadow);circle(0,0,16,edge);circle(0,0,8,shadow);break;
   case 5:
    circle(3,0,42,shadow);circle(3,0,38,edge);
    path([[-62,26],[-38,11],[-23,-16],[-5,-29],[19,-31],[40,-21],[51,-6],[30,-13],[13,-8],[9,7],[24,18],[52,13],[35,29],[14,34],[-18,24],[-40,33]],light,6);
    path([[-34,19],[-12,-9],[8,-20],[0,-4],[0,10],[18,23],[-15,14]],main);break;
   case 6:
    path([[-27,30],[-42,8],[-29,-30],[-19,-7],[14,-50],[12,-14],[34,-28],[41,5],[23,33],[0,42]],edge,8);
    path([[-16,26],[-21,5],[-13,11],[5,-17],[6,9],[20,-2],[15,24],[0,34]],light);break;
   case 7:
    for(const q of [-1,1])path([[0,40],[q*15,26],[q*29,1],[q*53,-11],[q*65,-33],[q*15,-17],[0,1]],light,7);
    for(const q of [-1,1])path([[q*7,17],[q*19,-9],[q*49,-21],[q*22,-2]],main);break
  }
  g.restore()
 }
 // School monograms are shared by field paint and helmet decals.
 function school(g,t){
  const i=t.schoolId;
  g.save();g.rotate(-.08);
  g.beginPath();
  const count=[4,6,8,5,6,8,4,6][i];
  for(let j=0;j<count;j++){
   const a=j*Math.PI*2/count-Math.PI/2;
   g.lineTo(Math.cos(a)*70,Math.sin(a)*59)
  }
  g.closePath();g.fillStyle=t.color;g.fill();g.lineWidth=9;g.strokeStyle='#122339';g.stroke();
  g.strokeStyle='#fbf0d2';g.lineWidth=4;g.stroke();
  g.font='italic 1000 59px Arial';g.fillStyle='#fff8df';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=6;g.strokeStyle='#142239';g.strokeText(t.code,0,3,94);g.fillText(t.code,0,3,94);
  g.restore()
 }
 function field(g,host){
  const id=city(host),main=host.color;
  g.save();g.fillStyle=main;
  for(const end of [0,1]){
   g.save();g.translate(265,end?1150:50);if(end)g.rotate(Math.PI);
   g.fillStyle=main;g.fillRect(-265,-50,530,100);
   g.fillStyle='#09193133';
   for(let i=-310;i<310;i+=23){
    g.beginPath();g.moveTo(i,-50);g.lineTo(i+9,-50);g.lineTo(i+49,50);g.lineTo(i+40,50);g.fill()
   }
   g.fillStyle=accents[id];g.fillRect(-265,-47,530,3);g.fillRect(-265,44,530,3);
   g.font='italic 1000 73px Arial';g.textAlign='center';g.textBaseline='middle';
   const text=host.name.toUpperCase();g.lineWidth=5;g.strokeStyle='#0c1b30';g.strokeText(text,0,4,375);
   g.fillStyle='#fffaf0';g.fillText(text,0,4,375);
   for(let q of [-1,1]){g.save();g.translate(q*223,0);g.scale(.47,.47);host.schoolId!=null?school(g,host):badge(g,id,main);g.restore()}
   g.restore()
  }
  g.globalAlpha=.92;g.translate(265,600);g.scale(1.32,1.32);host.schoolId!=null?school(g,host):badge(g,id,main);g.restore()
 }
 let dome,fill;
 function light(sky,night){
  if(!dome){
   fill=scene.children.find(o=>o.isHemisphereLight);
   const shader=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{topTint:{value:new THREE.Color()},horizon:{value:new THREE.Color()},sunGlow:{value:1},wind:{value:0}},
    vertexShader:`varying vec3 dir;
     void main(){dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 dir;uniform vec3 topTint,horizon;uniform float sunGlow,wind;
     float hash(vec2 p){return fract(sin(dot(p,vec2(87.4,163.5)))*13942.33);}
     float value(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
     void main(){vec3 d=normalize(dir);float h=max(d.y,0.);
      vec3 col=mix(horizon,topTint,pow(h,.56));
      vec2 p=d.xz*3.4/(.18+h)+vec2(wind,.17*wind);
      float c=value(p)*.56+value(p*2.4)*.26+value(p*5.3)*.12+value(p*11.)*.06;
      c+=.04*(value(p*22.)-.5)+.02*(value(p*44.)-.5);
      float shade=value(p*.87+vec2(.18,.24));
      vec3 cloud=mix(horizon*.79,horizon*1.23,shade);
      col=mix(col,cloud,.87*smoothstep(.435,.662,c)*smoothstep(.02,.19,h));
      col+=vec3(1.,.81,.53)*sunGlow*pow(max(dot(d,normalize(vec3(-.48,1.,.56))),0.),27.);
      gl_FragColor=vec4(col,1.);
     }`});
   dome=new THREE.Mesh(new THREE.SphereGeometry(1,36,22),shader);dome.frustumCulled=false;dome.renderOrder=100;scene.add(dome)
  }
  const u=dome.material.uniforms,clear=sky==='Day'||sky==='Night';
  u.wind.value=venue.time*.008;
  u.topTint.value.setHex(night?0x030918:clear?0x3978ad:0x5d7086);
  u.horizon.value.setHex(night?0x36466b:clear?0xe0e6e7:0xb5c1c8);
  u.sunGlow.value=clear&&!night?.48:0;
  scene.fog.color.copy(u.horizon.value);scene.fog.far=sky==='Fog'?scene.fog.far:213;
  sun.color.setHex(night?0xfff4e6:clear?0xffefd5:0xd5deee);
  rimLight.color.setHex(night?0xb2d8ff:clear?0xdbeaff:0xe2e9f2);
  sun.intensity=night?.65:clear?.96:.51;
  rimLight.intensity=night?.79:clear?.34:.36;
  if(fill){fill.intensity=night?.43:clear?.52:.69;fill.color.setHex(night?0xb4ccff:clear?0xdceaff:0xdfe8ef);fill.groundColor.setHex(night?0x687476:clear?0x92936f:0x888679)}
  if(turf)turf.material.color.setHex(night?0xcee3f4:0xffffff)
 }
 // Render the selected home venue with the actual game camera and materials.
 // Never start a match, change the forecast or touch a saved game.
 function postcard(canvas,id,night,angle){
  const oldS=S,oldM=match,oldRatio=renderer.getPixelRatio(),size=renderer.getSize(new THREE.Vector2());
  const sky=night?'Night':'Day',hidden=[];
  const camera=new THREE.PerspectiveCamera(angle?67:69,canvas.width/canvas.height,.25,400);
  try{
   match={teams:[cities[id],cities[selected[1]===id?(id+1)%8:selected[1]]],score:[0,0],q:1,t:+$('#duration')?.value||90,side:0,homeSide:0,conditions:{sky,night}};
   S={ph:'pre',t:0,P:{goal:50,down:1,ytg:10,C:{}},calling:true,frames:[]};
   renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);
   moveField(50);atmosphere(0);FieldDetail.render();
   for(const item of scene.children){
    if(item.visible&&item!==bowl&&item!==turf&&item!==dome&&!item.isLight&&!(item.geometry?.type==='PlaneGeometry'&&item.geometry.parameters.height>=200)){
     hidden.push(item);item.visible=false
    }
   }
   for(const item of [...(venue.crew||[]),...venue.boards.map(b=>b.video)]){
    if(item.visible){hidden.push(item);item.visible=false}
   }
   if(angle){camera.position.set(-28,7,20);camera.lookAt(10,10,-22)}
   else{camera.position.set(9,14.5,46);camera.lookAt(0,8,-22)}
   renderer.render(scene,camera);
   canvas.getContext('2d').drawImage(gl,0,0)
  }finally{
   hidden.forEach(o=>o.visible=true);
   renderer.setPixelRatio(oldRatio);renderer.setSize(size.x,size.y,false);
   match=oldM;S=oldS;moveField.key=null;venue.teamID=null
  }
 }
 function preview(){
  let id=selected[0],night=$('#forecast')?.value==='Night',angle=false;
  const d=document.createElement('dialog');d.id='park53';
  d.style.cssText='width:min(1000px,94vw);box-sizing:border-box;padding:0;background:#091320;color:white;border:1px solid #556674;border-radius:14px;max-height:94dvh;overflow:auto';
  d.innerHTML=`<style>#park53::backdrop{background:#020710df}#park53 header,#park53 footer{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:14px 20px}#park53 button{color:white;background:#1d3045;font:bold 14px Arial;border-radius:7px;border:1px solid #425468;cursor:pointer;padding:10px 13px}#park53 button:hover{background:#354968}#park53 h2{font:bold 24px Arial;margin:0;letter-spacing:-.5px}#park53 small{font:700 12px Arial;color:#bbe76a;letter-spacing:1.4px;text-transform:uppercase}#park53 canvas{width:100%;display:block}#park53 strong{font:600 14px Arial;color:#c5d4e5;flex:1 1 170px}</style>
   <header><div style="flex:1"><small></small><h2></h2></div><button aria-label="Previous stadium">◀</button><button aria-label="Next stadium">▶</button><button>Close</button></header>
   <canvas width="1440" height="810"></canvas>
   <footer><strong></strong><button></button><button></button><button style="background:#bdf668;color:#081420">Play here</button></footer>`;
  document.body.append(d);const b=d.querySelectorAll('button');
  function refresh(){
   d.querySelector('small').textContent=(id+1)+' / 8     ·     '+cities[id].city+' '+cities[id].name;
   d.querySelector('h2').textContent=parkNames[id];d.querySelector('strong').textContent=Landmarks.titles[id]+' · '+motifs[id];
   b[3].textContent=night?'Day view':'Night view';b[4].textContent=angle?'End zone':'Sideline';
   postcard(d.querySelector('canvas'),id,night,angle)
  }
  b[0].onclick=()=>{id=(id+7)%8;refresh()};b[1].onclick=()=>{id=(id+1)%8;refresh()};
  b[2].onclick=()=>d.close();b[3].onclick=()=>{night=!night;refresh()};b[4].onclick=()=>{angle=!angle;refresh()};
  b[5].onclick=()=>{d.close();pickSide=0;pickCity(id)};
  d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();refresh()
 }
 const decals=new Map();
 function kit(u,lid,metal,team,home,preview){
  const schoolKit=team?.schoolId!=null&&!preview;
  const id=schoolKit?team.code:team&&!preview?cities.findIndex(c=>c.code===team.code):-1;
  if(id<0){
   u.patches?.forEach(p=>p.visible=false);
   lid.color.setHex(home?0xe8edf3:0x132445);metal.color.setHex(0x27354a);return
  }
  if(schoolKit){lid.color.set(team.schoolId%2?'#e4e6de':team.color);metal.color.set(team.schoolId%2?team.color:'#c6d1d6')}
  else{lid.color.setHex([0x202939,0xe8eef5,0xa4afbb,0xd3ae69,0xa7c4ce,0xecf5f5,0x552020,0x30264f][id]);
  metal.color.setHex([0x20232a,0x203e7e,0x1e3652,0x85253c,0x105078,0x065459,0x291a19,0xb9b1d6][id]);}
  if(!decals.has(id)){
   const map=paintMap(192,192,c=>{
    c.translate(96,96);c.scale(1.28,1.28);schoolKit?school(c,team):badge(c,id,team.color)
   });
   decals.set(id,new THREE.MeshPhongMaterial({map,alphaTest:.35,shininess:18}))
  }
  if(!u.patches){
   u.patches=[-1,1].map(sign=>{
    // Wrap the decal to the shell so its edges stay flush in close shots.
    const geo=new THREE.PlaneGeometry(.225,.201,6,5),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
     const h=p.getY(i),a=p.getX(i)/.207+.23*sign;
     const uv=geo.attributes.uv;uv.setX(i,1-uv.getX(i));
     const w=.207-.16*h*h-Math.max(0,h-.046)*.24;
     p.setXYZ(i,Math.cos(a)*w*sign,h+.049,Math.sin(a)*.218*sign)
    }
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,decals.get(id));u.head.add(mesh);return mesh
   })
  }
  for(const p of u.patches){p.visible=true;p.material=decals.get(id);p.material.side=THREE.DoubleSide}
 }
 return {build,field,light,motifs,badge,city,preview,postcard,kit}
})();
