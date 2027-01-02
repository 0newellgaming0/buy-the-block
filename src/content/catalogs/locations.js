// Editable world hierarchy. Add locations, cities and city subsystems here; the UI builds its directories from these records.
export const RESIDENTIAL_STREET_NAMES=Object.freeze(['Maple Street','Canal Street','Juniper Street','Foundry Row','Cedar Ridge Road','Willow Park Drive','Lakeview Avenue','Oak Crest Lane']);
export const LOCATIONS = [
 {id:'newell-metro',name:'Newell Metro',type:'city',icon:'city-skyline',description:'The primary urban location. Explore its neighborhoods, districts, gang spots and local services.',cityId:'newell-metro'}
];
export const CITY_SUBSYSTEMS = [
 {id:'neighborhoods',cityId:'newell-metro',name:'Neighborhoods',icon:'neighborhood',description:'Browse named neighborhoods and enter each one.',page:'neighborhoods'},
 {id:'satellite-map',cityId:'newell-metro',name:'Satellite Map',icon:'city-map',description:'View the supplied satellite overview maps before adding grounded location markers and interactions.',page:'satellite-map'},
 {id:'community',cityId:'newell-metro',name:'Community',icon:'people-group',description:'Community life, local reputation, investment and resident activity.',page:'community'},
 {id:'districts',cityId:'newell-metro',name:'Districts',icon:'city-map',description:'Travel, exploration, local opportunities and district discovery.',page:'districts'},
 {id:'gangspots',cityId:'newell-metro',name:'Gang Spots',icon:'street-crew',description:'Contested locations, persistent faction territories and takeover progress.',page:'gangspots'},
 {id:'work',cityId:'newell-metro',name:'Work & Hustle',icon:'workshop',description:'Employment, opportunities, missions and career progression.',page:'work'},
 {id:'bank',cityId:'newell-metro',name:'Bank',icon:'bank',description:'Deposits, withdrawals, savings and transaction history.',page:'bank'},
 {id:'hospital',cityId:'newell-metro',name:'Hospital',icon:'hospital',description:'Paid medical treatment, morphine shots, healing supplies and hospital recovery.',page:'hospital'}
];
export const CITY_NEIGHBORHOODS = [
 {id:'the-bottom',cityId:'newell-metro',districtId:'the-bottom',name:'The Bottom',icon:'neighborhood',description:'The starting neighborhood: family connections, familiar faces, local services and small opportunities.'},
 {id:'market-row',cityId:'newell-metro',districtId:'market-row',name:'Market Row',icon:'corner-store',description:'Storefronts, resale, food spots and busy customer traffic.'},
 {id:'rail-yards',cityId:'newell-metro',districtId:'rail-yards',name:'Rail Yards',icon:'rail-yard',description:'Warehouses, repair yards, delivery work and industrial routes.'},
 {id:'uptown',cityId:'newell-metro',districtId:'uptown',name:'Uptown',icon:'city-skyline',description:'Professional services, nightlife, high-end customers and expensive tastes.'},
 {id:'riverfront',cityId:'newell-metro',districtId:'riverfront',name:'Riverfront',icon:'neighborhood',description:'Waterfront businesses, entertainment venues and influential organizations.'},
 {id:'the-cut',cityId:'newell-metro',districtId:'the-cut',name:'The Cut',icon:'rail-yard',description:'A contested neighborhood where crews and independent operators compete for influence.'}
];
