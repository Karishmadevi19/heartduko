
// Navigation
function selectCategory(cat){ localStorage.setItem('hd_category', cat); window.location.assign('difficulty.html'); }
function selectDifficulty(diff){ localStorage.setItem('hd_difficulty', diff); window.location.assign('game.html'); }

let gridSize=4, boxR=2, boxC=2, solution=[], puzzle=[], hearts=[], maxCount={}, currentCount={}, selectedHeart=null, eraserMode=false;

document.addEventListener('DOMContentLoaded', ()=>{
  const page = location.pathname.split('/').pop();
  if(page==='difficulty.html'){
    const cat = localStorage.getItem('hd_category') || 'Beginner';
    document.getElementById('selCategory').textContent = cat;
  } else if(page==='game.html'){
    const cat = localStorage.getItem('hd_category') || 'Beginner';
    const diff = localStorage.getItem('hd_difficulty') || 'Easy';
    setupGame(cat,diff);
  }
});

function setupGame(category,difficulty){
  if(category==='Beginner'){gridSize=4; boxR=2; boxC=2;}
  else if(category==='Intermediate'){gridSize=6; boxR=2; boxC=3;}
  else {gridSize=9; boxR=3; boxC=3;}
  const palette=['❤️','💚','💙','💛','🧡','💜','🖤','🤍','🤎'];
  hearts=palette.slice(0,gridSize);
  maxCount={}; currentCount={}; for(let i=1;i<=gridSize;i++){ maxCount[i]=gridSize; currentCount[i]=0; }
  let cluesRatio=0.7; if(difficulty==='Medium') cluesRatio=0.6; else if(difficulty==='Hard') cluesRatio=0.5;
  const hideCount=Math.round(gridSize*gridSize*(1-cluesRatio));
  document.getElementById('gameTitle').textContent=`${category} — ${difficulty}`;
  solution=generateSolvedGrid(gridSize,boxR,boxC);
  puzzle=solution.map(r=>r.slice());
  removeRandomCells(puzzle,hideCount);
  selectedHeart=null; eraserMode=false;
  renderBoard(); renderHeartPanel();
}

function generateSolvedGrid(n,br,bc){
  const grid=Array.from({length:n},()=>Array(n).fill(0));
  const nums=Array.from({length:n},(_,i)=>i+1);
  function isSafe(g,r,c,v){
    for(let i=0;i<n;i++){ if(g[r][i]===v || g[i][c]===v) return false; }
    const sr=r-(r%br), sc=c-(c%bc);
    for(let i=0;i<br;i++) for(let j=0;j<bc;j++) if(g[sr+i][sc+j]===v) return false;
    return true;
  }
  function fill(idx=0){
    if(idx===n*n) return true;
    const r=Math.floor(idx/n), c=idx%n;
    const order=nums.slice(); for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [order[i],order[j]]=[order[j],order[i]];}
    for(const v of order){ if(isSafe(grid,r,c,v)){grid[r][c]=v;if(fill(idx+1)) return true; grid[r][c]=0; } }
    return false;
  }
  fill(0); return grid;
}

function removeRandomCells(grid,k){
  const n=grid.length; let removed=0;
  while(removed<k){
    const r=Math.floor(Math.random()*n), c=Math.floor(Math.random()*n);
    if(grid[r][c]!==0){grid[r][c]=0; removed++;}
  }
}

function renderBoard(){
  const container=document.getElementById('sudoku'); container.innerHTML='';
  container.style.gridTemplateColumns=`repeat(${gridSize}, 60px)`;
  container.style.gridTemplateRows=`repeat(${gridSize}, 60px)`;
  for(let k in currentCount) currentCount[k]=0;
  for(let r=0;r<gridSize;r++){
    for(let c=0;c<gridSize;c++){
      const cell=document.createElement('div'); cell.className='cell';
      const top=(r%boxR===0)?'3px solid var(--accent)':'1px solid #333';
      const left=(c%boxC===0)?'3px solid var(--accent)':'1px solid #333';
      const bottom=((r+1)%boxR===0)?'3px solid var(--accent)':'1px solid #333';
      const right=((c+1)%boxC===0)?'3px solid var(--accent)':'1px solid #333';
      cell.style.borderTop=top; cell.style.borderLeft=left; cell.style.borderBottom=bottom; cell.style.borderRight=right;
      if(puzzle[r][c]!==0){ const val=puzzle[r][c]; cell.textContent=hearts[val-1]; cell.classList.add('locked'); cell.dataset.value=val; currentCount[val]++; }
      else { cell.dataset.value=''; cell.addEventListener('click',()=>onCellClick(cell,r,c)); }
      container.appendChild(cell);
    }
  }
}

