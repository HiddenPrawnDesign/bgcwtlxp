import Phaser from 'phaser'; import Matter from 'matter-js'; import type {Level} from '../levels';
export class SatisfyingScene extends Phaser.Scene {
 level!:Level; done=false; private engine!:Matter.Engine; private bodies:Matter.Body[]=[]; private graphics!:Phaser.GameObjects.Graphics; private start?:Phaser.Math.Vector2; private strokes=0; private target!:Phaser.GameObjects.Arc;
 constructor(){super('play');}
 init(data:{level:Level}){this.level=data.level;this.done=false;this.strokes=0;}
 create(){const {width,height}=this.scale;this.engine=Matter.Engine.create({gravity:{x:0,y:1.15,scale:.001}});this.graphics=this.add.graphics();this.add.text(width/2,30,`LEVEL ${this.level.id}`,{fontFamily:'Arial',fontSize:'11px',color:'#777f80',letterSpacing:3}).setOrigin(.5);
 const cx=width/2,cy=height*.48;this.add.rectangle(cx,cy+125,Math.min(width*.76,330),2,0x42494a,.8);this.target=this.add.circle(cx,cy,54,Phaser.Display.Color.HexStringToColor(this.level.palette[0]).color,1).setStrokeStyle(3,Phaser.Display.Color.HexStringToColor(this.level.palette[1]).color);
 this.add.circle(cx-18,cy-16,13,0xffffff,.28);this.add.text(cx,cy+178,this.level.objective,{fontFamily:'Arial',fontSize:'13px',color:'#c8ceca',align:'center',wordWrap:{width:width*.8}}).setOrigin(.5,0);
 this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{this.start=new Phaser.Math.Vector2(p.x,p.y);});this.input.on('pointerup',(p:Phaser.Input.Pointer)=>{if(!this.start||this.done)return;const a=this.start.clone(),b=new Phaser.Math.Vector2(p.x,p.y);this.start=undefined;this.interact(a,b);});
 this.makeBodies(cx,cy);this.events.on('update',()=>{Matter.Engine.update(this.engine,16.67);this.drawBodies();});
 }
 private makeBodies(cx:number,cy:number){const add=(x:number,y:number,r:number)=>{const b=Matter.Bodies.circle(x,y,r,{restitution:.72,friction:.02,density:.001});Matter.Composite.add(this.engine.world,b);this.bodies.push(b);};for(let i=0;i<9;i++)add(cx+(i%3-1)*52,cy+80+Math.floor(i/3)*-3,13);Matter.Composite.add(this.engine.world,[Matter.Bodies.rectangle(cx,cy+130,330,10,{isStatic:true}),Matter.Bodies.rectangle(cx-165,cy,10,270,{isStatic:true}),Matter.Bodies.rectangle(cx+165,cy,10,270,{isStatic:true})]);}
 private interact(a:Phaser.Math.Vector2,b:Phaser.Math.Vector2){this.strokes++;const dx=b.x-a.x,dy=b.y-a.y;const m=this.level.mechanic;
 if(m==='cut'||m==='slice'||m==='sand'){this.target.setScale(.78,.78);this.target.setRotation(Math.atan2(dy,dx));this.bodies.forEach((body,i)=>Matter.Body.applyForce(body,body.position,{x:(i%2?1:-1)*.0018,y:-.001}));}
 else if(m==='crush'||m==='glass'||m==='pop'){this.target.setScale(.35,.35);this.bodies.forEach((body,i)=>Matter.Body.applyForce(body,body.position,{x:(body.position.x-a.x)*.00012,y:-.002-(i%3)*.0004}));}
 else if(m==='pour'||m==='mix'||m==='merge'||m==='magnet'||m==='sort'||m==='balance'||m==='stack'||m==='stretch'){this.bodies.forEach((body,i)=>Matter.Body.applyForce(body,body.position,{x:(b.x-a.x)*.000018+(i%2?-.0005:.0005),y:-.0012}));this.target.setFillStyle(Phaser.Display.Color.HexStringToColor(this.level.palette[1]).color);}
 this.tweens.add({targets:this.target,scale:1.08,duration:150,yoyo:true,ease:'Sine.easeOut'});if(this.strokes>=2||m==='cut'||m==='slice'||m==='glass'||m==='crush'||m==='pop'){this.done=true;this.time.delayedCall(500,()=>this.game.events.emit('level-complete',{perfect:this.strokes===1}));}}
 private drawBodies(){this.graphics.clear();for(const b of this.bodies){this.graphics.fillStyle(0xe8f1eb,.95);this.graphics.fillCircle(b.position.x,b.position.y,(b.circleRadius||12));this.graphics.fillStyle(0xffffff,.45);this.graphics.fillCircle(b.position.x-4,b.position.y-5,3);}}
}
