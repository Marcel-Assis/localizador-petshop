"""Capture actual application UI, using only synthetic catalog data."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"preview"
OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={"width":1440,"height":900},device_scale_factor=1)
    page.goto((ROOT/"index.html").as_uri())
    page.locator("[data-page=settings]").click()
    page.locator("#themeChoice").select_option("dark")
    data=json.loads((ROOT/"exemplos/petshop.exemplo.json").read_text(encoding="utf-8"))
    data["structures"]= [dict(data["structures"][0],id="rack-"+str(i),name="Estante "+letter,order=i,footprint=dict(data["structures"][0]["footprint"],x=100+i*270,y=120,width=245,depth=100)) for i,letter in enumerate("CBA")]
    data["shelves"]= [dict(data["shelves"][0],id="level-"+str(i),structureId="rack-1",order=i,name="Prateleira "+str(i+1)) for i in range(7)]
    data["spaces"]=[];data["items"]=[];data["placements"]=[];data["priceHistory"]=[]
    template=json.loads((ROOT/"exemplos/petshop.exemplo.json").read_text(encoding="utf-8"))["items"][0]
    names=["Gel veterinário","Suplemento felino","Probiótico canino","Spray dermatológico","Complexo vitamínico","Solução oral","Pasta nutricional","Higiene auricular","Shampoo neutro","Suplemento articular"]
    for level in range(6):
        for pos in range(8 if level%2==0 else 10):
            sid=f"slot-{level}-{pos}"
            stacked=(level,pos) in [(1,3),(2,0),(4,6)]
            data["spaces"].append(dict(id=sid,shelfId=f"level-{level}",order=pos,relativeWidth=1,color=None,label=None,stacked=stacked))
            for j in range(2 if stacked else 1):
                iid=f"product-{level}-{pos}-{j}"
                name="Produto alvo 60 g" if (level,pos,j)==(4,6,0) else names[(pos+j+level)%len(names)]+" "+str(10+level*10+j*5)+" g"
                photo=page.evaluate("""([name,n])=>{const c=document.createElement('canvas');c.width=160;c.height=88;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,160,88);x.fillStyle=['#287a72','#4b659a','#82538e','#b87935'][n%4];x.fillRect(12,16,136,56);x.fillStyle='#fff';x.font='bold 11px sans-serif';x.fillText('PET • EXEMPLO',19,31);x.fillStyle='#f6f4ee';x.fillRect(19,38,122,25);x.fillStyle='#26323e';x.font='9px sans-serif';x.fillText(name.slice(0,21),22,53);const b=c.toDataURL('image/png').split(',')[1];return {mime:'image/png',width:160,height:88,base64:b,byteLength:atob(b).length}}""",[name,pos+level])
                data["items"].append(dict(template,id=iid,name=name,strength=None,priceCents=2590+(pos+level)*1700,image=photo,category="Exemplo"))
                data["placements"].append(dict(id="p-"+iid,itemId=iid,spaceId=sid))
    page.locator("#import").set_input_files({"name":"preview.json","mimeType":"application/json","buffer":json.dumps(data).encode()})
    expect(page.locator("#summary")).to_contain_text(str(len(data["items"]))+" itens")
    page.locator("[data-page=search]").click()
    page.get_by_role("button",name="Localizar Produto alvo 60 g",exact=True).click()
    expect(page.locator(".target-shelf")).to_contain_text("Prateleira 5")
    expect(page.locator(".lookup-product-preview .preview-name")).to_have_text("Produto alvo 60 g")
    expect(page.locator(".lookup-product-preview .preview-photo")).to_be_visible()
    assert page.locator(".lookup-product-preview .preview-photo").evaluate("(e)=>e.complete && e.naturalWidth>0")
    page.get_by_role("button",name="Detalhada",exact=True).click()
    page.screenshot(path=str(OUT/"detalhada.png"),animations="disabled")
    page.set_viewport_size({"width":1366,"height":552})
    page.get_by_role("button",name="Compacta",exact=True).click()
    assert page.locator(".rack-overview .shelf-row:not(.target-shelf) .locator-space").evaluate_all("(els)=>els.every(e=>e.getBoundingClientRect().height<=20)")
    assert page.locator(".rack-overview .shelf-row:not(.target-shelf) .rack-slot-name").evaluate_all("(els)=>els.every(e=>e.textContent.trim().split(/\\s+/).length===1)")
    page.screenshot(path=str(OUT/"compacta.png"),animations="disabled")
    assert page.locator(".rack-overview").evaluate("(e)=>{const a=e.getBoundingClientRect(),b=e.closest(\".lookup-center\").getBoundingClientRect();return a.bottom<=b.bottom+2}"), "A estante de sete níveis deve caber na resolução compacta de teste"
    page.set_viewport_size({"width":1366,"height":768})
    page.screenshot(path=str(OUT/"notebook.png"),animations="disabled")
    data["structures"][1].update(type="counter",name="Balcão exemplo")
    page.on("dialog",lambda d:d.accept())
    page.locator("[data-page=settings]").click()
    page.locator("#import").set_input_files({"name":"balcao.json","mimeType":"application/json","buffer":json.dumps(data).encode()})
    page.locator("[data-page=search]").click()
    page.get_by_role("button",name="Localizar Produto alvo 60 g",exact=True).click()
    expect(page.locator(".rack-countertop")).to_be_visible()
    expect(page.locator(".map-legend strong")).to_have_text("Balcão destacado")
    page.screenshot(path=str(OUT/"balcao.png"),animations="disabled")
    browser.close()
