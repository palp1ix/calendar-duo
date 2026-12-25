import {useState} from 'react';
import type {Data} from '../types';
import Modal from './Modal';
import MemoryPhoto from './history/MemoryPhoto';

const questions = [
 'Что было за минуту до этого момента?',
 'Какая мелочь из того дня до сих пор тебя смешит?',
 'Что тебе тогда хотелось мне сказать?',
 'Какой звук или запах напоминает тебе об этом дне?',
 'Что из этого дня ты бы повторил или повторила завтра?',
 'Как бы ты назвал этот день, будь он фильмом?',
];

export default function YearTogether({data,now,plan,jokes}:{jokes?:Record<string,string>|null;data:Data;now:number;plan:()=>void}){


 const year = 2026;
 const entries = data.memories.map(memory => ({
   memory,
   date: new Date(memory.memory_date ? memory.memory_date+'T12:00:00' :
     data.meetings.find(m=>m.id===memory.meeting_id)?.start_at || memory.created_at)
 })).filter(e=>e.date.getFullYear()===year && +e.date<=new Date(now).setHours(23,59,59,999))
   .sort((a,b)=>+a.date-+b.date);
 const [step,setStep] = useState(-1);
 if(!entries.length)return null;
 const current = entries[step];
 const m = current?.memory;
 const close = ()=>setStep(-1);
 return <>
  <button className="year-invite" onClick={()=>setStep(0)}>
   <span><span className="eyebrow">Наш {year} · Моментов за год — {entries.length}</span>
   <strong>Наш год в кадрах</strong>Новогодний спецвыпуск · С комментариями за кадром</span>
   <b>Начать →</b>
  </button>
  {step>=0 && <Modal title={'Наш '+year} onClose={close}>
   <div className="year-story" aria-live="polite">
    {m ? <article key={m.id}>
     <p className="eyebrow">{step+1} / {entries.length} · {current.date.toLocaleDateString('ru',{day:'numeric',month:'long'})}</p>
     {m.photo && <MemoryPhoto path={m.photo}/>}
     {jokes?.[m.id] && <h3 className="punchline">{jokes[m.id]}</h3>}
     <details><summary>Как мы это подписали</summary>{m.label && <h3>{m.label}</h3>}
     <p>{m.note}</p>
     {m.moment && <p>«{m.moment}»</p>}
     </details><blockquote>{questions[step%questions.length]}</blockquote>
    </article> : <>
     <h3>Какой день проживём ещё раз?</h3>
     <p>На счёт три назовите по одному моменту. Если выбрали разные, возьмите по одной детали из каждого и придумайте свидание.</p>
    </>}
    <div className="section-head">
     <button className="secondary" onClick={e=>{e.currentTarget.closest('dialog')?.scrollTo(0,0);setStep(step-1)}}>{step?'Назад':'Закрыть'}</button>
     {m ? <button className="primary" onClick={e=>{e.currentTarget.closest('dialog')?.scrollTo(0,0);setStep(step+1)}}>{step===entries.length-1?'К финалу':'Дальше →'}</button> :
      <button className="primary" onClick={()=>{close();plan()}}>Выбрать дату</button>}
    </div>
   </div>
  </Modal>}
 </>
}
