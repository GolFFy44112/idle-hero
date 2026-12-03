'use strict';
// DOM + canvas setup
var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
function $(i){return document.getElementById(i)}

function resize(){
  var dpr=Math.min(window.devicePixelRatio||1,2),w=cv.clientWidth||W;
  cv.width=Math.round(w*dpr);cv.height=Math.round(w*dpr*H/W);
  ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
}
window.addEventListener('resize',resize);
