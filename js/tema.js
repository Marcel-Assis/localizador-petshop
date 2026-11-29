"use strict";
(()=>{const media=matchMedia("(prefers-color-scheme: dark)"),key="pet-localiza-theme-v1";let choice="system";try{const saved=localStorage.getItem(key);if(["light","dark","system"].includes(saved))choice=saved;}catch{}
const toggle=document.getElementById("themeToggle"),select=document.getElementById("themeChoice");
function apply(){const dark=choice==="dark"||(choice==="system"&&media.matches);document.documentElement.dataset.theme=dark?"dark":"light";toggle.textContent=dark?"☀":"☾";toggle.setAttribute("aria-label",dark?"Ativar tema claro":"Ativar tema escuro");toggle.title=toggle.getAttribute("aria-label");select.value=choice;}
function set(v){choice=v;try{localStorage.setItem(key,v);}catch{}apply();}
toggle.onclick=()=>set(document.documentElement.dataset.theme==="dark"?"light":"dark");select.onchange=()=>set(select.value);media.addEventListener("change",apply);apply();
})();
