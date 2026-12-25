const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
const a=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const c=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
const css=fs.readFileSync(path.join(root,"styles.css"),"utf8");
let n=0;const ok=(x,m)=>{if(!x){console.error("FAIL",m);process.exit(1)}n++};
// Approved animation: coins into a clear wallet.
ok(a.includes("function walletLoadingHtml()"),"wallet loading html");
ok(a.includes("walletCoinSvg coin1")&&a.includes("walletCoinSvg coin2")&&a.includes("walletCoinSvg coin3"),"three exact gold coins");
ok(a.includes("walletRear")&&a.includes("walletOpening")&&a.includes("walletBill")&&a.includes("walletFront")&&a.includes("walletFold")&&a.includes("walletStrap")&&a.includes("walletButton"),"exact approved detailed wallet");
ok(css.includes("@keyframes walletCoinDropExact"),"coin drop animation");
ok(css.includes(".walletStitch")&&css.includes("stroke-dasharray"),"wallet stitching");
ok(css.includes(".globalWalletLoading"),"global loading badge");
ok(a.includes('stop-color="var(--th-accent)"')&&a.includes('stop-color="var(--th-accent2)"'),"wallet colour follows theme accent");
ok(css.includes(".walletFront{fill:url(#walletFrontGrad);stroke:var(--th-dark)"),"wallet border follows theme");
ok(css.includes(".walletStrap{fill:var(--th-accent2)"),"wallet strap follows theme");
ok(!css.includes("#1db3a8")&&!css.includes("#0b6f78"),"no fixed teal wallet colour");
// No visible checking-server text while loading; aria-label only.
ok(!a.includes('serverLoadingHtml() + \'\' + t("checking")'),"no checking text in header loading");
ok(!a.includes('esc(t("checking")) + "</p>"'),"no checking text in card loading");
ok(a.includes('el.setAttribute("aria-label", t("checking"))'),"checking only as aria label");
ok(a.includes('statusKey === "checking" ? ""'),"signed-out checking status hidden");
ok(!a.includes('status || t("checking")'),"failure fallback is not checking text");
// Every time-consuming foreground operation is tracked centrally.
ok(c.includes("function trackLoading(promise, path)"),"central loading tracker");
ok(c.includes('trackLoading(fetch(cfg.url + path'),"all server requests tracked");
ok(c.includes('"/storage/v1/object/clock-photos"'),"photo upload tracked");
ok(c.includes('"/storage/v1/object/sign/clock-photos"'),"photo loading tracked");
ok(c.includes('new CustomEvent("wg-loading"'),"loading event emitted");
ok(c.includes("grant_type=refresh_token")&&c.includes("/rest/v1/rpc/my_blocked"),"background guard stays invisible");
ok(a.includes('window.addEventListener("wg-loading"'),"app listens for loading");
ok(a.includes("function localLoadingBusy()"),"local waits tracked");
for(const flag of ["clockPhotoCapturing","clockBusy","saleBusy","payItemBusy","manualClockBusy","specialCommissionBusy","resetBusy","backupState.busy","inviteEmailState","clockPhotoBusy"])
  ok(a.includes(flag),"local busy flag "+flag);
ok(a.includes("syncGlobalLoading();"),"badge synced on render");
ok(!a.includes("path&&clockPhotoBusy[path]?walletLoadingHtml()"),"no inline photo wallet");
ok(!a.includes("walletLoadingLine"),"no inline camera wallet");
// Retry only after failure.
ok(a.includes("serverCheckFailed"),"failure state");
const card=a.slice(a.indexOf("function spacesHtml()"),a.indexOf("function selectedOrg()"));
ok(card.includes("serverCheckFailed")&&card.includes("retryLoadBtn")&&!card.includes("serverChecking"),"retry only in failure branch");
ok(a.includes('open?"clockOutBtn":"clockInBtn"'),"clock in/out fixed classes");
ok(css.includes("#clockPunchBtn.clockInBtn")&&css.includes("#16a34a"),"clock-in fixed green");
ok(css.includes("#clockPunchBtn.clockOutBtn")&&css.includes("#dc2626"),"clock-out fixed red");
ok(css.includes(".globalWalletLoading{position:fixed;inset:0"),"one wallet centred on screen");
ok(css.includes("width:min(360px,82vw)"),"wallet three times base size");
ok(css.includes("background:transparent")&&!css.includes(".globalWalletLoading .walletLoading{width:168px"),"transparent overlay, no white box");
ok(a.includes("initialServerCheck"),"first check uses the one global wallet");
ok(!a.includes("inlineServerCheck"),"no inline server-check wallet");
const dev=root.endsWith("-dev");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes(dev?"DEV 3.08":"Version 4.99"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes(dev?"workhours-group-dev-v202":"workhours-group-v333"),"cache");
console.log("coin-wallet-loading",n,"passed");
