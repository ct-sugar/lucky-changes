'use strict';
(() => {
  const $ = id=>document.getElementById(id);
  const {objects,features,directions} = window.ZhouyiSpace;
  const mount=$('photoMount');
  const css=document.createElement('style');
  css.textContent=`
    #photoMount{border-top:1px solid var(--line);margin-top:18px;padding-top:12px}
    #photoMount .toggle{cursor:pointer;line-height:1.6;min-height:35px}
    #photoMount label:not(.toggle),#photoMount legend{margin-top:10px}
    #photoMount .hint{margin-top:4px}
    #photoMount input[type=number]{margin-top:6px}
    #photoMount .pick{position:relative;text-align:center;background:var(--mist);color:var(--pine);padding:6px 10px;border-radius:5px;margin-top:0;font-weight:400}
    #photoMount .pick:focus-within{outline:3px solid #328989;outline-offset:3px}
    #photoMount input[type=file]{position:absolute;inset:0;height:100%;opacity:0;cursor:pointer}
    #photoMount button{font-size:14px;padding:4px 0;text-decoration:underline;text-underline-offset:3px}
    #photoMount .actions{display:flex;gap:16px;flex-wrap:wrap;margin-top:3px}
    #photoMount .checks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:2px 6px}
    #photoMount .checks label{font-weight:400;font-size:14px}
    #photoMount .checks label[hidden]{display:none}
    #photoMount .checks input{margin:0;flex:none}
    #photoCanvas{position:relative;margin-top:10px;overflow:hidden;border-radius:5px;width:fit-content;max-width:100%;margin-inline:auto}
    #photoPreview{display:block;max-width:100%;height:auto;max-height:58vh;cursor:crosshair}
    #photoCanvas span{pointer-events:none;position:absolute;transform:translate(-50%,-50%);background:var(--seal);color:#fff;
      border:2px solid #fff;border-radius:50%;width:24px;text-align:center;font:bold 12px/20px var(--sans);box-shadow:0 0 0 1px #0006}
    #photoCanvas #photoCenter{background:var(--pine)}
    #photoBearing{font-size:14px;color:var(--pine);font-weight:600;margin-top:6px}
    #photoStatus{font-size:14px;color:var(--seal)}
    #photoMount fieldset{margin:10px 0 0}
  `;
  document.head.append(css);

  // Only fixed labels bundled with the program are used to construct the form.
  const options=labels=>Object.entries(labels).map(([id,title])=>`<option value="${id}">${title}</option>`).join('');
  const compass=(id,label,center)=>`
    <label for="${id}">${label}</label>
    <select id="${id}">
      <option value="">不确定，暂不取向</option>
      ${options(Object.fromEntries(Object.entries(directions).filter(([key])=>center||key!=='center')))}
      <option value="angle">输入度数</option>
    </select>
    <div id="${id}Field" hidden><input type="number" min="0" step="any" id="${id}Angle" aria-label="${label}度数" placeholder="北 0°，东 90°，顺时针"></div>`;
  mount.innerHTML=`
    <label class="toggle"><input type="checkbox" id="spaceEnabled" aria-controls="photoFields">图片风水与方位参读</label>
    <div id="photoFields" hidden>
      <p class="hint">方位由你填写。离线网页由你确认物件与环境，也可跳过图片。使用支持看图的 Skill 时，可直接发照片说明方位。</p>
      <label for="photoFile">现场照片或平面图 <small>选填 · 仅本地预览</small></label>
      <label class="pick">选择本机图片<input type="file" id="photoFile" accept="image/jpeg,image/png,image/webp"></label>
      <p id="photoStatus" role="status" hidden></p>
      <div id="photoLoaded" hidden>
        <label class="toggle"><input type="checkbox" id="photoPlan">这是正投影平面图，按图测方位</label>
        <div id="planSettings" hidden>
          <label for="photoTop">图的正上方指向多少度？</label>
          <input type="number" min="0" step="any" id="photoTop" placeholder="上北填 0，上东填 90">
          <p class="hint">只用比例一致、已知方向的平面图。请先点住宅或房间中心「中」，再点物件「物」。</p>
        </div>
        <p id="photoHint" class="hint">点击图中物件标记位置，方便对照。实际方位请在下方填写。</p>
        <div id="photoCanvas">
          <img id="photoPreview" alt="仅在本机显示的空间图片" draggable="false">
          <span id="photoCenter" hidden>中</span><span id="photoPoint" hidden>物</span>
        </div>
        <p id="photoBearing" role="status"></p>
        <div class="actions"><button id="photoUndo" type="button">清除标记</button><button id="photoRemove" type="button">移除图片</button></div>
      </div>
      <label for="spaceObject">这次看哪件物品？</label>
      <select id="spaceObject"><option value="">请选择物件</option>${options(objects)}</select>
      <div id="manualPosition">
        ${compass('spacePosition','物件所在方位',true)}
        <p class="hint">从住宅或房间中心看向物件，始终使用同一参照范围。</p>
      </div>
      ${compass('spaceFacing','物件正面朝向',false)}
      <p class="hint">门向从室内向外看。绿植等没有明确正面的物件可留空。度数从正北起顺时针计。</p>
      <fieldset><legend>可见或已核实的情况 <small>选填</small></legend>
      <div class="checks">${Object.entries(features).map(([id,title])=>
        `<label class="toggle"><input type="checkbox" id="feature-${id}">${title}</label>`).join('')}</div></fieldset>
    </div>`;

  let imageUrl=null,center=null,point=null;
  const preview=$('photoPreview');
  const changed=()=>mount.dispatchEvent(new Event('input',{bubbles:true}));
  const plan=()=>$('photoPlan').checked;
  const checkbox=id=>$('feature-'+id);
  const controls=['spacePosition','spaceFacing'];
  function angle(input,what){
    const value=input.valueAsNumber;
    if (!Number.isFinite(value)||value<0||value>=360) throw Error(what+'请输入 0 到 360 之间的度数，含 0，不含 360。');
    return value;
  }
  function bearing(){
    if (!center||!point) throw Error('先点击平面图中心，再点击物件。');
    const pixels=([x,y])=>[x*preview.naturalWidth,y*preview.naturalHeight];
    return window.ZhouyiPlan.bearing(pixels(center),pixels(point),angle($('photoTop'),'图上方所指方向'));
  }
  function annotate(){
    for (const [id,pos] of [['photoCenter',center],['photoPoint',point]]) {
      const pin=$(id);
      pin.hidden=!pos;
      pin.style.left=pos?pos[0]*100+'%':'';
      pin.style.top=pos?pos[1]*100+'%':'';
    }
    $('photoUndo').disabled=!center&&!point;
    let note='';
    if (plan()){
      if (!center) note='第一步，点中心。';
      else if (!point) note='第二步，点物件。';
      else {
        try { note='物件方位约 '+(Math.round(bearing()*10)%3600/10)+'°。再次点击可调整物件位置。'; }
        catch (e) {note=e.message;}
      }
    }
    $('photoBearing').textContent=note;
    $('photoBearing').hidden=!note;
  }
  function clearMarkers(){
    center=point=null;
    annotate();
  }
  function sync(){
    $('photoFields').hidden=!$('spaceEnabled').checked;
    $('manualPosition').hidden=plan();
    $('planSettings').hidden=!plan();
    $('photoHint').hidden=plan();
    for(const id of controls) $(id+'Field').hidden=$(id).value!=='angle';
    for(const id of ['healthy','wilted']){
      const plant=$('spaceObject').value==='plant';
      checkbox(id).parentElement.hidden=!plant;
      if(!plant)checkbox(id).checked=false;
    }
  }
  function status(message=''){
    $('photoStatus').textContent=message;
    $('photoStatus').hidden=!message;
  }
  function clearPicture(){
    preview.onload=preview.onerror=null;
    preview.removeAttribute('src');
    if(imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl=null;
    $('photoFile').value='';
    $('photoLoaded').hidden=true;
    $('photoPlan').checked=false;
    $('photoTop').value='';
    clearMarkers();
    status();
    sync();
  }
  function reset(){
    $('spaceEnabled').checked=false;
    $('spaceObject').value='';
    for(const id of controls) $(id).value=$(id+'Angle').value='';
    for(const id of Object.keys(features)) checkbox(id).checked=false;
    clearPicture();
  }
  $('photoFile').onchange=e=>{
    const file=e.target.files[0];
    // Retain only a temporary object URL. Do not put local paths or filenames in the analysis.
    clearPicture();
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024){
      status('请选择 20 MB 以内的 JPEG、PNG 或 WebP 图片。');
      return;
    }
    const url=imageUrl=URL.createObjectURL(file);
    status('正在本地读取图片…');
    preview.onload=()=>{
      if(imageUrl!==url)return;
      status();
      $('photoLoaded').hidden=false;
    };
    preview.onerror=()=>{
      if(imageUrl!==url)return;
      clearPicture();
      status('图片读取失败，可重新选图或手工输入。');
    };
    preview.src=url;
  };
  preview.onclick=e=>{
    const rect=preview.getBoundingClientRect();
    const xy=[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];
    if (plan()&&!center) center=xy;
    else point=xy;
    annotate();
    changed();
  };
  $('photoRemove').onclick=()=>{clearPicture();changed();};
  $('photoUndo').onclick=()=>{clearMarkers();changed();};
  $('photoTop').oninput=annotate;
  $('photoPlan').onchange=()=>{
    $('spacePosition').value=$('spacePositionAngle').value='';
    clearMarkers();
    sync();
  };
  $('spaceEnabled').onchange=()=>$('spaceEnabled').checked?sync():reset();
  for (const id of ['spaceObject',...controls]) $(id).onchange=sync;
  for(const pair of [['clear','blocked'],['bright','dim'],['healthy','wilted']])
    for(const id of pair) checkbox(id).onchange=()=>{
      if(checkbox(id).checked)checkbox(pair.find(x=>x!==id)).checked=false;
    };
  function read(){
    if(!$('spaceEnabled').checked)return undefined;
    const object=$('spaceObject').value;
    if(!object) throw Error('请先选择照片或现场中的物件。');
    const data={object};
    for (const [key,id] of [['position','spacePosition'],['facing','spaceFacing']]){
      const value=$(id).value;
      if(key==='position'&&plan()) data.position=bearing();
      else if(value) data[key]=value==='angle'?angle($(id+'Angle'),key==='position'?'所在方位':'正面朝向'):value;
    }
    const selected=Object.keys(features).filter(id=>checkbox(id).checked);
    if(selected.length)data.features=selected;
    return data;
  }
  reset();
  window.ZhouyiPhoto={read,reset};
})();
