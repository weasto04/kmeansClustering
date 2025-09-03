// k-NN clustering demo (vanilla JS)
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const numPointsInput = document.getElementById('numPoints');
const numClustersInput = document.getElementById('numClusters');
const regenBtn = document.getElementById('regen');
const classifyBtn = document.getElementById('classify');
const kValInput = document.getElementById('kVal');
const resultSpan = document.getElementById('result');

let points = []; // {x,y,color}
let selected = null; // {x,y,classifiedColor}
let neighbors = [];

function randRange(a,b){return a + Math.random()*(b-a)}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}

function generateRandomPoints(numPoints=200){
  const w = canvas.width, h = canvas.height;
  const pts = [];
  for(let i=0;i<numPoints;i++){
    const x = randRange(4, w-4);
    const y = randRange(4, h-4);
    const color = (Math.random() < 0.5) ? 'red' : 'blue';
    pts.push({x,y,color});
  }
  return pts;
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // draw points
  for(const p of points){
    ctx.beginPath();
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.95;
    ctx.arc(p.x,p.y,4,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // highlight neighbors
  if(neighbors && neighbors.length){
    for(const n of neighbors){
      ctx.beginPath();
      ctx.strokeStyle = 'gold';
      ctx.lineWidth = 2;
      ctx.arc(n.x,n.y,7,0,Math.PI*2);
      ctx.stroke();
    }
  }

  // selected point
  if(selected){
    ctx.beginPath();
    ctx.fillStyle = selected.classifiedColor || 'black';
    ctx.arc(selected.x,selected.y,7,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function placeSelected(x,y){
  selected = {x,y,classifiedColor:null};
  neighbors = [];
  resultSpan.textContent = '';
  draw();
}

canvas.addEventListener('click', (ev)=>{
  const rect = canvas.getBoundingClientRect();
  const x = ev.clientX - rect.left;
  const y = ev.clientY - rect.top;
  placeSelected(x,y);
});

regenBtn.addEventListener('click', ()=>{
  const n = parseInt(numPointsInput.value,10) || 200;
  points = generateRandomPoints(n);
  selected = null;
  neighbors = [];
  resultSpan.textContent = '';
  draw();
});

// no dynamic spread control — clusters use fixedSpread above

classifyBtn.addEventListener('click', ()=>{
  if(!selected){
    resultSpan.textContent = 'Place a point first.';
    return;
  }
  const k = Math.max(1, Math.min(points.length, parseInt(kValInput.value,10)||1));
  // compute distances
  const dists = points.map(p=>({p,dist:distance(p,selected)}));
  dists.sort((a,b)=>a.dist-b.dist);
  const kNearest = dists.slice(0,k).map(d=>d.p);
  neighbors = kNearest;
  // vote
  let red=0, blue=0;
  for(const p of kNearest){ if(p.color==='red') red++; else blue++; }
  const classified = (red>blue) ? 'red' : (blue>red) ? 'blue' : (kNearest[0].color);
  selected.classifiedColor = classified;
  resultSpan.textContent = `Classified: ${classified.toUpperCase()} (r=${red} b=${blue})`;
  draw();
});

// initialize
(function init(){
  points = generateRandomPoints(200);
  draw();
})();
