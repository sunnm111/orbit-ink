// Reuse identical artwork in the stage and the other camera rigs.
export const dye=n=>n===3?'#51edff':'#ffc853';
const ink='#100d1b';
export function seal(c,n){
 const tri=n===3;
 function shape(r,col){
  c.beginPath();
  if(!tri)c.arc(0,0,r,0,Math.PI*2);
  else {
   const w=r*1.29;
   c.moveTo(-w*.59,-r);c.lineTo(w*.59,-r);c.lineTo(w,0);c.lineTo(w*.59,r);c.lineTo(-w*.59,r);c.lineTo(-w,0);c.closePath()
  }
  c.fillStyle=col;c.fill()
 }
 c.save(); c.lineJoin=c.lineCap='round';
 shape(18.2,ink);
 shape(14.7,tri?'#baffff':'#fff2b4');
 shape(13.25,dye(n));
 // geometric multiplication sign and a drawn heavy, open numeral
 c.beginPath();c.moveTo(-9,-2.8);c.lineTo(-3,3.2);c.moveTo(-9,3.2);c.lineTo(-3,-2.8);
 c.strokeStyle=ink;c.lineWidth=2.45;c.stroke();
 c.beginPath();
 if(tri){
  c.moveTo(.4,-6.6);c.bezierCurveTo(9,-10.5,13,-1.9,4.3,-.65);
  c.bezierCurveTo(13,-1,10,10.6,.1,6.25);
 }else{
  c.moveTo(.2,-4.1);c.bezierCurveTo(1.35,-8.3,9,-8.9,9,-3.2);
  c.bezierCurveTo(9,-.1,4,2.1,.25,6.8);c.lineTo(9.55,6.8)
 }
 c.lineWidth=3.05;c.stroke();c.restore()
}
export function sign(c,n,p,o){
 c.save();c.strokeStyle=ink;c.lineWidth=n===3?6:5;
 c.beginPath();c.moveTo(...p);c.lineTo(...o);c.stroke();
 c.lineWidth=n===3?2.9:2;c.strokeStyle=dye(n);c.stroke();c.translate(...o);seal(c,n);c.restore()
}
