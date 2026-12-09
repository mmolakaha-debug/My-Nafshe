/* Gham — rebuilt daily planner. All data stays in this browser. */
(() => {
  "use strict";
  const STORE = "gham-daily-v2";
  const MODE_KEY = "gham-theme";
  const $ = (selector) => document.querySelector(selector);
  const fa = (n) => new Intl.NumberFormat("fa-IR").format(n);
  const groups = {
    full: [
      {id:"en",title:"انگلیسی",icon:"🇬🇧",subtitle:"۷۰ دقیقه · پایه‌ی مسیر مهاجرت",tasks:[
        ["en-listen","Listening — گوش‌دادن فعال","یک بار برای مفهوم کلی، بار دوم برای جزئیات",20],
        ["en-read","Reading — خواندن متن","متن کوتاه + مشخص‌کردن عبارت‌های تازه",15],
        ["en-vocab","Grammar & Vocabulary","درس دوره + چند مثال با جمله‌ی خودت",15],
        ["en-output","Speaking / Writing","خلاصه‌ی کوتاه با صدای بلند یا چند خط نوشتن",20]
      ]},
      {id:"code",title:"برنامه‌نویسی",icon:"💻",subtitle:"۵۰ دقیقه · یادگیری با ساختن",tasks:[
        ["code-learn","یادگیری یک مفهوم","درس کوتاه و فهمیدن دلیل کارکرد آن",15],
        ["code-build","کدنویسی مستقل","تمرین را خودت بنویس؛ از روی جواب کپی نکن",30],
        ["code-note","ثبت آموخته‌ها","یک نکته یا سؤال را یادداشت کن",5]
      ]},
      {id:"math",title:"ریاضی و پایه‌های درسی",icon:"📘",subtitle:"۳۰ دقیقه · آرام و پیوسته",tasks:[
        ["math-core","تمرین هدفمند ریاضی","یک مبحث کوچک و حل چند سؤال از پایه",30]
      ]},
      {id:"second",title:"زبان دوم / زمان تکمیلی",icon:"🌍",subtitle:"۳۰ دقیقه · فعلاً قابل‌تغییر",tasks:[
        ["second-lang","آلمانی مقدماتی یا انگلیسی بیشتر","تا وقتی کشور مقصد قطعی نشده، این بخش انعطاف‌پذیر است",30]
      ]}
    ],
    light: [
      {id:"en",title:"انگلیسی",icon:"🇬🇧",subtitle:"۴۰ دقیقه",tasks:[
        ["en-light","انگلیسی ترکیبی","۲۰ دقیقه دوره + ۱۰ دقیقه شنیدن + ۱۰ دقیقه خروجی",40]
      ]},
      {id:"code",title:"برنامه‌نویسی",icon:"💻",subtitle:"۳۰ دقیقه",tasks:[
        ["code-light","تمرین عملی","یک مفهوم کوچک را با کد خودت پیاده کن",30]
      ]},
      {id:"math",title:"ریاضی",icon:"📘",subtitle:"۲۰ دقیقه",tasks:[
        ["math-light","مرور یک مبحث","تمرین کوتاه و رفع یک اشکال",20]
      ]}
    ],
    minimum: [
      {id:"en",title:"انگلیسی",icon:"🇬🇧",subtitle:"۱۰ دقیقه",tasks:[
        ["en-min","۱۰ دقیقه انگلیسی","یک بخش کوتاه گوش بده یا یک صفحه بخوان",10]
      ]},
      {id:"code",title:"برنامه‌نویسی",icon:"💻",subtitle:"۱۰ دقیقه",tasks:[
        ["code-min","۱۰ دقیقه کدنویسی","یک مثال را خودت تایپ و تغییر بده",10]
      ]}
    ]
  };
  const messages = [
    "شروع کوچک، از برنامه‌ی بی‌نقصی که اجرا نمی‌شود بهتر است.",
    "قرار نیست همه‌چیز را امروز حل کنی؛ فقط قدم بعدی را بردار.",
    "یک روز سبک هم بخشی از مسیر است.",
    "پیشرفت واقعی از تکرارهای معمولی ساخته می‌شود."
  ];
  let selectedDate = dateKey(new Date());
  let store = load();
  let currentMode = store.days[selectedDate]?.mode || "full";

  function dateKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
  function parseDate(key){const [y,m,d]=key.split("-").map(Number);return new Date(y,m-1,d,12);}
  function shiftDate(key,delta){const d=parseDate(key);d.setDate(d.getDate()+delta);return dateKey(d);}
  function load(){try{return JSON.parse(localStorage.getItem(STORE))||{days:{}};}catch{return {days:{}};}}
  function save(){localStorage.setItem(STORE,JSON.stringify(store));}
  function record(key=selectedDate){if(!store.days[key])store.days[key]={done:{},note:"",mode:"full"};return store.days[key];}
  function currentTasks(){return groups[currentMode].flatMap(g=>g.tasks);}
  function totalMinutes(){return currentTasks().reduce((sum,t)=>sum+t[3],0);}
  function completedTasks(){const done=record().done;return currentTasks().filter(t=>done[t[0]]).length;}
  function completedMinutes(){const done=record().done;return currentTasks().filter(t=>done[t[0]]).reduce((sum,t)=>sum+t[3],0);}
  function renderDate(){
    const d=parseDate(selectedDate);
    $("#todayDate").textContent=new Intl.DateTimeFormat("fa-IR",{year:"numeric",month:"long",day:"numeric"}).format(d);
    $("#todayWeekday").textContent=new Intl.DateTimeFormat("fa-IR",{weekday:"long"}).format(d);
  }
  function renderProgress(){
    const total=currentTasks().length,done=completedTasks(),minutes=completedMinutes(),all=totalMinutes();
    const pct=total?Math.round(done/total*100):0;
    $("#progressPercent").textContent=fa(pct)+"٪";
    $("#progressFill").style.width=pct+"%";
    $("#progressCount").textContent=fa(done)+" از "+fa(total)+" کار انجام‌شده";
    $("#progressMinutes").textContent=fa(minutes)+" دقیقه از "+fa(all)+" دقیقه";
    $("#progressTitle").textContent=pct===100?"امروز رو ساختی 👏":pct>0?"خوبه، ادامه بده":"از یک قدم کوچک شروع کن";
  }
  function renderTasks(){
    const root=$("#taskGroups"),done=record().done;
    root.innerHTML="";
    groups[currentMode].forEach(group=>{
      const wrap=document.createElement("article");wrap.className="task-group";
      const head=document.createElement("div");head.className="group-head";
      const title=document.createElement("div");title.className="group-title";
      const ico=document.createElement("span");ico.className="group-icon";ico.textContent=group.icon;
      const name=document.createElement("div");name.innerHTML="<strong></strong><small></small>";name.querySelector("strong").textContent=group.title;name.querySelector("small").textContent=group.subtitle;
      title.append(ico,name);
      const minutes=group.tasks.reduce((s,t)=>s+t[3],0);const time=document.createElement("span");time.className="group-time";time.textContent=fa(minutes)+" دقیقه";
      head.append(title,time);wrap.append(head);
      const list=document.createElement("div");list.className="task-list";
      group.tasks.forEach(task=>{
        const row=document.createElement("label");row.className="task-row"+(done[task[0]]?" done":"");
        const check=document.createElement("input");check.type="checkbox";check.className="task-check";check.checked=!!done[task[0]];check.setAttribute("aria-label",task[1]);
        check.addEventListener("change",()=>{record().done[task[0]]=check.checked;save();renderTasks();renderProgress();renderWeek();});
        const copy=document.createElement("span");copy.className="task-copy";const strong=document.createElement("strong");strong.textContent=task[1];const small=document.createElement("small");small.textContent=task[2];copy.append(strong,small);
        const mins=document.createElement("span");mins.className="task-minutes";mins.textContent=fa(task[3])+" دقیقه";
        row.append(check,copy,mins);list.append(row);
      });
      wrap.append(list);root.append(wrap);
    });
  }
  function renderMode(){document.querySelectorAll(".mode-button").forEach(btn=>btn.classList.toggle("active",btn.dataset.mode===currentMode));}
  function renderNote(){ $("#dayNote").value=record().note||""; }
  function renderWeek(){
    const base=parseDate(selectedDate);const day=base.getDay();const mondayOffset=(day+1)%7;const monday=new Date(base);monday.setDate(base.getDate()-mondayOffset);
    const names=["ش","ی","د","س","چ","پ","ج"];const root=$("#weekDays");root.innerHTML="";let active=0;
    for(let i=0;i<7;i++){const d=new Date(monday);d.setDate(monday.getDate()+i);const key=dateKey(d);const data=store.days[key];const has=data&&Object.values(data.done||{}).some(Boolean);if(has)active++;
      const el=document.createElement("button");el.type="button";el.className="week-day"+(has?" active":"")+(key===selectedDate?" selected":"");el.innerHTML="<span>"+names[i]+"</span><strong></strong><i></i>";el.querySelector("strong").textContent=new Intl.NumberFormat("fa-IR").format(d.getDate());el.addEventListener("click",()=>selectDate(key));root.append(el);
    }
    $("#weekTotal").textContent=fa(active)+" روز فعال";
  }
  function render(){renderDate();renderMode();renderTasks();renderNote();renderProgress();renderWeek();$("#dailyMessage").textContent=messages[parseDate(selectedDate).getDay()%messages.length];}
  function selectDate(key){selectedDate=key;currentMode=record(key).mode||"full";render();}
  document.querySelectorAll(".mode-button").forEach(btn=>btn.addEventListener("click",()=>{currentMode=btn.dataset.mode;record().mode=currentMode;save();renderMode();renderTasks();renderProgress();}));
  $("#prevDay").addEventListener("click",()=>selectDate(shiftDate(selectedDate,-1)));
  $("#nextDay").addEventListener("click",()=>selectDate(shiftDate(selectedDate,1)));
  $("#goToday").addEventListener("click",()=>selectDate(dateKey(new Date())));
  $("#dayNote").addEventListener("input",e=>{record().note=e.target.value;save();$("#noteStatus").textContent="ذخیره شد";});
  $("#clearDay").addEventListener("click",()=>{record().done={};save();renderTasks();renderProgress();renderWeek();});
  $("#themeToggle").addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;localStorage.setItem(MODE_KEY,next);});
  const theme=localStorage.getItem(MODE_KEY);if(theme)document.documentElement.dataset.theme=theme;
  record().mode=currentMode;save();render();
  if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
})();