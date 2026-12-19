"use strict";
/* DEMO seed data only. No real server, no real payroll data. */
var WGSeed = {
  users: [
    {id:"davoud", name:"Davoud", emails:["david.dehvan@gmail.com"], platformOwner:true},
    {id:"selcuk", name:"Selçuk", emails:["selcuk@berre.example"]},
    {id:"ihsan", name:"Ihsan", emails:["ihsan@wooddale.example"]},
    {id:"elina", name:"Elina Abbasi", emails:["elina@example.com","elina.work@example.com"]},
    {id:"sara", name:"Sara (Sales Mgr)", emails:["sara@berre.example"]},
    {id:"omid", name:"Omid (Accountant)", emails:["omid@berre.example"]},
    {id:"mina", name:"Mina (Store Mgr)", emails:["mina@berre.example"]},
    {id:"arman", name:"Arman", emails:["arman@berre.example"]},
    {id:"lina", name:"Lina", emails:["lina@wooddale.example"]}
  ],
  orgs: [
    {id:"berre", name:"Berre", currency:"CAD", payrollRules:{taxRate:0.13,commissionBase:"preTax",overtimeAfterHoursPerDay:0,payPeriod:"monthly",cashPayPercent:0,cashCommissionInCash:false}, timezone:"America/Toronto", managerId:"selcuk",
     branches:[{id:"berre-ny",name:"Berre North York",type:"branch",radiusM:300},
               {id:"berre-rh",name:"Berre Richmond Hill",type:"branch",radiusM:300},
               {id:"berre-storage",name:"Berre Storage Concord",type:"storage",radiusM:500}]},
    {id:"wooddale", name:"Wood Dale", currency:"CAD", payrollRules:{taxRate:0.13,commissionBase:"fullAmount",overtimeAfterHoursPerDay:8,overtimeMultiplier:1.5,payPeriod:"biweekly",cashPayPercent:50,cashCommissionInCash:true}, timezone:"America/Toronto", managerId:"ihsan",
     branches:[{id:"wd-showroom",name:"Wood Dale Showroom",type:"branch",radiusM:300},
               {id:"wd-storage",name:"Wood Dale Storage",type:"storage",radiusM:500}]}
  ],
  memberships: [
    {userId:"selcuk",orgId:"berre",role:"manager",code:"B-001",branchIds:["berre-ny","berre-rh","berre-storage"],scope:"all",photoPolicy:"optional",locationPolicy:"optional",remotePunch:true,editUnlocked:true,deleteUnlocked:false},
    {userId:"sara",orgId:"berre",role:"sales_manager",code:"B-002",branchIds:["berre-ny","berre-rh"],scope:"all",photoPolicy:"optional",locationPolicy:"optional",remotePunch:true,editUnlocked:true,deleteUnlocked:false},
    {userId:"omid",orgId:"berre",role:"accountant",code:"B-003",branchIds:["berre-ny"],scope:"all",photoPolicy:"off",locationPolicy:"off",remotePunch:true,editUnlocked:true,deleteUnlocked:false},
    {userId:"mina",orgId:"berre",role:"store_manager",code:"B-004",branchIds:["berre-ny"],scope:"branch",photoPolicy:"required",locationPolicy:"required",remotePunch:false,editUnlocked:false,deleteUnlocked:false,supervisorId:"selcuk"},
    {userId:"elina",orgId:"berre",role:"employee",code:"B-010",branchIds:["berre-ny","berre-rh","berre-storage"],scope:"self",photoPolicy:"required",locationPolicy:"required",remotePunch:false,editUnlocked:false,deleteUnlocked:false,supervisorId:"mina"},
    {userId:"arman",orgId:"berre",role:"employee",code:"B-011",branchIds:["berre-rh"],scope:"self",photoPolicy:"optional",locationPolicy:"required",remotePunch:true,editUnlocked:true,deleteUnlocked:false,supervisorId:"mina",payrollRules:{roundMinutes:15}},
    {userId:"ihsan",orgId:"wooddale",role:"manager",code:"W-001",branchIds:["wd-showroom","wd-storage"],scope:"all",photoPolicy:"optional",locationPolicy:"optional",remotePunch:true,editUnlocked:true,deleteUnlocked:false},
    {userId:"elina",orgId:"wooddale",role:"employee",code:"W-010",branchIds:["wd-showroom","wd-storage"],scope:"self",photoPolicy:"required",locationPolicy:"required",remotePunch:false,editUnlocked:false,deleteUnlocked:false,supervisorId:"ihsan"},
    {userId:"lina",orgId:"wooddale",role:"employee",code:"W-011",branchIds:["wd-showroom"],scope:"self",photoPolicy:"optional",locationPolicy:"optional",remotePunch:false,editUnlocked:false,deleteUnlocked:false,supervisorId:"ihsan"}
  ],
  rates: [
    {userId:"elina",orgId:"berre",hourly:22,commissionPct:5,effectiveFrom:"2026-11-01",changedBy:"elina"},
    {userId:"elina",orgId:"berre",hourly:24,commissionPct:6,effectiveFrom:"2026-12-15",changedBy:"selcuk"},
    {userId:"elina",orgId:"wooddale",hourly:20,commissionPct:4,effectiveFrom:"2026-11-01",changedBy:"elina"},
    {userId:"arman",orgId:"berre",hourly:21,commissionPct:5,effectiveFrom:"2026-11-01",changedBy:"arman"},
    {userId:"lina",orgId:"wooddale",hourly:19,commissionPct:3,effectiveFrom:"2026-11-01",changedBy:"lina"}
  ],
  records: [
    {id:"r1",type:"shift",orgId:"berre",userId:"elina",branchId:"berre-ny",date:"2026-12-16",hours:8,in:"09:00",out:"17:00",photo:true,location:"43.76,-79.41",synced:true},
    {id:"r2",type:"shift",orgId:"berre",userId:"elina",branchId:"berre-rh",date:"2026-12-17",hours:7.5,in:"09:30",out:"17:00",photo:true,location:"43.87,-79.43",synced:true},
    {id:"r3",type:"sale",orgId:"berre",userId:"elina",branchId:"berre-ny",date:"2026-12-16",amount:1130,cash:false,invoice:"INV-1001",synced:true},
    {id:"r4",type:"sale",orgId:"berre",userId:"elina",branchId:"berre-ny",date:"2026-12-17",amount:500,cash:true,invoice:"INV-1002",synced:true},
    {id:"r5",type:"deduction",orgId:"berre",userId:"elina",branchId:"berre-ny",date:"2026-12-01",amount:100,title:"Sofa installment",synced:true},
    {id:"r6",type:"addition",orgId:"berre",userId:"elina",branchId:"berre-ny",date:"2026-12-01",amount:50,title:"Bonus",synced:true},
    {id:"r7",type:"shift",orgId:"wooddale",userId:"elina",branchId:"wd-showroom",date:"2026-12-18",hours:6,in:"10:00",out:"16:00",photo:true,location:"43.80,-79.50",synced:true},
    {id:"r8",type:"sale",orgId:"wooddale",userId:"elina",branchId:"wd-showroom",date:"2026-12-18",amount:2260,cash:false,invoice:"WD-501",synced:true},
    {id:"r9",type:"shift",orgId:"berre",userId:"arman",branchId:"berre-rh",date:"2026-12-16",hours:8,in:"09:00",out:"17:00",photo:false,location:"43.87,-79.43",synced:true},
    {id:"r10",type:"shift",orgId:"wooddale",userId:"lina",branchId:"wd-showroom",date:"2026-12-16",hours:8,in:"09:00",out:"17:00",photo:false,location:"",synced:true},
    {id:"p1",type:"shift",orgId:"personal",userId:"elina",branchId:"",date:"2026-12-10",hours:8,in:"09:00",out:"17:00",synced:true},
    {id:"p2",type:"sale",orgId:"personal",userId:"elina",branchId:"",date:"2026-12-10",amount:800,cash:true,invoice:"P-1",synced:true},
    {id:"p3",type:"shift",orgId:"personal",userId:"davoud",branchId:"",date:"2026-12-10",hours:8,in:"08:00",out:"16:00",synced:true}
  ],
  invitations: [
    {id:"inv1",orgId:"berre",email:"newhire@example.com",role:"employee",branchId:"berre-ny",status:"pending",expires:"2026-12-26"}
  ],
  closedMonths: ["berre:2026-11"],
  transfers: [],
  audit: []
};
if (typeof module !== "undefined" && module.exports) module.exports = WGSeed;
