// A screenshot viewer only. Never requests device access or contacts a service.
const controls=document.querySelector<HTMLElement>('[data-ya-switch]');
const choices=[...document.querySelectorAll<HTMLButtonElement>('[data-ya-select]')];
const views=[...document.querySelectorAll<HTMLElement>('[data-ya-view]')];
if(controls&&choices.length&&views.length){
  controls.hidden=false;
  const selectView=(selected:string)=>{
    views.forEach(view=>view.hidden=view.dataset.yaView!==selected);
    choices.forEach(choice=>choice.setAttribute('aria-pressed',String(choice.dataset.yaSelect===selected)));
  };
  // A portrait screenshot keeps the real UI readable on a phone. A visitor's
  // later choice is never overwritten by resizing the window.
  selectView(matchMedia('(max-width:760px)').matches?'portrait':'landscape');
  choices.forEach(button=>button.addEventListener('click',()=>selectView(button.dataset.yaSelect!)));
}
