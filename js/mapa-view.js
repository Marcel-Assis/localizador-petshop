"use strict";
(function(root){
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 function viewport(width,height,state={zoom:1,x:0,y:0}){const zoom=clamp(Number.isFinite(state.zoom)?state.zoom:1,1,5),w=width/zoom,h=height/zoom;return {zoom,x:clamp(state.x||0,0,width-w),y:clamp(state.y||0,0,height-h),w,h};}
 function resize(g,point,min=8){const a=g.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),cx=g.x+g.width/2,cy=g.y+g.depth/2;const ax=cx-c*g.width/2+s*g.depth/2,ay=cy-s*g.width/2-c*g.depth/2;const dx=point.x-ax,dy=point.y-ay,w=Math.max(min,c*dx+s*dy),h=Math.max(min,-s*dx+c*dy);const nx=ax+c*w/2-s*h/2,ny=ay+s*w/2+c*h/2;return {...g,x:nx-w/2,y:ny-h/2,width:w,depth:h};}
 function mount(host,svg,width,height,state,frame=null){
 const full={x:0,y:0,w:width,h:height};let base=frame||full;
 const bar=document.createElement("div");bar.className="map-tools";const text=document.createElement("span");text.setAttribute("aria-live","polite");
 function apply(next){Object.assign(state,viewport(base.w,base.h,next));svg.setAttribute("viewBox",[base.x+state.x,base.y+state.y,state.w,state.h].join(" "));text.textContent=Math.round(state.zoom*100)+"%";}
 function button(label,fn,title=label){const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-label",title);b.onclick=fn;bar.append(b);}
 function zoom(factor){const z=clamp(state.zoom*factor,1,5),cx=state.x+state.w/2,cy=state.y+state.h/2;apply({zoom:z,x:cx-base.w/z/2,y:cy-base.h/z/2});}
 button("−",()=>zoom(1/1.25),"Reduzir zoom");bar.append(text);button("+",()=>zoom(1.25),"Aumentar zoom");button("Ajustar",()=>apply({zoom:1,x:0,y:0}));if(frame){button("Planta inteira",()=>{base=full;apply({zoom:1,x:0,y:0});});button("Enquadrar",()=>{base=frame;apply({zoom:1,x:0,y:0});});}
 for(const [label,dx,dy] of [["←",-1,0],["↑",0,-1],["↓",0,1],["→",1,0]])button(label,()=>apply({...state,x:state.x+dx*state.w*.2,y:state.y+dy*state.h*.2}),"Mover visão "+label);
 host.insertBefore(bar,svg);apply(state);
 // Pan by dragging empty canvas. Structure drags keep their independent handlers.
 let drag=null;svg.addEventListener("pointerdown",e=>{if(e.target!==svg||e.button!==0||state.zoom===1)return;const matrix=svg.getScreenCTM()?.inverse();if(!matrix)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:state.x,sy:state.y,a:matrix.a,d:matrix.d};svg.setPointerCapture(e.pointerId);});
 svg.addEventListener("pointermove",e=>{if(drag?.id!==e.pointerId)return;apply({...state,x:drag.sx-(e.clientX-drag.x)*drag.a,y:drag.sy-(e.clientY-drag.y)*drag.d});});
 for(const type of ["pointerup","pointercancel","lostpointercapture"])svg.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null;});
 }
 root.PetMapView={viewport,resize,mount};
})(globalThis);
