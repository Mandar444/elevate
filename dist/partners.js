function safeUrl(value){try{const url=new URL(value,location.origin);return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password?url.href:null;}catch{return null;}}
export async function loadPartners(){
 try{
  const response=await fetch('/content/partners.json');if(!response.ok)return;
  const data=await response.json();
  for(const [key,id] of [['sponsors','sponsor-grid'],['communityPartners','community-grid']]){
   const grid=document.getElementById(id);if(!grid)continue;
   const partners=Array.isArray(data[key])?data[key].filter(p=>typeof p.name==='string'&&p.name.trim()):[];
   if(!partners.length)continue;
   grid.closest('.community-roster')?.removeAttribute('hidden');
   grid.replaceChildren(...partners.map(partner=>{
    const url=safeUrl(partner.url),card=document.createElement(url?'a':'div');card.className='partner-card confirmed-partner';
    if(url){card.href=url;card.target='_blank';card.rel='noopener noreferrer';}
    const role=document.createElement('span');role.className='partner-role';role.textContent=partner.role||'Partner';card.append(role);
    const logo=document.createElement('div');logo.className='partner-logo';const src=safeUrl(partner.logo);
    if(src){const image=document.createElement('img');image.src=src;image.alt=partner.name;image.width=240;image.height=120;image.loading='lazy';image.decoding='async';logo.append(image);}
    card.append(logo);const name=document.createElement('span');name.className='partner-name';name.textContent=partner.name;
    if(url){const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');name.append(arrow);}card.append(name);return card;
   }));
  }
 }catch{/* The static partner cards remain available if the data cannot load. */}
}
