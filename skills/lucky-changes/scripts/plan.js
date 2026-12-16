(function(root,factory) {
  if(typeof module==='object' && module.exports) module.exports=factory();
  else root.ZhouyiPlan=factory();
})(globalThis,function(){
  'use strict';
  // Flat, undistorted plan only. Image coordinates must use equal x/y units.
  function bearing(center,point,top) {
    for (const p of [center,point]) {
      if(!Array.isArray(p) || p.length!==2 || !Number.isFinite(p[0]) || !Number.isFinite(p[1]) ||
         p[0]<0 || p[1]<0) throw Error('中心和物件都须提供平面图上的非负像素坐标 [x,y]。');
    }
    if(!Number.isFinite(top) || top<0 || top>=360)
      throw Error('请确认平面图上方所指方位，正北为 0，顺时针计度，小于 360。');
    const east=point[0]-center[0], north=center[1]-point[1];
    if(!east && !north) throw Error('两点重合，若物件就在中心请手选中心。');
    return (Math.atan2(east,north)*180/Math.PI+top+360)%360;
  }
  function resolve(space) {
    if(!space || typeof space!=='object' || Array.isArray(space) || space.plan===undefined) return space;
    const {plan,...rest}=space;
    if(!plan || typeof plan!=='object' || Array.isArray(plan) ||
       Object.keys(plan).some(k=>!['top','center','point'].includes(k))) throw Error('平面图请使用 top、center 和 point。');
    if(rest.position!==undefined) throw Error('手填位置和标点定位只选一种。');
    return {...rest,position:bearing(plan.center,plan.point,plan.top)};
  }
  return {bearing,resolve};
});
