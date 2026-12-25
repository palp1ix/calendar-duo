import {useEffect,useState} from 'react';
import {request} from '../lib/api';
import Modal from './Modal';

const decor={tree:'Ёлка',lights:'Гирлянда',gifts:'Подарки'};
type Kind='letter'|'capsule';
export type Season={
 items:Record<keyof typeof decor,boolean>;
 jokes:Record<string,string>|null;
 mail:{kind:Kind;mine:boolean;body:string|null}[];
 letter:boolean;capsule:boolean;
};
export function useWinter(active:boolean){
 const [season,set]=useState<Season>();
 useEffect(()=>{
  if(!active){set(undefined);return}
  let live=true;
  const poll=()=>{void winter().then(value=>{if(live&&value?.items)set(value)}).catch(()=>{})};
  poll();
  const timer=setInterval(poll,15000);
  return ()=>{live=false;clearInterval(timer)};
 },[active]);
 return [season,set] as const;
}
function winter(action='',message='',enabled?:boolean):Promise<Season>{
 return request('/rest/v1/rpc/winter_2026',{method:'POST',body:JSON.stringify({action,message,enabled})});
}
export default function Winter({season,update}:{season:Season;update:(s:Season)=>void}){
 const [kind,open]=useState<Kind|null>(null);
 const [draft,write]=useState({letter:'',capsule:''});
 const [busy,lock]=useState(false),[error,fail]=useState(false);
 const mail=season.mail.filter(m=>m.kind===kind);
 const sealed=mail.some(m=>m.mine);
 async function send(action:string,message='',enabled?:boolean){
  lock(true);fail(false);
  try{
   const next=await winter(action,message,enabled);
   update(next);
   if(kind)write({...draft,[kind]:''});
  }catch{fail(true)}finally{lock(false)}
 }
 return <div className="winter-tools">
  <button onClick={()=>open('letter')}><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 7 9-7"/></svg>Тайное письмо</button>
  <button onClick={()=>open('capsule')}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>Капсула времени</button>
  <details><summary><svg viewBox="0 0 24 24"><path d="m12 2 6 9h-3l5 7H4l5-7H6zM12 18v4"/></svg>Украшения</summary>
  <div aria-label="Украшения дома" role="group">
   {Object.entries(decor).map(([id,label])=>{
    const on=season.items[id as keyof typeof decor];
    return <button key={id} disabled={busy} aria-pressed={on} onClick={()=>send(id,'',!on)}>{on?'✓ ':'＋ '}{label}</button>
   })}
  </div></details>
  {error&&!kind&&<span role="alert">Не удалось обновить дом</span>}
  {kind&&<Modal title={kind==='letter'?'Тайное письмо':'Капсула времени'} onClose={()=>{if(!busy){open(null);fail(false)}}}>
   <p>{kind==='letter'?'Письмо прочитает только твоя половинка. Открытие 1 января 2027':'Ваши послания увидите оба. Открытие 31 декабря 2027'} в 00:00 по Минску.</p>
   {season[kind]?mail.some(m=>m.body)?mail.map(m=>m.body&&<article key={String(m.mine)}>
    <b>{m.mine?'От тебя':'Для тебя'}</b><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{m.body}</p>
   </article>):<p>Здесь нет посланий для тебя.</p>:<>
    <p>{mail.some(m=>!m.mine)?'Вторая половинка уже оставила послание.':''}</p>
    {sealed?<p role="status">✦ Твоё послание запечатано до открытия.</p>:<>
     <textarea aria-label="Текст послания" rows={6} maxLength={1500} disabled={busy}
      placeholder={kind==='letter'?'Спасибо тебе за тот день, когда…':'Привет, мы через год! Надеюсь, мы уже…'}
      value={draft[kind]} onChange={e=>write({...draft,[kind]:e.target.value})}/>
     <p>После запечатывания изменить текст нельзя.</p>
     <button className="primary" disabled={busy||!draft[kind].trim()} onClick={()=>send(kind,draft[kind].trim())}>Запечатать</button>
    </>}
   </>}
   {error&&<p role="alert">Связь прервалась. Попробуй ещё раз.</p>}
  </Modal>}
 </div>
}
