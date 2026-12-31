// Formal employment catalog. Keep job tuning here; employment rules remain in systems/employment.js.
export const JOBS = [
  {id:'retail_associate',title:'Neighborhood Retail Associate',employer:'Local corner shop',wage:150,minLevel:1,energy:20,hunger:15,experienceBonus:5,description:'A steady shift at a local shop. Honest work and predictable pay.',icon:'materials',gains:{intelligence:0,manualLabor:1,endurance:1}},
  {id:'warehouse_laborer',title:'Warehouse Laborer',employer:'Industrial Row distribution center',wage:190,minLevel:2,energy:26,hunger:18,experienceBonus:7,description:'A tougher shift with better pay and higher physical demands.',icon:'materials',gains:{manualLabor:2,endurance:2}},
  {id:'kitchen_prep',title:'Kitchen Prep Cook',employer:'Neighborhood restaurant',wage:175,minLevel:2,energy:22,hunger:14,experienceBonus:6,description:'Prepare food, keep the line moving and build kitchen experience.',icon:'corner-store',gains:{intelligence:1,manualLabor:1}},
  {id:'community_tutor',title:'Community Learning Assistant',employer:'Neighborhood learning center',wage:220,minLevel:2,energy:18,hunger:12,experienceBonus:8,requires:{intelligence:5},description:'Support learners, organize materials and build a professional education track.',icon:'education',gains:{intelligence:2}},
  {id:'auto_apprentice',title:'Auto Shop Apprentice',employer:'Independent repair garage',wage:245,minLevel:3,energy:24,hunger:16,experienceBonus:9,requires:{manualLabor:4,endurance:3},description:'Learn shop routines and assist experienced technicians.',icon:'workshop',gains:{manualLabor:2,technical:1}},
  {id:'clinic_intake',title:'Community Clinic Intake Clerk',employer:'Neighborhood health clinic',wage:260,minLevel:4,energy:20,hunger:13,experienceBonus:10,requires:{intelligence:7,endurance:4},description:'Coordinate appointments and support front-desk operations.',icon:'hospital',gains:{intelligence:2,endurance:1}}
];

// Expanded career paths: each shift awards the job's relevant permanent working-stat gains.
JOBS.push(
 {id:'construction_crew',title:'Construction Crew Technician',employer:'Rail Yards Contractors',wage:285,minLevel:4,energy:30,hunger:20,experienceBonus:10,requires:{manualLabor:7,endurance:6},gains:{manualLabor:2,endurance:2},description:'Physical site work, safe tool handling and crew coordination.',icon:'rail-yard'},
 {id:'fitness_coach',title:'Fitness Floor Coach',employer:'Community Athletic Club',wage:255,minLevel:4,energy:24,hunger:16,experienceBonus:9,requires:{endurance:7},gains:{endurance:2,strength:1},description:'Coach safe training sessions and build physical conditioning.',icon:'player-portrait'},
 {id:'research_assistant',title:'Research Assistant',employer:'Newell Applied Sciences',wage:330,minLevel:6,energy:20,hunger:12,experienceBonus:12,requires:{intelligence:9,technical:5},gains:{intelligence:2,technical:1},description:'Analyze records, maintain lab notebooks and support research.',icon:'materials'},
 {id:'security_officer',title:'Security Officer',employer:'Uptown Property Group',wage:310,minLevel:5,energy:27,hunger:17,experienceBonus:11,requires:{defense:5,endurance:6},gains:{endurance:1,defense:2},description:'Patrol facilities, de-escalate incidents and maintain safety.',icon:'street-crew'},
 {id:'delivery_driver',title:'Fleet Delivery Driver',employer:'Market Row Logistics',wage:275,minLevel:3,energy:23,hunger:14,experienceBonus:9,requires:{speed:4},gains:{endurance:1,intelligence:1},description:'Plan routes, operate a fleet vehicle and complete deliveries.',icon:'rail-yard'}
);
