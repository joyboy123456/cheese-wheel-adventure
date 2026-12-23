// Shared pure platform physics: fixed step, reversed controls, charge-release jumping.
export const RADIUS=.64, GRAVITY=20;
export const PLATFORM_DATA=[
 [-5,5,0,0], [7.1,12,.35,0], [14.1,18.8,1.15,0],
 [20.9,26.0,.65,1], [28.3,33.4,1.45,1], [36.1,41.4,.95,1],
 [44.2,49.4,1.75,2], [52.2,57.4,2.45,2], [60.6,66.4,1.6,2]
];
export const FINISH=64.4;
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function initial(index=0){
 const p=PLATFORM_DATA[index]; return {x:index===0?0:p[0]+1.05,y:p[2]+RADIUS,vx:0,vy:0,grounded:true,on:index,checkpoint:index,charge:0,charging:false,spin:0,dir:1,won:false,deaths:0,time:0,lastJump:0,landed:false};
}
export function step(s,input,dt){
 if(s.won)return s;
 const {left=false,right=false,boost=false,jump=false}=input; s.time+=dt;s.landed=false;
 // Left steering intentionally moves right, right moves left.
 const target=(Number(left)-Number(right))*(boost?8.1:4.8)*(s.grounded&&jump?.55:1);
 const accel=(s.grounded?22:13)*(boost?1.25:1);
 s.vx+=clamp(target-s.vx,-accel*dt,accel*dt);
 if(Math.abs(s.vx)>.12)s.dir=Math.sign(s.vx);
 if(s.grounded&&jump){s.charging=true;s.charge=clamp(s.charge+dt/.95,0,1);}
 if(s.charging&&!jump){
   s.lastJump=5.7+7.8*s.charge;s.vy=s.lastJump;s.grounded=false;s.charge=0;s.charging=false;
 }
 const prevY=s.y,prevX=s.x;
 s.x+=s.vx*dt;s.x=Math.max(-5.6,s.x);
 let support=s.on>=0?PLATFORM_DATA[s.on]:null;
 if(s.grounded&&support&&(s.x<support[0]-.11||s.x>support[1]+.11)){
   s.grounded=false;s.charging=false;s.charge=0;
 }
 if(!s.grounded){
   s.vy-=GRAVITY*dt;s.y+=s.vy*dt;
   if(s.vy<=0){
     for(let i=0;i<PLATFORM_DATA.length;i++){
       const p=PLATFORM_DATA[i],top=p[2]+RADIUS;
       if(s.x>=p[0]-.11&&s.x<=p[1]+.11&&prevY>=top-.015&&s.y<=top){
         s.y=top;s.vy=0;s.grounded=true;s.on=i;s.landed=true;
         if(i===3||i===6)s.checkpoint=Math.max(s.checkpoint,i);
         break;
       }
     }
   }
   // Sides of raised platforms are solid, not invisible step-ups.
   if(!s.grounded) for(const p of PLATFORM_DATA){
      if(s.y< p[2]+RADIUS-.07&&s.y>p[2]-1.5) {
        if(prevX<p[0]-.14&&s.x>=p[0]-.14){s.x=p[0]-.145;s.vx=0;}
        if(prevX>p[1]+.14&&s.x<=p[1]+.14){s.x=p[1]+.145;s.vx=0;}
      }
   }
 }
 s.spin-=s.vx/RADIUS*dt;
 if(s.y<-5){
   let deaths=s.deaths+1,time=s.time,point=s.checkpoint;
   Object.assign(s,initial(point));s.deaths=deaths;s.time=time;
 }
 if(s.grounded&&s.x>=FINISH)s.won=true;
 return s;
}
