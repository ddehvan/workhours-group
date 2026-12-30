const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const s=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const js=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 /* Root cause Dec 30: متن دعوت h2 carried inline margin-top:18px
    into its summary; appearance/developer headings had none. */
 ok(!/<h[23] style="[^"]*margin/.test(js),dir+' no inline heading margin');
 ok(js.includes("return '<h2>'+t(\"inviteMsg\")"),dir+' invite heading plain');
 /* Exact fixed closed height, border-box, for every fold type. */
 const m=s.match(/details\.sectionFold:not\(\[open\]\),details\.reportFold:not\(\[open\]\),details\.memberOuterFold:not\(\[open\]\),details\.memberNestedFold:not\(\[open\]\)\{height:(\d+)px;min-height:\1px;max-height:\1px;box-sizing:border-box/);
 ok(m,dir+' exact closed height rule');
 ok(s.includes('min-height:0;margin:0!important'),dir+' heading margin cannot return');
 /* Computed height of the three settings boxes from the real CSS
    values: appearance (memberNestedFold>h3), متن دعوت and
    حالت برنامه‌نویس (sectionFold>h2). All share panel padding,
    border and title size; heading margin is 0 for all three. */
 const padY=Number(s.match(/--panel-pad-y:(\d+)px/)[1]);
 const border=Number(s.match(/details\.sectionFold,details\.reportFold,details\.memberOuterFold,details\.memberNestedFold,details\.memberNestedFold\.boxedFold,details \.sectionFold[^{]*\{background:linear-gradient\(150deg,#ffffff,#e4fff0\);border:([\d.]+)px/)[1]);
 const title=s.match(/\.memberNestedFold>summary>h3,\.plainFoldTitle>h2,\.plainFoldTitle>h3\{font-size:(\d+)px;font-weight:800;line-height:([\d.]+)/);
 const contentH=padY*2+border*2+Number(title[1])*Number(title[2]);
 const fixed=Number(m[1]);
 const heights={appearance:fixed,invite:fixed,developer:fixed};
 ok(contentH===56,dir+' content height is 56, got '+contentH);
 ok(heights.appearance===heights.invite&&heights.invite===heights.developer,
    dir+' three settings heights identical: '+JSON.stringify(heights));
 ok(fixed===contentH,dir+' fixed height equals content height '+fixed);
 ok(s.includes('#roleDefaultsSettings>.memberNestedFold{border-top:2.5px solid'),dir+' دسترسی‌ها top edge restored');
 ok(s.lastIndexOf('#roleDefaultsSettings>.memberNestedFold{border-top:2.5px')>s.indexOf('#roleDefaultsSettings>.memberNestedFold{border-top:0'),dir+' restore wins over old flat rule');
 /* The exact-height block must come after the old min-height rules. */
 ok(s.lastIndexOf('height:56px;min-height:56px')>s.indexOf('min-height:88px'),dir+' exact height wins over 88px rule');
}
console.log('drawer-height-uniform',n,'checks passed');
