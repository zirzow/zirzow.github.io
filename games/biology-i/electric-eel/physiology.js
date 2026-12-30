'use strict';
// Research-informed conductance model; HH-type rates are illustrative, not fitted eel kinetics.
window.ZLEelPhysiology=(()=>{
const F=96485.33212,R=8.314462618,dt=.025,duration=24;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const nernst=(outside,inside,temp)=>1000*R*(temp+273.15)/F*Math.log(outside/inside);
const trap=(x,y)=>Math.abs(x/y)<1e-6?y:x/(-Math.expm1(-x/y));
function rates(v,q){return [q*.1*trap(v+40,10),q*4*Math.exp(-(v+65)/18),q*.07*Math.exp(-(v+65)/20),q/(1+Math.exp(-(v+35)/10)),q*.01*trap(v+55,10),q*.125*Math.exp(-(v+65)/80)]}
function gate(x,a,b){const sum=a+b,inf=a/sum;return inf+(x-inf)*Math.exp(-dt*sum)}
function solve({channels=5,gradient=100,na=145,k=5,temp=24,stim=3,series=3000,parallel=100,load=1000}={}){
const frac=clamp(gradient/100,.04,1),naI=15+12*(1-frac),naO=na*(.6+.4*frac),kI=140-25*(1-frac),kO=k+7*(1-frac);
const ena=nernst(naO,naI,temp),ek=nernst(kO,kI,temp),el=-54.4,q=3**((temp-24)/10),gnaMax=70*channels/5,gkMax=36,gl=.3,cap=1;
const front=(ek*.98+ena*.02),start=-65;
let v=start;const rr=rates(v,q);let m=rr[0]/(rr[0]+rr[1]),h=rr[2]/(rr[2]+rr[3]),n=rr[4]/(rr[4]+rr[5]);
let rest=v,peak=v,peakT=0,min=v,charge=0,peakNa=0,peakK=0,baselineNa=0,rows=[];
for(let i=-1600;i<=Math.round(duration/dt);i++){
const t=i*dt;if(i===0){rest=v;peak=v;min=v}
const r=rates(v,q);m=gate(m,r[0],r[1]);h=gate(h,r[2],r[3]);n=gate(n,r[4],r[5]);
// Nicotinic acetylcholine receptor: mixed-cation current, reversal near 0 mV.
const ach=t>=1&&t<2.1?stim*(1-Math.exp(-(t-1)/.12)):t>=2.1?stim*Math.exp(-(t-2.1)/.4):0;
const gNa=gnaMax*m**3*h,gK=gkMax*n**4,total=gNa+gK+gl+ach;
const iNa=gNa*(v-ena),iK=gK*(v-ek),iL=gl*(v-el),iAch=ach*v;
if(i===0)baselineNa=Math.max(0,-iNa);if(i>=0){if(v>peak){peak=v;peakT=t}min=Math.min(min,v);peakNa=Math.max(peakNa,-iNa);peakK=Math.max(peakK,iK);charge+=Math.max(0,-iNa-baselineNa)*dt;if(i%4===0)rows.push({t,v,m,h,n,iNa,iK,iAch,iL,gNa,gK,ach,front,cell:v-front});}
const vinf=(gNa*ena+gK*ek+gl*el)/total;v=vinf+(v-vinf)*Math.exp(-total*dt/cap);
}
const delta=Math.max(0,peak-rest),openV=delta*series/1000,rInternal=series*10/parallel,loadedV=openV*load/(load+rInternal),loadMa=1000*loadedV/load,atpPmol=charge*1000/(3*F),fired=peak>0&&delta>45;
const threshold=rows.find(a=>a.t>=1&&a.v>=-55)?.t??1.5;const localPeak=rows.find((a,i)=>a.t>threshold&&a.v>0&&i>0&&i<rows.length-1&&a.v>=rows[i-1].v&&a.v>rows[i+1].v);const phasePeak=localPeak?.t??peakT,rec=rows.find(a=>a.t>phasePeak+.1&&a.v<rest+5)?.t??duration*.75;
const phases=[0,clamp(threshold/duration,.045,.8),clamp((threshold+Math.max(threshold,phasePeak))/2/duration,.05,.85),clamp((phasePeak+Math.max(phasePeak,rec))/2/duration,.08,.9),clamp((rec+duration)/2/duration,.15,.98)];
return {rows,rest,peak,min,peakT,phasePeak,ena,ek,front,delta,openV,loadedV,loadMa,atpPmol,peakNa,peakK,charge,fired,threshold,rec,phases,duration,params:{channels,gradient,na,k,temp,stim,series,parallel,load,naI,naO,kI,kO,gnaMax,gkMax,rInternal}};
}
return {solve,nernst,duration};
})();