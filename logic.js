"use strict";
/* Pure logic for Work Hours Group prototype. Shared by browser + node tests. */
var WGLogic = (function () {
  var LANG_ORDER = ["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
  var PERMS = ["hours","photos","location","sales","commission","deductions","additions","net","export"];
  var ROLE_PERMS = {
    owner: PERMS.slice(),
    manager: PERMS.slice(),
    sales_manager: PERMS.slice(),
    accountant: PERMS.slice(),
    store_manager: ["hours","photos","location","sales"],
    supervisor: ["hours","photos","location"],
    assistant_manager: ["hours","photos","location","sales"],
    employee: ["hours","sales","commission","deductions","additions","net"]
  };
  function commission(amount, cash, taxRate, pct) {
    var base = cash ? amount : amount / (1 + taxRate);
    return { base: round2(base), tax: round2(amount - base), commission: round2(base * pct / 100) };
  }
  function round2(n){ return Math.round(n*100)/100; }
  function rateForDate(rates, userId, orgId, date) {
    var best = null;
    rates.forEach(function(r){
      if (r.userId===userId && r.orgId===orgId && r.effectiveFrom <= date) {
        if (!best || r.effectiveFrom > best.effectiveFrom) best = r;
      }
    });
    return best ? { hourly: best.hourly, commissionPct: best.commissionPct } : { hourly:0, commissionPct:0 };
  }
  function membership(db, userId, orgId){
    return db.memberships.find(function(m){return m.userId===userId && m.orgId===orgId;}) || null;
  }
  function visibleOrgs(db, user){
    if (user.platformOwner) return db.orgs.slice();
    var ids = db.memberships.filter(function(m){return m.userId===user.id;}).map(function(m){return m.orgId;});
    return db.orgs.filter(function(o){return ids.indexOf(o.id)>=0;});
  }
  /* Which employee userIds can viewer see in org? Organization isolation enforced here
     (and by RLS in Supabase schema). */
  function visibleEmployees(db, viewer, orgId){
    if (viewer.platformOwner) return db.memberships.filter(function(m){return m.orgId===orgId;}).map(function(m){return m.userId;});
    var me = membership(db, viewer.id, orgId);
    if (!me) return [];
    var all = db.memberships.filter(function(m){return m.orgId===orgId;});
    if (me.scope === "all" || ["manager","sales_manager","accountant"].indexOf(me.role)>=0 && me.scope!=="branch" && me.scope!=="reports")
      return all.map(function(m){return m.userId;});
    if (me.scope === "branch" || me.role === "store_manager")
      return all.filter(function(m){ return m.branchIds.some(function(b){return me.branchIds.indexOf(b)>=0;}) || m.userId===viewer.id; }).map(function(m){return m.userId;});
    if (me.scope === "reports" || me.role==="supervisor" || me.role==="assistant_manager")
      return all.filter(function(m){return m.supervisorId===viewer.id || m.userId===viewer.id;}).map(function(m){return m.userId;});
    return [viewer.id];
  }
  function permsFor(db, viewer, orgId){
    if (viewer.platformOwner) return PERMS.slice();
    var me = membership(db, viewer.id, orgId);
    if (!me) return [];
    return me.perms || ROLE_PERMS[me.role] || [];
  }
  function canClock(distanceM, branch, member){
    if (distanceM <= branch.radiusM) return {ok:true, reason:"inside"};
    if (member && member.remotePunch) return {ok:true, reason:"remote-allowed", warn:true};
    return {ok:false, reason:"too-far", warn:true};
  }
  function isClosed(db, orgId, date){ return db.closedMonths.indexOf(orgId+":"+date.slice(0,7))>=0; }
  function canEdit(db, viewer, orgId, record){
    var me = membership(db, viewer.id, orgId);
    if (isClosed(db, orgId, record.date))
      return !!(me && (me.role==="manager" || me.role==="sales_manager"));
    if (record.userId === viewer.id) {
      var mine = membership(db, viewer.id, orgId);
      return !!(mine && mine.editUnlocked);
    }
    return false; /* managers view-only outside closed month */
  }
  function canDelete(db, viewer, orgId, record){
    var me = membership(db, viewer.id, orgId);
    if (isClosed(db, orgId, record.date))
      return !!(me && (me.role==="manager" || me.role==="sales_manager"));
    if (record.userId === viewer.id) return !!(me && me.deleteUnlocked);
    return false;
  }
  function transferPreview(db, sourceUserId, destOrgId){
    var src = db.records.filter(function(r){return r.userId===sourceUserId && r.orgId==="personal";});
    var dest = db.records.filter(function(r){return r.userId===sourceUserId && r.orgId===destOrgId;});
    var key = function(r){return r.type+"|"+r.date+"|"+(r.amount||r.hours||"")+"|"+(r.invoice||"");};
    var destKeys = {}; dest.forEach(function(r){destKeys[key(r)]=true;});
    var dup = src.filter(function(r){return destKeys[key(r)];});
    return { total: src.length, duplicates: dup.length, toCopy: src.length-dup.length,
      hours: round2(src.filter(function(r){return r.type==="shift";}).reduce(function(a,r){return a+r.hours;},0)),
      sales: round2(src.filter(function(r){return r.type==="sale";}).reduce(function(a,r){return a+r.amount;},0)) };
  }

  /* --- Configurable payroll engine ---
     Recording (shifts/sales/deductions/additions) is ONE shared core model for everyone.
     Payroll calculation is flexible: rules per organization, overridable per person.
     No single company's formula is hard-coded. */
  var DEFAULT_RULES = {
    taxRate: 0.13,               // extracted from card sales when commissionBase=preTax
    commissionBase: "preTax",    // preTax | fullAmount | cashOnly
    overtimeAfterHoursPerDay: 0, // 0 = no overtime (Davoud default)
    overtimeMultiplier: 1.5,
    roundMinutes: 0,             // 0 = exact; e.g. 15 = quarter-hour rounding
    includeAdditions: true,
    includeDeductions: true,
    payPeriod: "monthly",        // monthly | biweekly | weekly (informational)
    cashPayPercent: 0,           // % of net paid in cash; rest cheque/bank
    cashCommissionInCash: false, // commission from cash sales paid in cash on top
    payrollMode: "cash",         // cash | statutory | mixed (per org/person)
    statutoryPercent: 100,       // in mixed mode: % of gross on statutory payroll
    periodsPerYear: 12,
    statutory: null              // editable yearly settings override (see STATUTORY_DEFAULTS)
  };
  function rulesFor(db, orgId, userId){
    var org = (db.orgs||[]).find(function(o){return o.id===orgId;});
    var member = membership(db, userId, orgId);
    return Object.assign({}, DEFAULT_RULES,
      (org && org.payrollRules) || {},
      (member && member.payrollRules) || {});
  }
  function calcRecordPay(db, orgId, r){
    var rules = rulesFor(db, orgId, r.userId);
    var rate = rateForDate(db.rates, r.userId, orgId, r.date);
    if (r.type === "shift"){
      var hours = r.hours;
      if (rules.roundMinutes > 0)
        hours = Math.round(hours*60/rules.roundMinutes)*rules.roundMinutes/60;
      var ot = 0, regular = hours;
      if (rules.overtimeAfterHoursPerDay > 0 && hours > rules.overtimeAfterHoursPerDay){
        ot = hours - rules.overtimeAfterHoursPerDay; regular = rules.overtimeAfterHoursPerDay;
      }
      return { hours: hours, base: round2(regular*rate.hourly + ot*rate.hourly*rules.overtimeMultiplier) };
    }
    if (r.type === "sale"){
      var baseAmt = r.amount;
      if (rules.commissionBase === "preTax" && !r.cash) baseAmt = r.amount/(1+rules.taxRate);
      if (rules.commissionBase === "cashOnly" && !r.cash) baseAmt = 0;
      var comm = round2(baseAmt*rate.commissionPct/100);
      return { sales: r.amount, commission: comm, cashSales: r.cash ? r.amount : 0,
               cashCommission: r.cash ? comm : 0 };
    }
    if (r.type === "addition") return { additions: rules.includeAdditions ? r.amount : 0 };
    if (r.type === "deduction") return { deductions: rules.includeDeductions ? r.amount : 0 };
    return {};
  }

  /* Ontario statutory payroll (editable settings by year, NOT locked constants).
     Defaults below are 2026 figures checked Dec 19, 2026 against CRA T4127/T4032-ON
     summaries: federal 14% to 58,523 ... BPA 16,452; Ontario 5.05% to 53,891 ... BPA 12,989,
     surtax 20%/36%, health premium to 900; CPP 5.95% 3,500-74,600, CPP2 4% 74,600-85,000;
     EI 1.63% to 68,900, employer 1.4x; Ontario EHT to 1.95% above 1,000,000 exemption.
     This is an annualized ESTIMATE for planning; real payroll must use CRA formulas/TD1. */
  var STATUTORY_DEFAULTS = {
    year: 2026,
    federalBrackets: [[58523,0.14],[117045,0.205],[181440,0.26],[258482,0.29],[Infinity,0.33]],
    federalBPA: 16452, canadaEmploymentAmount: 1501, federalCreditRate: 0.14,
    ontarioBrackets: [[53891,0.0505],[107785,0.0915],[150000,0.1116],[220000,0.1216],[Infinity,0.1316]],
    ontarioBPA: 12989, ontarioCreditRate: 0.0505,
    surtax1Threshold: 5818, surtax1Rate: 0.20, surtax2Threshold: 7446, surtax2Rate: 0.36,
    healthPremiumMax: 900,
    cppRate: 0.0595, cppBaseRate: 0.0495, cppExemption: 3500, cppMaxEarnings: 74600,
    cpp2Rate: 0.04, cpp2MaxEarnings: 85000,
    eiRate: 0.0163, eiMaxEarnings: 68900, eiEmployerMultiple: 1.4,
    ehtRate: 0.0195, ehtExemption: 1000000
  };
  function bracketTax(income, brackets){
    var tax=0, prev=0;
    for (var i=0;i<brackets.length;i++){
      var cap=brackets[i][0], rate=brackets[i][1];
      if (income>prev) tax += (Math.min(income,cap)-prev)*rate;
      prev=cap; if (income<=cap) break;
    }
    return tax;
  }
  function ontarioStatutory(annualGross, settings){
    var st = Object.assign({}, STATUTORY_DEFAULTS, settings||{});
    var g = Math.max(0, annualGross);
    var cppPensionable = Math.max(0, Math.min(g, st.cppMaxEarnings) - st.cppExemption);
    var cpp = cppPensionable * st.cppRate;
    var cppBase = cppPensionable * st.cppBaseRate;
    var cpp2 = Math.max(0, Math.min(g, st.cpp2MaxEarnings) - st.cppMaxEarnings) * st.cpp2Rate;
    var ei = Math.min(g, st.eiMaxEarnings) * st.eiRate;
    var fedCredits = (st.federalBPA + Math.min(st.canadaEmploymentAmount,g) + cppBase + ei) * st.federalCreditRate;
    var federalTax = Math.max(0, bracketTax(g, st.federalBrackets) - fedCredits);
    var onBasic = Math.max(0, bracketTax(g, st.ontarioBrackets) -
      (st.ontarioBPA + cppBase + ei) * st.ontarioCreditRate);
    var surtax = Math.max(0,onBasic-st.surtax1Threshold)*st.surtax1Rate +
                 Math.max(0,onBasic-st.surtax2Threshold)*st.surtax2Rate;
    var health = g<=20000?0 : g<=36000?300 : g<=48000?450 : g<=72000?600 : g<=200000?750 : st.healthPremiumMax;
    var ontarioTax = onBasic + surtax + health;
    var employeeTotal = federalTax + ontarioTax + cpp + cpp2 + ei;
    return { gross:round2(g), federalTax:round2(federalTax), ontarioTax:round2(ontarioTax),
      cpp:round2(cpp), cpp2:round2(cpp2), ei:round2(ei), employeeTotal:round2(employeeTotal),
      netAnnual:round2(g-employeeTotal),
      employerCpp:round2(cpp+cpp2), employerEi:round2(ei*st.eiEmployerMultiple),
      employerEht:round2(Math.max(0,g-st.ehtExemption)*st.ehtRate) };
  }
  function report(db, viewer, orgId, branchId, employeeId, from, to){
    var vis = visibleEmployees(db, viewer, orgId);
    var rows = db.records.filter(function(r){
      return r.orgId===orgId && r.date>=from && r.date<=to && vis.indexOf(r.userId)>=0 &&
        (!branchId || r.branchId===branchId) && (!employeeId || r.userId===employeeId);
    });
    var byUser = {};
    rows.forEach(function(r){
      var u = byUser[r.userId] = byUser[r.userId] || {userId:r.userId,hours:0,base:0,sales:0,commission:0,additions:0,deductions:0,net:0,cashSales:0,cashCommission:0,cashDue:0,bankDue:0,gross:0,federalTax:0,ontarioTax:0,cpp:0,ei:0,statutoryTotal:0,employerCost:0,netAfterStatutory:0};
      var pay = calcRecordPay(db, orgId, r);
      Object.keys(pay).forEach(function(k){ u[k] += pay[k]; });
    });
    Object.keys(byUser).forEach(function(k){ var u=byUser[k];
      ["hours","base","sales","commission","additions","deductions","cashSales","cashCommission"].forEach(function(f){u[f]=round2(u[f]);});
      u.net = round2(u.base+u.commission+u.additions-u.deductions);
      var rules = rulesFor(db, orgId, u.userId);
      var gross = round2(u.base + u.commission + u.additions);
      var statShare = rules.payrollMode==="statutory" ? 1 :
                      rules.payrollMode==="mixed" ? (rules.statutoryPercent||0)/100 : 0;
      var annual = ontarioStatutory(gross * statShare * (rules.periodsPerYear||12), rules.statutory);
      var per = rules.periodsPerYear||12;
      u.gross = gross; u.payrollMode = rules.payrollMode;
      u.federalTax = round2(annual.federalTax/per); u.ontarioTax = round2(annual.ontarioTax/per);
      u.cpp = round2((annual.cpp+annual.cpp2)/per); u.ei = round2(annual.ei/per);
      u.statutoryTotal = round2(annual.employeeTotal/per);
      u.employerCost = round2((annual.employerCpp+annual.employerEi+annual.employerEht)/per);
      u.netAfterStatutory = round2(u.net - u.statutoryTotal);
      u.cashDue = round2(u.netAfterStatutory * (rules.cashPayPercent||0)/100 +
        (rules.cashCommissionInCash ? u.cashCommission : 0));
      if (rules.payrollMode==="statutory") u.cashDue = 0;
      if (u.cashDue > u.netAfterStatutory) u.cashDue = u.netAfterStatutory;
      u.bankDue = round2(u.netAfterStatutory - u.cashDue); });
    return { rows: rows, byUser: Object.values(byUser) };
  }
  return { LANG_ORDER:LANG_ORDER, PERMS:PERMS, ROLE_PERMS:ROLE_PERMS, commission:commission,
    rateForDate:rateForDate, membership:membership, visibleOrgs:visibleOrgs,
    visibleEmployees:visibleEmployees, permsFor:permsFor, canClock:canClock,
    isClosed:isClosed, canEdit:canEdit, canDelete:canDelete,
    transferPreview:transferPreview, report:report, round2:round2, DEFAULT_RULES:DEFAULT_RULES, rulesFor:rulesFor, calcRecordPay:calcRecordPay, STATUTORY_DEFAULTS:STATUTORY_DEFAULTS, ontarioStatutory:ontarioStatutory, bracketTax:bracketTax };
})();
if (typeof module !== "undefined" && module.exports) module.exports = WGLogic;
