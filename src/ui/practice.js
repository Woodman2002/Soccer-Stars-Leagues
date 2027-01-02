// ui/practice.js
const modUiPractice=(()=>{
const {draw}=modUiPitch;
const {esc,$,modal,toast}=modUiShared;
const {validScene,readScene}=modCorePractice;
const {active}=modCoreMatch;
const {read,put}=modWorldStorage;
const key='practice/boards';
async function sceneEditor(m,onApply){
 const scenes=(await read(key))||[];
 let scene=readScene(m),slot=10;
 modal('Oefenveld indelen','<p>Tik een schijfje of de bal aan. Tik daarna op een vrije plek op het veld.</p><canvas id="editorboard" aria-label="Bewerkbaar oefenveld"></canvas><p role="status" id="editstatus"></p><label>Verplaatsen<select id="piece"></select></label><label>Aan zet<select id="editturn">'+m.teams.map((t,s)=>'<option value="'+s+'">'+esc(t.name)+'</option>').join('')+'</select></label><div class="actions"><button id="usescene" class="primary">Situatie spelen</button></div><details><summary>Eigen oefensituaties</summary><label>Naam<input id="scenename" maxlength="40"></label><button id="keepscene">Als nieuw bewaren</button><label>Bewaarde situaties<select id="sceneindex"></select></label><button id="loadscene">In editor openen</button></details>');
 const canvas=$('#editorboard'),piece=$('#piece'),status=$('#editstatus'),turn=$('#editturn'),list=$('#sceneindex');
 const label=i=>i===10?'Bal':m.teams[m.board[i].side].name+' · '+active(m,i).name;
 piece.innerHTML=m.board.map((_,i)=>'<option value="'+i+'">'+esc(label(i))+'</option>').join('');
 const updateList=()=>{list.innerHTML=scenes.map((x,i)=>'<option value="'+i+'">'+esc(x.name)+'</option>').join('');$('#loadscene').disabled=scenes.length===0};
 let project;
 function paint(){
  const board=m.board.map((b,i)=>({...b,x:scene.positions[i][0],y:scene.positions[i][1]}));
  project=draw(canvas,{...m,board,turn:scene.turn},{selected:slot});
  piece.value=slot;turn.value=scene.turn;status.textContent=label(slot)+' geselecteerd';
 }
 function point(e){
  if(!project)return;
  const {x,y}=project(e),hit=scene.positions.findIndex(([a,b],i)=>Math.hypot(a-x,b-y)<(i===10?17:24));
  if(hit>=0){slot=hit;paint();return}
  const next=structuredClone(scene);next.positions[slot]=[Math.round(x),Math.round(y)];
  // A saved layout may have several pieces in the old square corners.
  // Check only the moved piece against the bend until all are back inside.
  if(!validScene(next,false)||!modCorePhysics.fitsCorner(...next.positions[slot],slot===10?modCorePhysics.BALL:modCorePhysics.R)){status.textContent='Kies een vrije plek binnen de boarding.';return}
  scene=next;paint();
 }
 canvas.onpointerdown=point;piece.onchange=()=>{slot=+piece.value;paint()};turn.onchange=()=>{scene.turn=+turn.value;paint()};
 $('#usescene').onclick=()=>{if(!validScene(scene)){status.textContent='Leg alle schijfjes op een vrije plek binnen de boarding.';return}onApply(scene);$('#sheet').close()};
 $('#keepscene').onclick=async e=>{
  const name=$('#scenename').value.trim();if(!name){status.textContent='Geef je situatie een naam.';return}
  if(!validScene(scene)){status.textContent='Kies eerst een geldige veldindeling.';return}
  const button=e.currentTarget;button.disabled=true;
  const item={name,scene:structuredClone(scene)};
  try{await put(key,[...scenes,item]);scenes.push(item);updateList();list.value=scenes.length-1;status.textContent='Bewaard · '+name}
  catch{toast('Bewaren van de oefensituatie is mislukt')}finally{button.disabled=false}
 };
 $('#loadscene').onclick=()=>{
  const saved=scenes[+list.value];
  if(!saved||!validScene(saved.scene,false))return;
  scene=structuredClone(saved.scene);paint();
  if(!validScene(scene))status.textContent='Verplaats eerst de bal of schijfjes die buiten de afgeronde hoeken liggen.';
 };
 updateList();paint();
 const resize=new ResizeObserver(()=>{if(canvas.isConnected)paint()});resize.observe(canvas);
 $('#sheet').addEventListener('close',()=>resize.disconnect(),{once:true});
}

// include practice/schotproef.js
return {sceneEditor,comparisonPitch49,comparisonShot49,example49,compareShots49};
})();
