// Shared tuning for current gameplay systems. Edit values here before changing system logic.
export const LIFE_BALANCE = {
  mealCost:25, mealHunger:35, mealHealth:2,
  hungerDrainIntervalMs:600000, hungerOfflineCapMs:7200000,
  washHygiene:45, washEnergy:3, washThreshold:95,
  restEnergy:45, restStamina:45, restHealth:5,
  lowHungerThreshold:20, lowEnergyThreshold:15, lowHygieneThreshold:15,
  lowHungerHealthLoss:5, lowEnergyHealthLoss:3, lowHygieneHealthLoss:2
};
export const ECONOMY_BALANCE = {defaultTransfer:100,ledgerLimit:30};
export const PROPERTY_BALANCE = {
  home:{price:1800,maintenanceCost:75,maintenanceRestore:20},
  store:{price:1200,startingStock:5,startingPrice:35,restockCost:60,restockUnits:5,maxStock:30,minimumPrice:20,maximumPrice:60,priceStep:5,demandBase:0.65,demandCommunityDivisor:150,demandReputationDivisor:100,demandHygieneDivisor:500,maxDemand:1.35,baseCustomers:2,customerStep:2,reputationGainOnSale:1,reputationLossOnUnpaidCosts:2}
};
export const COMMUNITY_BALANCE = {
  investmentCost:100,investmentCondition:10,investmentReputation:5,
  organizeRequiredReputation:15,organizeMaxStrength:3,organizeReputation:8,organizePressureReduction:5,
  marketReviewPressure:2,pressureOfferThreshold:50,pressureDamageThreshold:70,pressureDamageCondition:45,pressureConditionLoss:1,worldEventLimit:16
};
