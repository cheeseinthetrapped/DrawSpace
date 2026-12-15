export const markup=`<div id=ed><header><button id=un>Undo</button><button id=re>Redo</button><button id=zo aria-label="Zoom out">−</button><button id=zf>Fit</button><button id=zi aria-label="Zoom in">+</button><button id=sym aria-pressed=false title="Mirror drawing left to right">Mirror</button><span class=sp></span><button id=adv class=go aria-pressed=false>Advanced tools</button>
<label class=so>W<input id=cw type=number min=64 max=4096></label><label class=so>H<input id=ch type=number min=64 max=4096></label><button id=nw class=so>New canvas</button><button id=ex class="pri so">Export PNG</button></header>
<nav id=tools aria-label=Tools></nav><main id=work><canvas id=view></canvas></main>
<aside><section><h3>Brushes</h3><div id=bl></div><div id=sl></div><div id=modal hidden><img id=mi alt="Exported artwork"><span>Right-click or long-press the image to save it.</span><a id=md download=drawspace.png>Download PNG</a><button id=mc>Close</button></div>
`
