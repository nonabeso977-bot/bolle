import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
const host=document.querySelector("#viewport"), scene=new THREE.Scene();
scene.background=new THREE.Color("#191d27");
const camera=new THREE.PerspectiveCamera(45,1,.1,100);camera.position.set(5,4,7);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;host.appendChild(renderer.domElement);
const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.target.set(0,.8,0);orbit.maxPolarAngle=Math.PI*.49;
scene.add(new THREE.HemisphereLight(0xbac7ff,0x292332,2));
const light=new THREE.DirectionalLight(0xffffff,2.5);light.position.set(4,8,5);light.castShadow=true;scene.add(light);
const grid=new THREE.GridHelper(20,20,0x5a547d,0x343847);scene.add(grid);
const items=[];let selected=null,next=1;
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
function toast(message){const el=document.querySelector("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),1700)}
function geometry(type){if(type==="sphere")return new THREE.SphereGeometry(.75,32,24);if(type==="cylinder")return new THREE.CylinderGeometry(.6,.6,1.3,32);if(type==="cone")return new THREE.ConeGeometry(.75,1.5,32);return new THREE.BoxGeometry(1.25,1.25,1.25)}
function counts(){const s=items.length+" object"+(items.length===1?"":"s");document.querySelector("#count").textContent=s}
function panel(){const empty=document.querySelector("#empty"),controls=document.querySelector("#controls");empty.hidden=!!selected;controls.hidden=!selected;if(!selected)return;document.querySelector("#name").value=selected.name;document.querySelector("#color").value="#"+selected.material.color.getHexString();["x","y","z"].forEach(a=>document.querySelector("#"+a).value=selected.position[a].toFixed(2))}
function select(obj){if(selected)selected.material.emissive.setHex(0);selected=obj;if(selected)selected.material.emissive.setHex(0x292044);panel()}
function add(type,data={}){const mat=new THREE.MeshStandardMaterial({color:data.color||"#927dff",roughness:.58});const mesh=new THREE.Mesh(geometry(type),mat);mesh.name=data.name||type+" "+next++;mesh.position.set(data.x??0,data.y??.75,data.z??0);mesh.castShadow=true;mesh.userData.shape=type;scene.add(mesh);items.push(mesh);select(mesh);counts()}
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
new ResizeObserver(resize).observe(host);resize();
function loop(){requestAnimationFrame(loop);orbit.update();renderer.render(scene,camera)}loop();document.querySelector("#loading").remove();
document.querySelectorAll("[data-shape]").forEach(b=>b.addEventListener("click",()=>add(b.dataset.shape)));
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab,.pane").forEach(e=>e.classList.remove("active"));b.classList.add("active");document.querySelector("#"+b.dataset.tab).classList.add("active")}));
renderer.domElement.addEventListener("pointerdown",e=>{const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(items)[0];select(hit?hit.object:null);if(hit)document.querySelector('[data-tab="object"]').click()});
document.querySelector("#name").addEventListener("input",e=>{if(selected)selected.name=e.target.value});
document.querySelector("#color").addEventListener("input",e=>{if(selected)selected.material.color.set(e.target.value)});
["x","y","z"].forEach(a=>document.querySelector("#"+a).addEventListener("change",e=>{if(selected)selected.position[a]=Number(e.target.value)||0}));
document.querySelector("#delete").addEventListener("click",()=>{if(!selected)return;scene.remove(selected);items.splice(items.indexOf(selected),1);selected.geometry.dispose();selected.material.dispose();select(null);counts();toast("Object deleted")});
document.querySelector("#clear").addEventListener("click",()=>{[...items].forEach(o=>{scene.remove(o);o.geometry.dispose();o.material.dispose()});items.length=0;select(null);counts();toast("Scene cleared")});
function download(data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="potato-3d-project.json";a.click();URL.revokeObjectURL(url)}
document.querySelector("#save").addEventListener("click",()=>{download({format:"potato3d",version:1,objects:items.map(o=>({shape:o.userData.shape,name:o.name,color:"#"+o.material.color.getHexString(),x:o.position.x,y:o.position.y,z:o.position.z}))});toast("Project saved")});
document.querySelector("#open").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(data.format!=="potato3d"||!Array.isArray(data.objects))throw Error();document.querySelector("#clear").click();data.objects.forEach(o=>add(["box","sphere","cylinder","cone"].includes(o.shape)?o.shape:"box",o));select(null);toast("Project opened")}catch{toast("Could not open project")}e.target.value=""});
add("box",{name:"Welcome Cube"});
select(null);counts();