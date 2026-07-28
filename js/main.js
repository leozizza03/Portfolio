// reveal on scroll
const io=new IntersectionObserver((es)=>{
  es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})
},{threshold:.2});
document.querySelectorAll('.rv').forEach((el,i)=>{el.style.transitionDelay=(i%5*90)+'ms';io.observe(el)});

// nav active state
const links=document.querySelectorAll('nav a');
const secs=[...document.querySelectorAll('section')];
addEventListener('scroll',()=>{
  const y=scrollY+innerHeight/2;
  const cur=secs.filter(s=>s.offsetTop<=y).pop();
  links.forEach(a=>a.classList.toggle('on',cur&&a.getAttribute('href')==='#'+cur.id));
},{passive:true});

// form
document.getElementById('f').addEventListener('submit',e=>{
  e.preventDefault();
  document.getElementById('sent').textContent='Messaggio inviato — grazie.';
  e.target.reset();
});
