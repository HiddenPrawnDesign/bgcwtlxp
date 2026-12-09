import type {Ball} from './balls';
export type Orb={x:number;y:number;vx:number;vy:number;hp:number;max:number;ball:Ball;cool:number;buff:number;slow:number;poison:number;shield:number;flash:number;};
export type FloatText={x:number;y:number;text:string;color:string;life:number};
export type Particle={x:number;y:number;vx:number;vy:number;life:number;color:string;size:number};
export class ArenaEngine{
  a:Orb;b:Orb;w=600;h=600;over=false;winner:''|'player'|'bot'='';texts:FloatText[]=[];particles:Particle[]=[];time=0;onEnd?:(winner:'player'|'bot')=>void;
  constructor(player:Ball,enemy:Ball,onEnd?:(winner:'player'|'bot')=>void){this.a=this.make(player,190,300,1);this.b=this.make(enemy,410,300,-1);this.onEnd=onEnd;}
  make(ball:Ball,x:number,y:number,dir:number):Orb{return{x,y,vx:dir*(1.4+Math.random()),vy:(Math.random()-.5)*2,hp:ball.hp,max:ball.hp,ball,cool:0,buff:0,slow:0,poison:0,shield:0,flash:0};}
  resize(w:number,h:number){this.w=w;this.h=h;}
  skill(o:Orb,enemy:Orb){if(o.cool>0||this.over)return;o.cool=5.8;const e=o.ball.effect;const dx=enemy.x-o.x,dy=enemy.y-o.y,d=Math.hypot(dx,dy)||1;const nx=dx/d,ny=dy/d;
    const hit=(damage:number)=>{enemy.hp=Math.max(0,enemy.hp-damage);enemy.flash=.25;this.texts.push({x:enemy.x,y:enemy.y-25,text:`-${Math.round(damage)}`,color:'#ff536d',life:1});this.burst(enemy.x,enemy.y,o.ball.accent,18);};
    switch(e){
      case'heal':o.hp=Math.min(o.max,o.hp+24);this.texts.push({x:o.x,y:o.y-28,text:'+24',color:'#62ffae',life:1});break;
      case'armor':o.shield=3.5;this.texts.push({x:o.x,y:o.y-28,text:'SHIELD',color:'#8be9ff',life:1});break;
      case'slow':enemy.slow=3;hit(8);break;
      case'poison':enemy.poison=4;hit(7);break;
      case'dash':o.vx+=nx*8;o.vy+=ny*8;o.buff=2.5;this.burst(o.x,o.y,o.ball.accent,22);break;
      case'bounce':o.vx=-o.vx*1.8;o.vy=-o.vy*1.8;o.buff=2;break;
      case'charge':case'gust':case'pull':enemy.vx-=nx*(e==='pull'?-5:5);enemy.vy-=ny*(e==='pull'?-5:5);hit(10);break;
      case'thorn':o.shield=3;hit(13);break;
      case'shock':case'blast':case'gravity':hit(o.ball.power*1.5);enemy.vx+=nx*4;enemy.vy+=ny*4;if(e==='gravity'){enemy.slow=2.5;enemy.vx-=nx*2;enemy.vy-=ny*2;}break;
      case'phase':o.shield=1.6;o.vx+=nx*3;o.vy+=ny*3;break;
      case'burn':hit(13);enemy.poison=2.5;break;
      default:hit(10);
    }
    this.burst(o.x,o.y,o.ball.accent,12);
  }
  burst(x:number,y:number,color:string,n:number){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,s=1+Math.random()*5;this.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.35+Math.random()*.5,color,size:2+Math.random()*4});}}
  step(dt:number){if(this.over)return;this.time+=dt;const a=this.a,b=this.b;
    for(const o of[a,b]){o.cool=Math.max(0,o.cool-dt);o.shield=Math.max(0,o.shield-dt);o.slow=Math.max(0,o.slow-dt);o.flash=Math.max(0,o.flash-dt);if(o.poison>0){o.poison-=dt;if(Math.floor((o.poison+dt)*4)!==Math.floor(o.poison*4)){o.hp=Math.max(0,o.hp-1.2);this.texts.push({x:o.x,y:o.y-22,text:'-1',color:'#9dff54',life:.5});}}
      let dx=(b.x-o.x),dy=(b.y-o.y),d=Math.hypot(dx,dy)||1;let force=o.ball.speed*(o.slow>0?.55:1)*.19;o.vx+=dx/d*force*dt*60;o.vy+=dy/d*force*dt*60;
      let drag=Math.pow(.992,dt*60);o.vx*=drag;o.vy*=drag;let max=9;if(Math.hypot(o.vx,o.vy)>max){let s=max/Math.hypot(o.vx,o.vy);o.vx*=s;o.vy*=s;}o.x+=o.vx*dt*60;o.y+=o.vy*dt*60;
      let r=31;if(o.x<r){o.x=r;o.vx=Math.abs(o.vx)*.9;}if(o.x>this.w-r){o.x=this.w-r;o.vx=-Math.abs(o.vx)*.9;}if(o.y<r){o.y=r;o.vy=Math.abs(o.vy)*.9;}if(o.y>this.h-r){o.y=this.h-r;o.vy=-Math.abs(o.vy)*.9;}
    }
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,min=62;if(d<min){let nx=dx/d,ny=dy/d,overlap=min-d;a.x-=nx*overlap*.5;a.y-=ny*overlap*.5;b.x+=nx*overlap*.5;b.y+=ny*overlap*.5;
      let rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rel>0){let impulse=rel*1.05/(1/a.ball.mass+1/b.ball.mass);a.vx-=impulse/a.ball.mass*nx;b.vx+=impulse/b.ball.mass*nx;a.vy-=impulse/a.ball.mass*ny;b.vy+=impulse/b.ball.mass*ny;
        let damage=Math.max(2,(Math.abs(rel)*.85+(a.ball.power+b.ball.power)*.16));let da=damage*(b.shield>0?.35:1),db=damage*(a.shield>0?.35:1);a.hp=Math.max(0,a.hp-da);b.hp=Math.max(0,b.hp-db);this.texts.push({x:a.x,y:a.y-28,text:`-${Math.round(da)}`,color:'#ff5b75',life:.75},{x:b.x,y:b.y-28,text:`-${Math.round(db)}`,color:'#ff5b75',life:.75});this.burst((a.x+b.x)/2,(a.y+b.y)/2,'#bceaff',12);}
    }
    this.texts=this.texts.filter(t=>(t.life-=dt)>0);this.texts.forEach(t=>t.y-=dt*28);this.particles=this.particles.filter(p=>(p.life-=dt)>0);this.particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vx*=.96;p.vy*=.96;});
    if(a.hp<=0||b.hp<=0){this.over=true;this.winner=a.hp>b.hp?'player':'bot';this.onEnd?.(this.winner);}
  }
  draw(ctx:CanvasRenderingContext2D){const w=this.w,h=this.h;ctx.clearRect(0,0,w,h);
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#142744');bg.addColorStop(1,'#091426');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#263f60';ctx.lineWidth=12;ctx.strokeRect(7,7,w-14,h-14);ctx.strokeStyle='#07101e';ctx.lineWidth=5;ctx.strokeRect(15,15,w-30,h-30);
    ctx.strokeStyle='rgba(107,159,213,.08)';ctx.lineWidth=1;for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(i*w/6,20);ctx.lineTo(i*w/6,h-20);ctx.stroke();ctx.beginPath();ctx.moveTo(20,i*h/6);ctx.lineTo(w-20,i*h/6);ctx.stroke();}
    for(const p of this.particles){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
    this.drawOrb(ctx,this.a);this.drawOrb(ctx,this.b);
    for(const t of this.texts){ctx.globalAlpha=Math.min(1,t.life*2);ctx.font='900 24px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#08111f';ctx.strokeText(t.text,t.x,t.y);ctx.fillStyle=t.color;ctx.fillText(t.text,t.x,t.y);}ctx.globalAlpha=1;
  }
  drawOrb(c:CanvasRenderingContext2D,o:Orb){const r=31; c.save();c.shadowColor=o.ball.color;c.shadowBlur=25;c.fillStyle='#020713';c.beginPath();c.ellipse(o.x+3,o.y+7,r*1.05,r*.83,0,0,Math.PI*2);c.fill();c.shadowBlur=0;
    let g=c.createRadialGradient(o.x-r*.35,o.y-r*.45,2,o.x,o.y,r*1.2);g.addColorStop(0,o.ball.accent);g.addColorStop(.28,o.ball.color);g.addColorStop(1,'#111a30');c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,r,0,Math.PI*2);c.fill();c.strokeStyle=o.shield>0?'#b6f7ff':o.ball.accent;c.lineWidth=o.shield>0?4:1.5;c.globalAlpha=o.shield>0?1:.5;c.stroke();c.globalAlpha=1;
    c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(o.x-r*.28,o.y-r*.4,r*.28,r*.13,-.5,0,Math.PI*2);c.fill();
    c.fillStyle='#fff';c.font='900 14px system-ui';c.textAlign='center';c.fillText(Math.ceil(o.hp).toString(),o.x,o.y+5);if(o.flash>0){c.fillStyle=`rgba(255,255,255,${o.flash*2})`;c.beginPath();c.arc(o.x,o.y,r,0,Math.PI*2);c.fill();}c.restore();}
}