function renderHeartPanel(){
  const panel=document.getElementById('heartPanel'); panel.innerHTML='';
  hearts.forEach((h,idx)=>{
    const num=idx+1; const span=document.createElement('span');
    span.className='heart-option'; span.textContent=h; span.dataset.num=num;
    if(currentCount[num]>=maxCount[num]) span.classList.add('disabled');
    span.addEventListener('click',()=>{
      if(currentCount[num]>=maxCount[num]) return;
      document.querySelectorAll('.heart-option').forEach(s=>s.classList.remove('selected'));
      span.classList.add('selected'); selectedHeart=num; eraserMode=false; document.getElementById('message').textContent='';
    });
    panel.appendChild(span);
  });
}

function onCellClick(cell,r,c){
  const prevVal=cell.dataset.value?parseInt(cell.dataset.value):0;
  if(eraserMode){
    if(prevVal){ currentCount[prevVal]--; cell.textContent=''; cell.dataset.value=''; updateHeartPanel(); }
    return;
  }
  if(!selectedHeart || currentCount[selectedHeart]>=maxCount[selectedHeart]) return;
  if(prevVal) currentCount[prevVal]--;
  cell.textContent=hearts[selectedHeart-1]; cell.dataset.value=selectedHeart;
  currentCount[selectedHeart]++; updateHeartPanel();
}

function toggleEraser(){ eraserMode=!eraserMode; selectedHeart=null; document.getElementById('message').textContent=eraserMode?'Eraser ON':''; document.querySelectorAll('.heart-option').forEach(s=>s.classList.remove('selected')); }

function updateHeartPanel(){ document.querySelectorAll('.heart-option').forEach(span=>{ const num=parseInt(span.dataset.num); if(currentCount[num]>=maxCount[num]) span.classList.add('disabled'); else span.classList.remove('disabled'); }); }

function checkMistakes(){
  const cells=document.querySelectorAll('#sudoku .cell');
  for(let i=0;i<cells.length;i++){
    const cell=cells[i]; const r=Math.floor(i/gridSize), c=i%gridSize; const val=cell.dataset.value?parseInt(cell.dataset.value):0;
    if(val!==0 && val!==solution[r][c]){ cell.style.background='#8B0000'; } else { const parity=(Math.floor(r/boxR)+Math.floor(c/boxC))%2; cell.style.background=parity===0?'var(--cell1)':'var(--cell2)'; }
  }
}

function revealSolution(){
  const solArea=document.getElementById('solutionArea'); solArea.innerHTML='';
  const grid=document.createElement('div'); grid.style.display='grid'; grid.style.gridTemplateColumns=`repeat(${gridSize},36px)`; grid.style.gap='4px';
  for(let r=0;r<gridSize;r++) for(let c=0;c<gridSize;c++){ const d=document.createElement('div'); d.className='cell'; d.style.width='36px'; d.style.height='36px'; d.style.fontSize='18px'; d.textContent=hearts[solution[r][c]-1]; grid.appendChild(d); }
  solArea.appendChild(grid);
}

function submitGame(){
  let correct=true;
  const cells=document.querySelectorAll('#sudoku .cell');
  for(let i=0;i<cells.length;i++){
    const cell=cells[i]; const r=Math.floor(i/gridSize), c=i%gridSize;
    const val=cell.dataset.value?parseInt(cell.dataset.value):0;
    if(val!==solution[r][c]){ correct=false; break; }
  }
  const msg=document.getElementById('message');
  if(correct){ msg.textContent='🎉 Correct! You solved Heartdoku!'; msg.style.color='lightgreen'; }
  else{ msg.textContent='❌ Some hearts are misplaced. Keep trying!'; msg.style.color='red'; }
}
