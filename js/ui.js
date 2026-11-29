"use strict";
(function(root){
 const palette=[["Neutro","#CBD5E1"],["Grafite","#475569"],["Azul","#93C5FD"],["Azul escuro","#2563EB"],["Turquesa","#5EEAD4"],["Verde","#86EFAC"],["Verde escuro","#15803D"],["Amarelo","#FDE68A"],["Laranja","#FDBA74"],["Vermelho","#FCA5A5"],["Rosa","#F9A8D4"],["Roxo","#C4B5FD"],["Marrom","#D6B49A"],["Branco","#FFFFFF"]];
 function colorField(parent,label,value){
 const wrap=document.createElement("div");wrap.className="color-field";
 const title=document.createElement("span");title.textContent=label;wrap.append(title);
 const button=document.createElement("button");button.type="button";button.className="color-trigger";button.setAttribute("aria-label",label);button.setAttribute("aria-haspopup","dialog");
 const chip=document.createElement("span");chip.className="color-chip";const text=document.createElement("span");button.append(chip,text);
 let selected=value||"";function update(){chip.style.backgroundColor=selected||"transparent";text.textContent=palette.find(p=>p[1].toLowerCase()===selected.toLowerCase())?.[0]||(selected?"Personalizada":"Sem cor");}
 button.onclick=()=>{const d=document.createElement("dialog");d.className="palette-dialog";d.setAttribute("aria-label","Escolher cor");const h=document.createElement("h2");h.textContent="Escolher cor";d.append(h);const grid=document.createElement("div");grid.className="palette-grid";d.append(grid);
 function choose(v){selected=v;update();d.close();}
 for(const [name,v] of [["Sem cor",""],...palette]){const b=document.createElement("button");b.type="button";b.className="palette-option";b.setAttribute("aria-pressed",String(v.toLowerCase()===selected.toLowerCase()));const sw=document.createElement("span");sw.className="color-chip";sw.style.backgroundColor=v||"transparent";b.append(sw,document.createTextNode(name));b.onclick=()=>choose(v);grid.append(b);}
 const row=document.createElement("div");row.className="fields";const custom=document.createElement("input");custom.type="color";custom.value=/^#[0-9a-f]{6}$/i.test(selected)?selected:"#176b5b";custom.setAttribute("aria-label","Cor personalizada");const apply=document.createElement("button");apply.textContent="Usar cor personalizada";apply.type="button";apply.onclick=()=>choose(custom.value);const cancel=document.createElement("button");cancel.type="button";cancel.textContent="Cancelar";cancel.onclick=()=>d.close();row.append(custom,apply,cancel);d.append(row);document.body.append(d);d.addEventListener("close",()=>{d.remove();button.focus();});d.showModal();};
 wrap.append(button);parent.append(wrap);update();return {get value(){return selected;},set disabled(v){button.disabled=v;}};
 }
 root.PetUI={colorField};
})(globalThis);
