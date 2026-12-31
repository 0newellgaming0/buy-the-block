// Formal employment catalog. Keep job tuning here; employment rules remain in systems/employment.js.
export const JOBS = [
  {id:'retail_associate',title:'Neighborhood Retail Associate',employer:'Local corner shop',wage:150,minLevel:1,energy:20,hunger:15,experienceBonus:5,description:'A steady shift at a local shop. Honest work and predictable pay.',icon:'🧰'},
  {id:'warehouse_laborer',title:'Warehouse Laborer',employer:'Industrial Row distribution center',wage:190,minLevel:2,energy:26,hunger:18,experienceBonus:7,description:'A tougher shift with better pay and higher physical demands.',icon:'📦'},
  {id:'kitchen_prep',title:'Kitchen Prep Cook',employer:'Neighborhood restaurant',wage:175,minLevel:2,energy:22,hunger:14,experienceBonus:6,description:'Prepare food, keep the line moving and build kitchen experience.',icon:'🍳'},
  {id:'community_tutor',title:'Community Learning Assistant',employer:'Neighborhood learning center',wage:220,minLevel:2,energy:18,hunger:12,experienceBonus:8,requires:{intelligence:5},description:'Support learners, organize materials and build a professional education track.',icon:'📚'},
  {id:'auto_apprentice',title:'Auto Shop Apprentice',employer:'Independent repair garage',wage:245,minLevel:3,energy:24,hunger:16,experienceBonus:9,requires:{manualLabor:4,endurance:3},description:'Learn shop routines and assist experienced technicians.',icon:'🔧'},
  {id:'clinic_intake',title:'Community Clinic Intake Clerk',employer:'Neighborhood health clinic',wage:260,minLevel:4,energy:20,hunger:13,experienceBonus:10,requires:{intelligence:7,endurance:4},description:'Coordinate appointments and support front-desk operations.',icon:'🩺'}
];
