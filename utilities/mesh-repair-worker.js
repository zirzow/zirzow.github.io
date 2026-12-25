import {runRepairJob} from './mesh-repair.js?v=1';
self.onmessage=event=>{
 try{const result=runRepairJob(event.data),transfer=[];
  for(const key of ['positions','indices','colors'])if(result[key])transfer.push(result[key].buffer);
  transfer.push(result.report.boundaryLines.buffer);for(const loop of result.report.loops)transfer.push(loop.lines.buffer);
  self.postMessage({ok:true,result},transfer);
 }catch(error){self.postMessage({ok:false,error:error?.message||'Mesh repair failed.'});}
};