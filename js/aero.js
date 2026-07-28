const box=document.getElementById('bub');
for(let i=0;i<26;i++){
  const b=document.createElement('div');
  b.className='bub';
  const s=10+Math.random()*70;
  b.style.width=b.style.height=s+'px';
  b.style.left=(Math.random()*100)+'%';
  b.style.animationDuration=(11+Math.random()*20)+'s';
  b.style.animationDelay=(-Math.random()*25)+'s';
  box.appendChild(b);
}
