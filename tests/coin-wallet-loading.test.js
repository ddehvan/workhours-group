const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
const a=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const c=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
const css=fs.readFileSync(path.join(root,"styles.css"),"utf8");
let n=0;const ok=(x,m)=>{if(!x){console.error("FAIL",m);process.exit(1)}n++};
// Exact approved GIF artwork split into rear wallet / coins / front wallet.
ok(a.includes("function walletLoadingHtml()"),"wallet loading html");
ok(a.includes("walletRearGif")&&a.includes("walletFrontGif"),"exact GIF wallet layers");
ok(a.includes("walletCoinGif")&&a.includes("WALLET_COIN_SRC"),"exact GIF dollar coin");
ok(a.includes("same 38x38 dollar coin"),"all coins same size with dollar sign");
ok(css.includes(".walletCoinGif{position:absolute;top:-9.048%;width:15.833%"),"coins same size and enter from above frame");
ok(css.includes("@keyframes walletCoinDropExactGif{0%{top:-9.048%}100%{top:81.429%}}"),"coins fully enter behind wallet front");
ok(css.includes("animation:walletCoinDropExactGif 5.62s linear infinite"),"coins fall continuously at constant speed");
ok(css.includes(".walletCoinGif.coinPhase4{animation-delay:-2.81s}"),"second coin stream has no standing pause");
ok(!css.includes("walletCoinDropExactGif 5.62s ease")&&!css.includes("84%,100%"),"no easing or held pause");
ok(a.includes('fetch("wallet-loading-"+theme+".json")'),"wallet colour follows selected theme");
for(const theme of ["mint","sky","sunny","lavender","rose","turquoise","purple","sunset","pink","gold","forest","ocean","gray","night"]){
  const asset=JSON.parse(fs.readFileSync(path.join(root,"wallet-loading-"+theme+".json"),"utf8"));
  ok(asset.theme===theme&&asset.rear.startsWith("data:image/png;base64,")&&asset.front.startsWith("data:image/png;base64,"),"exact GIF wallet asset "+theme);
}
ok(css.includes(".globalWalletLoading"),"global loading badge");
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
const card=a.slice(a.indexOf("function serverRetryHtml()"),a.indexOf("function selectedOrg()"));
ok(card.includes("serverCheckFailed")&&card.includes("serverRetryInline")&&card.includes("retryLoadBtn")&&card.includes("serverRetryShell")&&!card.includes("serverCheckCard"),"small inline retry in signed-in shell, no blank retry page");
ok(a.includes("scheduleServerRetry()")&&a.includes("[2000, 5000, 10000, 20000, 30000, 60000]")&&!a.includes("serverRetryAttempt >= 5"),"automatic uncapped background retry");
ok(a.includes('open?"clockOutBtn":"clockInBtn"'),"clock in/out fixed classes");
ok(css.includes("#clockPunchBtn.clockInBtn")&&css.includes("#16a34a"),"clock-in fixed green");
ok(css.includes("#clockPunchBtn.clockOutBtn")&&css.includes("#dc2626"),"clock-out fixed red");
ok(css.includes(".globalWalletLoading{position:fixed;inset:0"),"one wallet centred on screen");
ok(css.includes("width:min(210px,46vw,26vh)")&&css.includes("aspect-ratio:240/420"),"wallet half former size, exact GIF stage proportions");
ok(css.includes("height:100dvh")&&css.includes("align-items:center;justify-content:center")&&css.includes(".globalWalletLoading .walletLoading{transform:translateY(-10%)}"),"wallet visually centred vertically and horizontally");
ok(css.includes(".walletRearGif{position:absolute;left:0;top:20.714%"),"exact wallet rear position");
ok(css.includes(".walletFrontGif{position:absolute;left:0;top:72.381%"),"exact wallet front position");
ok(css.includes("overflow:hidden"),"coins enter from top edge of frame");
ok(a.includes("initialServerCheck"),"first check uses the one global wallet");
ok(!a.includes("inlineServerCheck"),"no inline server-check wallet");
const dev=root.endsWith("-dev");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes(dev?"DEV 3.57":"Version 5.49"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes(dev?"workhours-group-dev-v251":"workhours-group-v383"),"cache");
// Regression 5.09: wallet state exists before first loadUserPrefs(),
// whose applyTheme() starts the wallet asset load. In 5.01 the
// state was initialised hundreds of lines later, so startup threw
// before render() and the page stayed blank with no wallet.
ok(a.indexOf("var walletLoadingAssets = {}, walletLoadingPromises = {};")>=0&&
   a.indexOf("var walletLoadingAssets = {}, walletLoadingPromises = {};")<a.indexOf("loadUserPrefs();"),
   "wallet state initialised before first loadUserPrefs");
ok(!a.includes("var walletLoadingAssets={}, walletLoadingPromises={};"),
   "wallet state not reset beside renderer");
ok(a.includes("if(!walletLoadingAssets) walletLoadingAssets={};"),
   "wallet asset loader guards state");
ok(!a.includes('src="'+'"+(assets.rear||"")')&&!a.includes('src="'+'"+(assets.front||"")'),
   "no empty wallet image src while assets load");
const renderStart=a.indexOf("function render() {");
ok(renderStart>=0&&a.indexOf("syncGlobalLoading();",renderStart)<a.indexOf("host.innerHTML",renderStart),
   "wallet shown before page rebuild");
// Davoud Dec 25: loading is exclusive — either the animation or
// the elements, never the animation over the elements (login form).
ok(a.includes('document.body.classList.add("walletLoadingExclusive")')&&a.includes('document.body.classList.remove("walletLoadingExclusive")'),"exclusive loading class toggled");
ok(a.includes("child.inert = true")&&a.includes("child.inert = false"),"page elements inert while loading");
ok(css.includes("body.walletLoadingExclusive>*:not(#globalWalletLoading){visibility:hidden!important}"),"page elements hidden while loading");
ok(css.includes("pointer-events:auto;background:linear-gradient(160deg,var(--th-bg1)"),"full loading screen opaque and blocks input");
ok(css.includes(".globalWalletLoading.walletOverlay{background:transparent;pointer-events:none}"),"small load transparent wallet overlay");
ok(css.includes(".globalWalletLoading.walletOverlay .walletLoading{width:min(132px,32vw,18vh)}"),"small load wallet is small");
ok(a.includes("el.hidden = false")&&a.includes("el.hidden = true"),"animation or elements, one at a time");
ok(a.includes('statusKey === "checking" || !!WGSupa.user()'),"no lingering wallet after login elements appear");
ok(!a.includes('var initialServerCheck = !spaces && !serverCheckFailed;'),"signed-out null spaces does not keep wallet forever");
ok(css.includes("body.walletLoadingExclusive>*:not(#globalWalletLoading)"),"full load wallet only on empty screen");
ok(a.includes("var fullLoading = updateWallet ||"),"full wallet during version refresh restore");
ok(a.includes("var smallLoading = !updateWallet &&"),"small load tracked outside update wallet");
ok(a.includes('el.classList.toggle("walletOverlay", !fullLoading && smallLoading)'),"small load elements visible under wallet overlay");
ok(a.includes("!passwordRecovery"),"password recovery form is not trapped in full load");
ok(c.includes("loadingSettleTimer")&&c.includes("}, 160);"),"chained small loads do not flicker");
const idx=fs.readFileSync(path.join(root,"index.html"),"utf8");
ok(idx.includes('<body class="walletLoadingExclusive">')&&idx.indexOf('id="globalWalletLoading"')<idx.indexOf("<header>"),"boot wallet only before elements");
ok(idx.includes("walletRearGif")&&idx.includes("walletFrontGif")&&idx.includes("walletCoinGif"),"boot wallet complete, no empty wallet");
const loadSync=a.slice(a.indexOf("var fullLoading"),a.indexOf('window.addEventListener("wg-loading"'));
ok(loadSync.indexOf('classList.add("walletLoadingExclusive")')<loadSync.indexOf("el.hidden = false"),"full load elements leave before wallet appears");
ok(loadSync.indexOf("el.hidden = true")<loadSync.lastIndexOf('classList.remove("walletLoadingExclusive")'),"full load wallet leaves before elements appear");
ok(loadSync.includes("Small load: elements stay visible"),"small load keeps elements visible");
console.log("coin-wallet-loading",n,"passed");
